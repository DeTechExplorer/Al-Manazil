import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";
import { passwordProblem, passwordMatches } from "../utils/passwords.js";
import { sendPaymentReminderEmail } from '../utils/EmailService.js';
import { closeAccount } from '../utils/accounts.js';
import { signupEmailVerified } from '../utils/codes.js';

export const registerLandlord = async (req, res) => {
    const { email, password, full_name, phone, emirates_id } = req.body;

    if (!email || !password || !full_name || !phone || !emirates_id) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    const problem = passwordProblem(password);
    if (problem) {
        return res.status(400).json({ message: problem });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const existing = await client.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existing.rowCount > 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: "Email already in use" });
        }

        if (!(await signupEmailVerified(email, client))) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: "Email not verified. Please verify your email first." });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const userResult = await client.query(
            `INSERT INTO users (email, password_hash, role, email_verified)
       VALUES ($1, $2, 'landlord', true)
       RETURNING user_id, email, role, created_at`,
            [email, passwordHash]
        );

        const user = userResult.rows[0];

        const privateProfileResult = await client.query(
            `INSERT INTO landlord_profiles (user_id, full_name, phone, emirates_id)
       VALUES ($1, $2, $3, $4)
       RETURNING profile_id, full_name, phone, emirates_id`,
            [user.user_id, full_name, phone, emirates_id]
        );

        await client.query("DELETE FROM otp_verifications WHERE email = $1 AND purpose = 'registration'", [email]);
        await client.query('COMMIT');

        const token = generateToken(user.user_id, user.role);

        return res.status(201).json({
            success: true,
            token,
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: privateProfileResult.rows[0]?.full_name || '',
            },
                privateProfile: privateProfileResult.rows[0],
                publicProfile: null,
        });

    } catch (err) {
            await client.query('ROLLBACK');
        console.error("registerLandlord error:", err);
            if (err.code === '23505') {
                if (err.constraint === 'landlord_profiles_emirates_id_key') {
                    return res.status(400).json({ message: "Emirates ID already registered" });
                }
            if (err.constraint === 'users_email_key') {
                return res.status(400).json({ message: "Email already in use" });
            }
        }
        return res.status(500).json({ message: "Server error" });
    } finally {
        client.release();
    }
};

export const loginLandlord = async (req, res) => {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
        return res.status(400).json({ message: "Missing email or password" });
    }

    try {
        const userResult = await pool.query(
            "SELECT user_id, email, password_hash, role, is_active FROM users WHERE email = $1 AND role = 'landlord'",
            [email]
        );

        const user = userResult.rows[0];

        const passwordMatch = await passwordMatches(password, user?.password_hash);
        if (!user || !passwordMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.is_active) {
            return res.status(403).json({ message: "Account inactive" });
        }

        const privateProfileResult = await pool.query(
            "SELECT profile_id, full_name, phone FROM landlord_profiles WHERE user_id = $1",
            [user.user_id]
        );

        const publicProfileResult = await pool.query(
            "SELECT public_profile_id, display_name FROM landlord_public_profiles WHERE user_id = $1",
            [user.user_id]
        );

        const token = generateToken(user.user_id, user.role);

        return res.json({
            token,
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: privateProfileResult.rows[0]?.full_name || '',
            },
            privateProfile: privateProfileResult.rows[0] || null,
            publicProfile: publicProfileResult.rows[0] || null,
        });
    } catch (err) {
        console.error("loginLandlord error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const getLandlordMe = async (req, res) => {
    const { user_id, role } = req.user;

    if (role !== "landlord") {
        return res.status(403).json({ message: "Landlord access only" });
    }

    try {
        const userResult = await pool.query(
            "SELECT user_id, email, role, is_active, email_verified, created_at FROM users WHERE user_id = $1 AND role = 'landlord'",
            [user_id]
        );

        if (userResult.rowCount === 0) {
            return res.status(404).json({ message: "Landlord user not found" });
        }

        const privateProfileResult = await pool.query(
            "SELECT * FROM landlord_profiles WHERE user_id = $1",
            [user_id]
        );

        const publicProfileResult = await pool.query(
            "SELECT * FROM landlord_public_profiles WHERE user_id = $1",
            [user_id]
        );

        return res.json({
            user: userResult.rows[0],
            privateProfile: privateProfileResult.rows[0] || null,
            publicProfile: publicProfileResult.rows[0] || null,
        });
    } catch (err) {
        console.error("getLandlordMe error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const getViewingRequests = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                v.viewing_id, v.scheduled_date, v.status, v.created_at,
                u.user_id as tenant_user_id,
                tp.full_name as tenant_name, tp.phone as tenant_phone,
                u.email as tenant_email,
                p.property_id, p.title as property_title,
                p.location as property_location,
                p.bedrooms, p.bathrooms, p.area_sqft, p.yearly_rate,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image
             FROM viewings v
             JOIN users u ON v.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             JOIN properties p ON v.property_id = p.property_id
             WHERE v.landlord_user_id = $1
             ORDER BY v.created_at DESC`,
            [user_id]
        );
        return res.json({ success: true, viewings: result.rows });
    } catch (err) {
        console.error('getViewingRequests error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const updateViewingStatus = async (req, res) => {
    const { user_id } = req.user;
    const { viewingId } = req.params;
    const { status } = req.body;

    if (!['confirmed', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const current = await pool.query(
            'SELECT status FROM viewings WHERE viewing_id = $1 AND landlord_user_id = $2',
            [viewingId, user_id]
        );
        if (current.rowCount === 0) return res.status(404).json({ message: 'Viewing not found' });
        if (current.rows[0].status === 'cancelled') {
            return res.status(409).json({ message: 'This viewing has been cancelled' });
        }

        const result = await pool.query(
            `UPDATE viewings SET status = $1
             WHERE viewing_id = $2 AND landlord_user_id = $3
             RETURNING *`,
            [status, viewingId, user_id]
        );
        return res.json({ success: true, viewing: result.rows[0] });
    } catch (err) {
        console.error('updateViewingStatus error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const unlockApplication = async (req, res) => {
    const { user_id } = req.user;
    const { viewingId } = req.params;
    try {
        const result = await pool.query(
            `UPDATE viewings SET status = 'completed', application_unlocked = true
             WHERE viewing_id = $1 AND landlord_user_id = $2 AND status <> 'cancelled'
             RETURNING *`,
            [viewingId, user_id]
        );
        if (result.rowCount === 0)
            return res.status(404).json({ message: 'Viewing not found or cancelled' });
        return res.json({ success: true, viewing: result.rows[0] });
    } catch (err) {
        console.error('unlockApplication error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getApplications = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                a.application_id, a.status, a.requested_rental_type,
                a.requested_start_date, a.requested_end_date, a.additional_comments, a.submitted_at,
                p.property_id, p.title as property_title,
                p.location as property_location, p.emirate,
                p.yearly_rate, p.monthly_rate,
                p.bedrooms, p.bathrooms, p.area_sqft,
                EXISTS (
                    SELECT 1 FROM leases l
                    WHERE l.property_id = a.property_id AND l.tenant_user_id = a.tenant_user_id
                      AND l.lease_status IN ('pending', 'active')
                ) as has_lease,
                tp.full_name as tenant_name, tp.phone as tenant_phone,
                tp.emirates_id, tp.nationality, tp.employment_status,
                tp.company_name, tp.job_title, tp.number_of_occupants,
                a.employment_status, a.employer, a.position,
                a.monthly_income, a.number_of_residents,
                a.tenant_user_id,
                u.email as tenant_email,
                v.scheduled_date as viewing_date
             FROM applications a
             JOIN properties p ON a.property_id = p.property_id
             JOIN users u ON a.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             LEFT JOIN viewings v ON a.viewing_id = v.viewing_id
             WHERE a.landlord_user_id = $1
             ORDER BY a.submitted_at DESC`,
            [user_id]
        );
        return res.json({ success: true, applications: result.rows });
    } catch (err) {
        console.error('getApplications error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getLeases = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                l.lease_id, l.lease_status, l.rent_amount, l.rent_period,
                l.start_date, l.end_date, l.security_deposit,
                l.tenant_signature_date, l.landlord_signature_date,
                l.notice_period_days, l.late_payment_penalty_percent,
                l.utilities_paid_by, l.cooling_paid_by, l.registration_fee_paid_by, l.special_terms,
                l.created_at,
                p.property_id, p.title as property_title,
                p.location as property_location, p.emirate,
                p.bedrooms, p.bathrooms, p.area_sqft,
                tp.full_name as tenant_name, tp.phone as tenant_phone,
                tp.emirates_id,
                u.email as tenant_email,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image
             FROM leases l
             JOIN properties p ON l.property_id = p.property_id
             JOIN users u ON l.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             WHERE l.landlord_user_id = $1
             ORDER BY l.created_at DESC`,
            [user_id]
        );

        const leasesWithPayments = await Promise.all(result.rows.map(async (lease) => {
            const payments = await pool.query(
                `SELECT payment_id, amount, due_date, paid_date, payment_status
                 FROM payments WHERE lease_id = $1 ORDER BY due_date ASC`,
                [lease.lease_id]
            );
            return { ...lease, payments: payments.rows };
        }));

        return res.json({ success: true, leases: leasesWithPayments });
    } catch (err) {
        console.error('getLandlordLeases error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};



const addMonths = (dateStr, months) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(Date.UTC(y, m - 1 + months, 1));
    const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    target.setUTCDate(Math.min(d, lastDay));
    return target.toISOString().slice(0, 10);
};

export const buildPaymentSchedule = ({ annualRent, startDate, endDate, chequesPerYear }) => {
    const days = (Date.parse(endDate) - Date.parse(startDate)) / 86400000;
    const leaseMonths = Math.max(1, Math.round(days / 30.4375));
    const count = Math.max(1, Math.ceil((leaseMonths * chequesPerYear) / 12));

    const totalFils = Math.round((annualRent * 100 * leaseMonths) / 12);
    const baseFils = Math.floor(totalFils / count);

    return Array.from({ length: count }, (_, i) => ({
        amount: (i === count - 1 ? totalFils - baseFils * (count - 1) : baseFils) / 100,
        dueDate: addMonths(startDate, Math.round((i * leaseMonths) / count)),
    }));
};

const ALLOWED_CHEQUES = [1, 2, 3, 4, 6, 12];

export const createLease = async (req, res) => {
    const { user_id } = req.user;
    const {
        tenant_user_id, property_id, application_id,
        rent_amount, rent_period, start_date, end_date,
        security_deposit, payment_schedule,
        notice_period_days, late_payment_penalty_percent,
        utilities_paid_by, cooling_paid_by, registration_fee_paid_by, special_terms
    } = req.body;

    if (!tenant_user_id || !property_id || !application_id || !rent_amount || !start_date || !end_date) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    const startDate = String(start_date).slice(0, 10);
    const endDate = String(end_date).slice(0, 10);
    const rent = Number(rent_amount);
    const cheques = ALLOWED_CHEQUES.includes(Number(payment_schedule)) ? Number(payment_schedule) : 1;

    if (!(rent > 0)) {
        return res.status(400).json({ message: 'Rent amount must be greater than zero' });
    }
    if (Number.isNaN(Date.parse(startDate)) || Number.isNaN(Date.parse(endDate)) || Date.parse(endDate) <= Date.parse(startDate)) {
        return res.status(400).json({ message: 'End date must be after the start date' });
    }

    const period = ['day', 'month', 'year'].includes(rent_period) ? rent_period : 'year';
    const rentalType = { day: 'daily', month: 'monthly', year: 'yearly' }[period];

    const noticeDays = notice_period_days === undefined || notice_period_days === '' ? 90 : Number(notice_period_days);
    if (!Number.isInteger(noticeDays) || noticeDays < 30 || noticeDays > 365) {
        return res.status(400).json({ message: 'Notice period must be between 30 and 365 days' });
    }
    const latePenalty = late_payment_penalty_percent === undefined || late_payment_penalty_percent === ''
        ? 0 : Number(late_payment_penalty_percent);
    if (!(latePenalty >= 0 && latePenalty <= 100)) {
        return res.status(400).json({ message: 'Late payment penalty must be between 0 and 100%' });
    }
    const utilitiesPayer = utilities_paid_by || 'tenant';
    const coolingPayer = cooling_paid_by || 'tenant';
    const registrationPayer = registration_fee_paid_by || 'tenant';
    if (!['tenant', 'landlord'].includes(utilitiesPayer) || !['tenant', 'landlord'].includes(coolingPayer)
        || !['tenant', 'landlord', 'shared'].includes(registrationPayer)) {
        return res.status(400).json({ message: 'Invalid responsibility value' });
    }
    const specialTerms = typeof special_terms === 'string' ? special_terms.trim() : '';
    if (specialTerms.length > 2000) {
        return res.status(400).json({ message: 'Special terms must be 2000 characters or fewer' });
    }
    const annualRent = period === 'month' ? rent * 12 : period === 'day' ? rent * 365 : rent;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const property = await client.query(
            'SELECT property_id FROM properties WHERE property_id = $1 AND landlord_user_id = $2 FOR UPDATE',
            [property_id, user_id]
        );
        if (property.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Property not found' });
        }

        const application = await client.query(
            `SELECT 1 FROM applications
             WHERE application_id = $1 AND tenant_user_id = $2 AND property_id = $3 AND landlord_user_id = $4`,
            [application_id, tenant_user_id, property_id, user_id]
        );
        if (application.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'A lease needs an application from this tenant for this property' });
        }

        const overlap = await client.query(
            `SELECT to_char(start_date, 'FMDD Mon YYYY') AS start_date, to_char(end_date, 'FMDD Mon YYYY') AS end_date
             FROM leases
             WHERE property_id = $1
               AND lease_status IN ('pending', 'active')
               AND start_date <= $3::date
               AND end_date >= $2::date
             LIMIT 1`,
            [property_id, startDate, endDate]
        );
        if (overlap.rowCount > 0) {
            await client.query('ROLLBACK');
            const { start_date, end_date } = overlap.rows[0];
            return res.status(409).json({
                message: `This property already has a lease from ${start_date} to ${end_date}`
            });
        }

        const result = await client.query(
            `INSERT INTO leases
             (tenant_user_id, landlord_user_id, property_id, application_id,
              rental_type, rent_amount, rent_period, start_date, end_date,
              security_deposit, lease_status, landlord_signature, landlord_signature_date,
              notice_period_days, late_payment_penalty_percent,
              utilities_paid_by, cooling_paid_by, registration_fee_paid_by, special_terms)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending',$11,NOW(),$12,$13,$14,$15,$16,$17)
             RETURNING *`,
            [tenant_user_id, user_id, property_id, application_id || null,
                rentalType, rent, period, startDate, endDate,
                Number(security_deposit) || 0,
                'Landlord',
                noticeDays, latePenalty,
                utilitiesPayer, coolingPayer, registrationPayer, specialTerms || null]
        );
        const lease = result.rows[0];

        const schedule = buildPaymentSchedule({ annualRent, startDate, endDate, chequesPerYear: cheques });
        for (const payment of schedule) {
            await client.query(
                `INSERT INTO payments (tenant_user_id, landlord_user_id, lease_id, amount, due_date, payment_status, payment_frequency)
                 VALUES ($1,$2,$3,$4,$5,'pending',$6)`,
                [tenant_user_id, user_id, lease.lease_id, payment.amount, payment.dueDate, cheques === 1 ? 'yearly' : 'monthly']
            );
        }

        if (application_id) {
            await client.query(
                `UPDATE applications SET status = 'approved' WHERE application_id = $1 AND landlord_user_id = $2`,
                [application_id, user_id]
            );
        }

        await client.query('COMMIT');
        return res.status(201).json({ success: true, lease, payments: schedule });
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('createLease error:', err);
        return res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
};

export const withdrawLease = async (req, res) => {
    const { user_id } = req.user;
    const { leaseId } = req.params;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const lease = await client.query(
            `SELECT lease_id, lease_status, application_id FROM leases
             WHERE lease_id = $1 AND landlord_user_id = $2 FOR UPDATE`,
            [leaseId, user_id]
        );
        if (lease.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Lease not found' });
        }
        if (lease.rows[0].lease_status !== 'pending') {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'Only leases waiting for the tenant can be withdrawn' });
        }

        await client.query(`UPDATE leases SET lease_status = 'terminated' WHERE lease_id = $1`, [leaseId]);
        await client.query(`DELETE FROM payments WHERE lease_id = $1 AND payment_status <> 'paid'`, [leaseId]);
        if (lease.rows[0].application_id) {
            await client.query(
                `UPDATE applications SET status = 'rejected' WHERE application_id = $1`,
                [lease.rows[0].application_id]
            );
        }

        await client.query('COMMIT');
        return res.json({ success: true });
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('withdrawLease error:', err);
        return res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
};

export const updateApplicationStatus = async (req, res) => {
    const { user_id } = req.user;
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected', 'under_review'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const result = await pool.query(
            `UPDATE applications SET status = $1
             WHERE application_id = $2 AND landlord_user_id = $3
             RETURNING *`,
            [status, applicationId, user_id]
        );
        if (result.rowCount === 0)
            return res.status(404).json({ message: 'Application not found' });
        return res.json({ success: true, application: result.rows[0] });
    } catch (err) {
        console.error('updateApplicationStatus error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};


export const getPayments = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                pay.payment_id, pay.amount, pay.due_date, pay.paid_date,
                pay.payment_status, pay.payment_notes, pay.lease_id,
                p.property_id, p.title as property_title,
                p.location as property_location,
                tp.full_name as tenant_name, tp.phone as tenant_phone,
                u.email as tenant_email, u.user_id as tenant_user_id
             FROM payments pay
             JOIN leases l ON pay.lease_id = l.lease_id
             JOIN properties p ON l.property_id = p.property_id
             JOIN users u ON pay.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             WHERE pay.landlord_user_id = $1
             ORDER BY pay.due_date ASC`,
            [user_id]
        );
        return res.json({ success: true, payments: result.rows });
    } catch (err) {
        console.error('getLandlordPayments error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const markPaymentPaid = async (req, res) => {
    const { user_id } = req.user;
    const { paymentId } = req.params;
    const { payment_method } = req.body;
    try {
        const result = await pool.query(
            `UPDATE payments 
             SET payment_status = 'paid', paid_date = CURRENT_DATE,
                 payment_notes = $1
             WHERE payment_id = $2 AND landlord_user_id = $3
             RETURNING *`,
            [payment_method || 'bank_transfer', paymentId, user_id]
        );
        if (result.rowCount === 0)
            return res.status(404).json({ message: 'Payment not found' });
        return res.json({ success: true, payment: result.rows[0] });
    } catch (err) {
        console.error('markPaymentPaid error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const sendPaymentReminder = async (req, res) => {
    const { user_id } = req.user;
    const { paymentId } = req.params;
    try {
        const result = await pool.query(
            `SELECT pay.*, 
                tp.full_name as tenant_name, u.email as tenant_email,
                p.title as property_title, pay.amount, pay.due_date,
                lp.full_name as landlord_name
             FROM payments pay
             JOIN leases l ON pay.lease_id = l.lease_id
             JOIN properties p ON l.property_id = p.property_id
             JOIN users u ON pay.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             LEFT JOIN landlord_profiles lp ON pay.landlord_user_id = lp.user_id
             WHERE pay.payment_id = $1 AND pay.landlord_user_id = $2`,
            [paymentId, user_id]
        );
        if (result.rowCount === 0)
            return res.status(404).json({ message: 'Payment not found' });

        const payment = result.rows[0];
        const isOverdue = new Date(payment.due_date) < new Date();
        const dueDate = new Date(payment.due_date).toLocaleDateString('en-AE', {
            day: 'numeric', month: 'long', year: 'numeric'
        });

        await sendPaymentReminderEmail(
            payment.tenant_email,
            payment.tenant_name,
            payment.property_title,
            payment.amount,
            dueDate,
            isOverdue,
            payment.landlord_name
        );

        return res.json({ success: true, message: 'Reminder sent' });
    } catch (err) {
        console.error('sendPaymentReminder error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};


export const getLandlordComplaints = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                mr.request_id, mr.category, mr.title, mr.description,
                mr.status, mr.priority, mr.created_at, mr.updated_at,
                p.property_id, p.title as property_title, p.location as property_location,
                tp.full_name as tenant_name, tp.phone as tenant_phone,
                u.email as tenant_email, u.user_id as tenant_user_id,
                COALESCE((SELECT json_agg(mi.image_url ORDER BY mi.image_id)
                          FROM maintenance_images mi WHERE mi.request_id = mr.request_id), '[]'::json) AS images
             FROM maintenance_requests mr
             JOIN properties p ON mr.property_id = p.property_id
             JOIN users u ON mr.tenant_user_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id
             WHERE mr.landlord_user_id = $1
             ORDER BY mr.created_at DESC`,
            [user_id]
        );

        const complaints = await Promise.all(result.rows.map(async (complaint) => {
            const messages = await pool.query(
                `SELECT mm.message_id, mm.message_text, mm.sender_role, mm.created_at,
                    CASE WHEN mm.sender_role = 'tenant' THEN tp.full_name
                         ELSE lp.full_name END as sender_name
                 FROM maintenance_messages mm
                 LEFT JOIN tenant_profiles tp ON mm.sender_user_id = tp.user_id AND mm.sender_role = 'tenant'
                 LEFT JOIN landlord_profiles lp ON mm.sender_user_id = lp.user_id AND mm.sender_role = 'landlord'
                 WHERE mm.request_id = $1
                 ORDER BY mm.created_at ASC`,
                [complaint.request_id]
            );
            return { ...complaint, messages: messages.rows };
        }));

        return res.json({ success: true, complaints });
    } catch (err) {
        console.error('getLandlordComplaints error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const addLandlordComplaintMessage = async (req, res) => {
    const { user_id } = req.user;
    const { complaintId } = req.params;
    const { message_text } = req.body;

    if (!message_text?.trim()) {
        return res.status(400).json({ message: 'Message text is required' });
    }
    if (message_text.length > 2000) {
        return res.status(400).json({ message: 'Messages must be 2000 characters or fewer' });
    }

    try {
        const complaintCheck = await pool.query(
            'SELECT request_id FROM maintenance_requests WHERE request_id = $1 AND landlord_user_id = $2',
            [complaintId, user_id]
        );
        if (complaintCheck.rowCount === 0)
            return res.status(404).json({ message: 'Complaint not found' });

        const result = await pool.query(
            `INSERT INTO maintenance_messages 
             (request_id, sender_user_id, sender_role, message_text, message_type)
             VALUES ($1, $2, 'landlord', $3, 'text')
             RETURNING *`,
            [complaintId, user_id, message_text]
        );

        await pool.query(
            `UPDATE maintenance_requests SET updated_at = NOW() WHERE request_id = $1`,
            [complaintId]
        );

        return res.status(201).json({ success: true, message: result.rows[0] });
    } catch (err) {
        console.error('addLandlordComplaintMessage error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const updateComplaintStatus = async (req, res) => {
    const { user_id } = req.user;
    const { complaintId } = req.params;
    const { status } = req.body;

    if (!['in_progress', 'resolved'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const result = await pool.query(
            `UPDATE maintenance_requests 
             SET status = $1, updated_at = NOW()
             WHERE request_id = $2 AND landlord_user_id = $3
             RETURNING *`,
            [status, complaintId, user_id]
        );
        if (result.rowCount === 0)
            return res.status(404).json({ message: 'Complaint not found' });
        return res.json({ success: true, complaint: result.rows[0] });
    } catch (err) {
        console.error('updateComplaintStatus error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const updateLandlordProfile = async (req, res) => {
    const { user_id } = req.user;
    const { full_name, phone, company_name } = req.body;
    try {
        const result = await pool.query(
            `UPDATE landlord_profiles 
             SET full_name = COALESCE($1, full_name),
                 phone = COALESCE($2, phone),
                 company_name = COALESCE($3, company_name),
                 profile_complete = true
             WHERE user_id = $4 RETURNING *`,
            [full_name || null, phone || null, company_name || null, user_id]
        );
        return res.json({ success: true, profile: result.rows[0] });
    } catch (err) {
        console.error('updateLandlordProfile error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const changeLandlordPassword = async (req, res) => {
    const { user_id, role } = req.user;
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password)
        return res.status(400).json({ message: 'Missing required fields' });
    const problem = passwordProblem(new_password);
    if (problem) return res.status(400).json({ message: problem });
    try {
        const userResult = await pool.query(
            'SELECT password_hash FROM users WHERE user_id = $1', [user_id]
        );
        const match = await bcrypt.compare(current_password, userResult.rows[0].password_hash);
        if (!match) return res.status(400).json({ message: 'Current password is incorrect' });
        if (await bcrypt.compare(new_password, userResult.rows[0].password_hash)) {
            return res.status(400).json({ message: 'Choose a password different from your current one' });
        }
        const newHash = await bcrypt.hash(new_password, 10);
        await pool.query(
            `UPDATE users SET password_hash = $1, password_changed_at = date_trunc('second', NOW()), updated_at = NOW()
             WHERE user_id = $2`,
            [newHash, user_id]
        );
        return res.json({ success: true, message: 'Password changed successfully', token: generateToken(user_id, role) });
    } catch (err) {
        console.error('changeLandlordPassword error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const deleteLandlordAccount = async (req, res) => {
    try {
        const { status, body } = await closeAccount(req.user.user_id, "landlord", req.body?.password);
        return res.status(status).json(body);
    } catch (err) {
        console.error('deleteLandlordAccount error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getLandlordPublicProfile = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(`
            SELECT lp.full_name, lp.verification_status,
                   lpp.display_name, lpp.experience_years, lpp.public_phone, lpp.show_contact_info,
                   u.created_at,
                   (SELECT COUNT(*) FROM properties p WHERE p.landlord_user_id = u.user_id) AS properties_count
            FROM users u
            LEFT JOIN landlord_profiles lp ON u.user_id = lp.user_id
            LEFT JOIN landlord_public_profiles lpp ON u.user_id = lpp.user_id
            WHERE u.user_id = $1 AND u.role = 'landlord' AND u.is_active = true
        `, [id]);

        if (result.rowCount === 0) return res.status(404).json({ message: 'Landlord not found' });

        const row = result.rows[0];
        const signedInTenant = req.user?.role === 'tenant';
        return res.json({
            success: true,
            profile: {
                name: row.display_name || row.full_name,
                phone: signedInTenant && row.show_contact_info ? row.public_phone || null : null,
                contact_requires_login: !signedInTenant,
                verification_status: row.verification_status,
                experience_years: row.experience_years,
                properties_count: row.properties_count,
                member_since: new Date(row.created_at).getFullYear()
            }
        });
    } catch (err) {
        console.error('getLandlordPublicProfile error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};