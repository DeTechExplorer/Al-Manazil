import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";
import { passwordProblem } from "../utils/passwords.js";
import { generateOTP, sendOTPEmail, sendWelcomeEmail } from "../utils/EmailService.js";
import { IS_LISTED, findListedProperty } from "../utils/availability.js";
import { closeAccount } from "../utils/accounts.js";
import getCloudinary from "../utils/cloudinary.js";
import { checkCode, hashCode } from "../utils/codes.js";



export const initiateRegistration = async (req, res) => {
    const { email, password, full_name, phone } = req.body;

    if (!email || !password || !full_name || !phone) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    const problem = passwordProblem(password);
    if (problem) {
        return res.status(400).json({ message: problem });
    }

    try {
        const existing = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existing.rowCount > 0) {
            return res.status(400).json({ message: "Email already in use" });
        }

        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query(
            "DELETE FROM otp_verifications WHERE email = $1 AND purpose = 'registration'",
            [email]
        );

        await pool.query(
            `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
             VALUES ($1, $2, 'registration', $3)`,
            [email, hashCode(email, "registration", otp), expiresAt]
        );

        await sendOTPEmail(email, otp, full_name);

        return res.status(200).json({
            success: true,
            message: "Verification code sent to your email",
            email: email
        });
    } catch (err) {
        console.error("initiateRegistration error:", err);
        return res.status(500).json({ message: "Failed to send verification email" });
    }
};

export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required" });
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const check = await checkCode(email, "registration", String(otp).trim(), client);
        if (!check.ok) {
            await client.query("COMMIT");
            return res.status(400).json({ message: check.message === "Invalid or expired code" ? "Invalid or expired verification code" : check.message });
        }
        await client.query("UPDATE otp_verifications SET is_used = true WHERE otp_id = $1", [check.otpId]);
        await client.query("COMMIT");

        return res.status(200).json({
            success: true,
            message: "Email verified successfully",
            verified: true
        });
    } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("verifyOTP error:", err);
        return res.status(500).json({ message: "Verification failed" });
    } finally {
        client.release();
    }
};


export const resendOTP = async (req, res) => {
    const { email, full_name } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const recent = await pool.query(
            `SELECT 1 FROM otp_verifications
             WHERE email = $1 AND purpose = 'registration' AND created_at > NOW() - INTERVAL '60 seconds'`,
            [email]
        );
        if (recent.rowCount > 0) {
            return res.status(429).json({ message: "Please wait a minute before asking for another code." });
        }

        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query(
            "DELETE FROM otp_verifications WHERE email = $1 AND purpose = 'registration' AND is_used = false",
            [email]
        );

        await pool.query(
            `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
             VALUES ($1, $2, 'registration', $3)`,
            [email, hashCode(email, "registration", otp), expiresAt]
        );

        await sendOTPEmail(email, otp, full_name || 'there');

        return res.status(200).json({
            success: true,
            message: "New verification code sent"
        });
    } catch (err) {
        console.error("resendOTP error:", err);
        return res.status(500).json({ message: "Failed to resend verification code" });
    }
};

export const registerTenant = async (req, res) => {
    const { email, password, full_name, phone } = req.body;

    if (!email || !password || !full_name || !phone) {
        return res.status(400).json({ message: "Missing required fields: email, password, full_name, phone" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    const problem = passwordProblem(password);
    if (problem) {
        return res.status(400).json({ message: problem });
    }

    try {
        const otpCheck = await pool.query(
            `SELECT otp_id FROM otp_verifications 
             WHERE email = $1 AND purpose = 'registration' AND is_used = true
             ORDER BY created_at DESC LIMIT 1`,
            [email]
        );

        if (otpCheck.rowCount === 0) {
            return res.status(400).json({ message: "Email not verified. Please verify your email first." });
        }


        const existing = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existing.rowCount > 0) {
            return res.status(400).json({ message: "Email already in use" });
        }


        const passwordHash = await bcrypt.hash(password, 10);


        const userResult = await pool.query(
            `INSERT INTO users (email, password_hash, role, email_verified)
             VALUES ($1, $2, 'tenant', true)
             RETURNING user_id, email, role, email_verified, created_at`,
            [email, passwordHash]
        );

        const user = userResult.rows[0];


        const profileResult = await pool.query(
            `INSERT INTO tenant_profiles (user_id, full_name, phone, profile_complete)
             VALUES ($1, $2, $3, false)
             RETURNING *`,
            [user.user_id, full_name, phone]
        );


        await pool.query(
            `INSERT INTO user_settings (user_id) VALUES ($1)`,
            [user.user_id]
        );


        await pool.query(
            "DELETE FROM otp_verifications WHERE email = $1",
            [email]
        );


        sendWelcomeEmail(email, full_name).catch(console.error);


        const token = generateToken(user.user_id, user.role);

        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            token,
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: full_name,
                email_verified: true,
                hasActiveLease: false,
                profile_complete: false
            },
            profile: profileResult.rows[0]
        });
    } catch (err) {
        console.error("registerTenant error:", err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

export const loginTenant = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Missing email or password" });
    }

    try {
        const userResult = await pool.query(
            "SELECT user_id, email, password_hash, role, is_active FROM users WHERE email = $1 AND role = 'tenant'",
            [email]
        );

        if (userResult.rowCount === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = userResult.rows[0];

        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.is_active) {
            return res.status(403).json({ message: "Account inactive" });
        }

        const profileResult = await pool.query(
            "SELECT profile_id, full_name, phone FROM tenant_profiles WHERE user_id = $1",
            [user.user_id]
        );


        const leaseResult = await pool.query(
            `SELECT lease_id, property_id, start_date, end_date, lease_status 
             FROM leases 
             WHERE tenant_user_id = $1 AND lease_status IN ('active', 'pending')
             ORDER BY created_at DESC LIMIT 1`,
            [user.user_id]
        );

        const hasActiveLease = leaseResult.rows[0]?.lease_status === 'active';
        const hasPendingLease = leaseResult.rows[0]?.lease_status === 'pending';
        const activeLease = hasActiveLease ? leaseResult.rows[0] : null;

        const token = generateToken(user.user_id, user.role);

        return res.json({
            token,
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: profileResult.rows[0]?.full_name || null,
                phone: profileResult.rows[0]?.phone || null,
                email_verified: user.email_verified,
                hasActiveLease,
                hasPendingLease,
                activeLease,
                profile_complete: profileResult.rows[0]?.profile_complete || false
            },
            profile: profileResult.rows[0] || null,
        });
    } catch (err) {
        console.error("loginTenant error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};


export const getTenantMe = async (req, res) => {
    const { user_id, role } = req.user;

    if (role !== "tenant") {
        return res.status(403).json({ message: "Tenant access only" });
    }

    try {
        const userResult = await pool.query(
            "SELECT user_id, email, role, is_active, email_verified, created_at FROM users WHERE user_id = $1 AND role = 'tenant'",
            [user_id]
        );

        if (userResult.rowCount === 0) {
            return res.status(404).json({ message: "Tenant user not found" });
        }

        const profileResult = await pool.query(
            "SELECT * FROM tenant_profiles WHERE user_id = $1",
            [user_id]
        );

        const leaseResult = await pool.query(
            `SELECT l.*, p.title as property_title, p.location as property_location, p.emirate
             FROM leases l
             JOIN properties p ON l.property_id = p.property_id
             WHERE l.tenant_user_id = $1 AND l.lease_status IN ('active', 'pending') AND l.end_date >= CURRENT_DATE
             ORDER BY (l.lease_status = 'active') DESC, l.created_at DESC`,
            [user_id]
        );

        const hasActiveLease = leaseResult.rows.some(l => l.lease_status === 'active');
        const hasPendingLease = leaseResult.rows.some(l => l.lease_status === 'pending');
        const notifResult = await pool.query(
            "SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false",
            [user_id]
        );

        const savedResult = await pool.query(
            "SELECT COUNT(*) as count FROM saved_properties WHERE user_id = $1",
            [user_id]
        );

        const applicationsResult = await pool.query(
            "SELECT COUNT(*) as count FROM applications WHERE tenant_user_id = $1 AND status IN ('submitted', 'under_review')",
            [user_id]
        );

        return res.json({
            user: {
                ...userResult.rows[0],
                full_name: profileResult.rows[0]?.full_name || null,
                hasActiveLease,
                hasPendingLease,
                profile_complete: profileResult.rows[0]?.profile_complete || false,
                unreadNotifications: parseInt(notifResult.rows[0].count),
                savedPropertiesCount: parseInt(savedResult.rows[0].count),
                pendingApplicationsCount: parseInt(applicationsResult.rows[0].count)
            },
            profile: profileResult.rows[0] || null,
            activeLease: leaseResult.rows[0] || null
        });
    } catch (err) {
        console.error("getTenantMe error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const getSavedProperties = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT DISTINCT ON (sp.saved_id)
                sp.saved_id, sp.property_id, sp.personal_notes, sp.saved_at,
                p.title, p.location, p.emirate, p.bedrooms, p.bathrooms,
                p.area_sqft, p.monthly_rate, p.yearly_rate, p.rental_types, p.property_status,
                lp.full_name as landlord_name,
                CASE WHEN lpp.show_contact_info THEN lpp.public_phone END as landlord_phone,
                ${IS_LISTED} AS is_available,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as primary_image
             FROM saved_properties sp
             JOIN properties p ON sp.property_id = p.property_id
             LEFT JOIN landlord_profiles lp ON p.landlord_user_id = lp.user_id
             LEFT JOIN landlord_public_profiles lpp ON p.landlord_user_id = lpp.user_id
             WHERE sp.user_id = $1
             ORDER BY sp.saved_id, sp.saved_at DESC `,
            [user_id]
        );
        return res.json({ success: true, saved: result.rows });
    } catch (err) {
        console.error('getSavedProperties error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getSavedPropertyIds = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            'SELECT property_id FROM saved_properties WHERE user_id = $1',
            [user_id]
        );
        return res.json({ success: true, savedIds: result.rows.map(r => r.property_id) });
    } catch (err) {
        console.error('getSavedPropertyIds error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const saveProperty = async (req, res) => {
    const { user_id } = req.user;
    const { propertyId } = req.params;
    const { personal_notes } = req.body;
    try {
        const propertyCheck = await pool.query(
            'SELECT property_id FROM properties WHERE property_id = $1', [propertyId]
        );
        if (propertyCheck.rowCount === 0) return res.status(404).json({ message: 'Property not found' });

        const existing = await pool.query(
            'SELECT saved_id FROM saved_properties WHERE user_id = $1 AND property_id = $2',
            [user_id, propertyId]
        );
        if (existing.rowCount > 0) return res.status(400).json({ message: 'Property already saved' });

        const result = await pool.query(
            `INSERT INTO saved_properties (user_id, property_id, personal_notes)
             VALUES ($1, $2, $3) RETURNING *`,
            [user_id, propertyId, personal_notes || null]
        );
        return res.status(201).json({ success: true, message: 'Property saved', saved: result.rows[0] });
    } catch (err) {
        console.error('saveProperty error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const unsaveProperty = async (req, res) => {
    const { user_id } = req.user;
    const { propertyId } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM saved_properties WHERE user_id = $1 AND property_id = $2 RETURNING saved_id',
            [user_id, propertyId]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Saved property not found' });
        return res.json({ success: true, message: 'Property removed from saved' });
    } catch (err) {
        console.error('unsaveProperty error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};


export const getMyViewings = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT
                 v.viewing_id, v.status, v.scheduled_date, v.application_unlocked, v.created_at,
                 p.property_id, p.title AS property_title, p.location AS property_location, p.emirate,
                 (SELECT image_url FROM property_images
                  WHERE property_id = p.property_id AND is_primary = true LIMIT 1) AS property_image,
                 COALESCE(lpp.display_name, lp.full_name) AS landlord_name
             FROM viewings v
                 JOIN properties p ON v.property_id = p.property_id
                 LEFT JOIN landlord_profiles lp ON v.landlord_user_id = lp.user_id
                 LEFT JOIN landlord_public_profiles lpp ON v.landlord_user_id = lpp.user_id
             WHERE v.tenant_user_id = $1 AND v.application_unlocked = false
             ORDER BY (v.status IN ('scheduled', 'confirmed')) DESC, v.scheduled_date DESC`,
            [user_id]
        );
        return res.json({ success: true, viewings: result.rows });
    } catch (err) {
        console.error('getMyViewings error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const cancelViewing = async (req, res) => {
    const { user_id } = req.user;
    const { viewingId } = req.params;
    try {
        const result = await pool.query(
            `UPDATE viewings SET status = 'cancelled'
             WHERE viewing_id = $1 AND tenant_user_id = $2
               AND status IN ('scheduled', 'confirmed') AND application_unlocked = false
             RETURNING viewing_id`,
            [viewingId, user_id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'This viewing can no longer be cancelled' });
        }
        return res.json({ success: true });
    } catch (err) {
        console.error('cancelViewing error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getUnlockedViewings = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT
                 v.viewing_id, v.scheduled_date, v.landlord_user_id,
                 p.property_id, p.title as property_title, p.location as property_location,
                 p.bedrooms, p.bathrooms, p.area_sqft, p.yearly_rate, p.rental_types,
                 COALESCE(lp.full_name, lpp.display_name) as landlord_name, lp.verification_status as landlord_verification,
                 COALESCE(lp.phone, lpp.public_phone) as landlord_phone,
                 (SELECT image_url FROM property_images
                  WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image
             FROM viewings v
                 JOIN properties p ON v.property_id = p.property_id
                 LEFT JOIN landlord_profiles lp ON v.landlord_user_id = lp.user_id
                 LEFT JOIN landlord_public_profiles lpp ON v.landlord_user_id = lpp.user_id
             WHERE v.tenant_user_id = $1
               AND v.application_unlocked = true
               AND ${IS_LISTED}
               AND NOT EXISTS (
                 SELECT 1 FROM applications a
                 WHERE a.tenant_user_id = $1
               AND a.property_id = v.property_id
               AND a.status NOT IN ('rejected')
                 )`,
            [user_id]
        );
        return res.json({ success: true, viewings: result.rows });
    } catch (err) {
        console.error('getUnlockedViewings error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getApplications = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                a.application_id, a.status, a.requested_rental_type, a.requested_start_date,
                a.requested_end_date, a.requested_rate, a.additional_comments, a.submitted_at,
                p.property_id, p.title as property_title, p.location as property_location,
                p.bedrooms, p.bathrooms, p.area_sqft,
                p.monthly_rate, p.yearly_rate,
                lp.full_name as landlord_name, lp.verification_status as landlord_verification, lp.phone as landlord_phone,
                lu.user_id as landlord_user_id,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as primary_image
             FROM applications a
             JOIN properties p ON a.property_id = p.property_id
             JOIN users lu ON a.landlord_user_id = lu.user_id
             JOIN landlord_profiles lp ON lu.user_id = lp.user_id
             WHERE a.tenant_user_id = $1
             ORDER BY a.submitted_at DESC`,
            [user_id]
        );
        return res.json({ success: true, applications: result.rows });
    } catch (err) {
        console.error('getApplications error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const submitApplication = async (req, res) => {
    const { user_id } = req.user;
    const {
        property_id, requested_rental_type,
        requested_start_date, requested_end_date, requested_rate,
        additional_comments, employment_status, employer,
        position, monthly_income, number_of_residents
    } = req.body;

    if (!property_id || !requested_rental_type || !requested_start_date) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    if (!['daily', 'monthly', 'yearly'].includes(requested_rental_type)) {
        return res.status(400).json({ message: 'Invalid rental type' });
    }
    const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
    if (!isDate(requested_start_date) || (requested_end_date && !isDate(requested_end_date))) {
        return res.status(400).json({ message: 'Please choose valid dates' });
    }
    if (requested_end_date && requested_end_date <= requested_start_date) {
        return res.status(400).json({ message: 'The end date must be after the move-in date' });
    }
    const residents = number_of_residents === undefined || number_of_residents === '' ? 1 : Number(number_of_residents);
    if (!Number.isInteger(residents) || residents < 1 || residents > 20) {
        return res.status(400).json({ message: 'Number of residents must be between 1 and 20' });
    }
    const income = monthly_income === undefined || monthly_income === '' || monthly_income === null ? null : Number(monthly_income);
    if (income !== null && !(income >= 0 && income < 100000000)) {
        return res.status(400).json({ message: 'Please enter a valid monthly income' });
    }
    if (typeof additional_comments === 'string' && additional_comments.length > 2000) {
        return res.status(400).json({ message: 'Your message must be 2000 characters or fewer' });
    }

    try {
        const dateCheck = await pool.query(
            "SELECT $1::date >= CURRENT_DATE AS not_past, $1::date <= CURRENT_DATE + 365 AS within_year",
            [requested_start_date]
        );
        if (!dateCheck.rows[0].not_past) {
            return res.status(400).json({ message: "The move-in date can't be in the past" });
        }
        if (!dateCheck.rows[0].within_year) {
            return res.status(400).json({ message: 'The move-in date must be within the next year' });
        }

        const property = await findListedProperty(property_id);
        if (!property) return res.status(404).json({ message: 'Property not found' });
        if (!property.is_listed) {
            return res.status(409).json({ message: 'This property is no longer available' });
        }
        const landlord_user_id = property.landlord_user_id;

        const viewing = await pool.query(
            `SELECT viewing_id FROM viewings
             WHERE tenant_user_id = $1 AND property_id = $2 AND application_unlocked = true
             ORDER BY viewing_id DESC LIMIT 1`,
            [user_id, property_id]
        );
        if (viewing.rowCount === 0) {
            return res.status(403).json({ message: 'You can apply once you have viewed the property and the landlord has unlocked your application' });
        }

        const existing = await pool.query(
            `SELECT application_id FROM applications 
             WHERE tenant_user_id = $1 AND property_id = $2 AND status NOT IN ('rejected')`,
            [user_id, property_id]
        );
        if (existing.rowCount > 0) {
            return res.status(400).json({ message: 'You already have an active application for this property' });
        }

        const result = await pool.query(
            `INSERT INTO applications 
             (tenant_user_id, landlord_user_id, property_id, viewing_id, requested_rental_type,
              requested_start_date, requested_end_date, requested_rate, additional_comments, employment_status,
              employer, position, monthly_income, number_of_residents, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'submitted')
             RETURNING *`,
            [user_id, landlord_user_id, property_id, viewing.rows[0].viewing_id, requested_rental_type,
                requested_start_date, requested_end_date || null, requested_rate || null,
                additional_comments || null, employment_status || null, employer || null,
                position || null, income, residents]
        );
        return res.status(201).json({ success: true, application: result.rows[0] });
    } catch (err) {
        console.error('submitApplication error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getApplicationById = async (req, res) => {
    const { user_id } = req.user;
    const { applicationId } = req.params;
    try {
        const result = await pool.query(
            `SELECT a.*, p.title as property_title, p.location as property_location,
                p.bedrooms, p.bathrooms, p.area_sqft,
                lp.full_name as landlord_name, lp.phone as landlord_phone,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as primary_image
             FROM applications a
             JOIN properties p ON a.property_id = p.property_id
             JOIN landlord_profiles lp ON a.landlord_user_id = lp.user_id
             WHERE a.application_id = $1 AND a.tenant_user_id = $2`,
            [applicationId, user_id]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Application not found' });
        return res.json({ success: true, application: result.rows[0] });
    } catch (err) {
        console.error('getApplicationById error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};




export const getComplaints = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                mr.request_id, mr.category, mr.title, mr.description,
                mr.status, mr.priority, mr.created_at, mr.updated_at,
                p.property_id, p.title as property_title, p.location as property_location,
                COALESCE(lp.full_name, lpp.display_name) as landlord_name,
                COALESCE(lp.phone, lpp.public_phone) as landlord_phone,
                lu.email as landlord_email,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image,
                COALESCE((SELECT json_agg(mi.image_url ORDER BY mi.image_id)
                          FROM maintenance_images mi WHERE mi.request_id = mr.request_id), '[]'::json) AS images
             FROM maintenance_requests mr
             JOIN properties p ON mr.property_id = p.property_id
             JOIN users lu ON mr.landlord_user_id = lu.user_id
                 LEFT JOIN landlord_profiles lp ON lu.user_id = lp.user_id
                 LEFT JOIN landlord_public_profiles lpp ON lu.user_id = lpp.user_id
             WHERE mr.tenant_user_id = $1
             ORDER BY mr.created_at DESC`,
            [user_id]
        );


        const complaints = await Promise.all(result.rows.map(async (complaint) => {
            const messages = await pool.query(
                `SELECT mm.*, 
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
        console.error('getComplaints error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

const COMPLAINT_CATEGORIES = ['HVAC', 'Plumbing', 'Electrical', 'Appliances', 'Doors/Windows', 'Flooring', 'Painting', 'Security', 'Other'];
const MAX_COMPLAINT_PHOTOS = 5;
const MAX_PHOTO_LENGTH = 4 * 1024 * 1024;
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;

export const createComplaint = async (req, res) => {
    const { user_id } = req.user;
    const { category, priority = 'MEDIUM', lease_id, images = [] } = req.body;
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!lease_id || !category || !title || !description) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    if (!COMPLAINT_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Please choose a valid category' });
    }
    if (!['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
        return res.status(400).json({ message: 'Invalid priority' });
    }
    if (title.length > 100 || description.length > 2000) {
        return res.status(400).json({ message: 'The summary must be 100 characters or fewer and the description 2000 or fewer' });
    }
    if (!Array.isArray(images) || images.length > MAX_COMPLAINT_PHOTOS) {
        return res.status(400).json({ message: `You can attach up to ${MAX_COMPLAINT_PHOTOS} photos` });
    }
    if (images.some(img => typeof img !== 'string' || img.length > MAX_PHOTO_LENGTH || !PHOTO_PATTERN.test(img))) {
        return res.status(400).json({ message: 'Photos must be JPEG, PNG, WebP or GIF images under 3 MB' });
    }

    const lease = await pool.query(
        `SELECT lease_id, property_id, landlord_user_id FROM leases
         WHERE lease_id = $1 AND tenant_user_id = $2 AND lease_status = 'active' AND end_date >= CURRENT_DATE`,
        [lease_id, user_id]
    );
    if (lease.rowCount === 0) {
        return res.status(403).json({ message: 'You can only report issues for a property you are renting' });
    }
    const { property_id, landlord_user_id } = lease.rows[0];

    let photoUrls = [];
    try {
        photoUrls = await Promise.all(images.map(img =>
            getCloudinary().uploader.upload(img, {
                folder: 'manazil/complaints',
                transformation: [{ width: 1200, quality: 'auto' }]
            }).then(uploaded => uploaded.secure_url)
        ));
    } catch (err) {
        console.error('complaint photo upload error:', err);
        return res.status(502).json({ message: "Your photos couldn't be uploaded. Try again, or send the request without them." });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await client.query(
            `INSERT INTO maintenance_requests 
             (tenant_user_id, landlord_user_id, property_id, lease_id, category, title, description, priority, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'submitted')
             RETURNING *`,
            [user_id, landlord_user_id, property_id, lease_id, category, title, description, priority]
        );
        for (const url of photoUrls) {
            await client.query(
                'INSERT INTO maintenance_images (request_id, image_url) VALUES ($1, $2)',
                [result.rows[0].request_id, url]
            );
        }
        await client.query('COMMIT');
        return res.status(201).json({ success: true, complaint: { ...result.rows[0], images: photoUrls } });
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('createComplaint error:', err);
        return res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
};

export const addComplaintMessage = async (req, res) => {
    const { user_id, role } = req.user;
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
            'SELECT request_id FROM maintenance_requests WHERE request_id = $1 AND tenant_user_id = $2',
            [complaintId, user_id]
        );
        if (complaintCheck.rowCount === 0) return res.status(404).json({ message: 'Complaint not found' });

        const result = await pool.query(
            `INSERT INTO maintenance_messages 
             (request_id, sender_user_id, sender_role, message_text, message_type)
             VALUES ($1, $2, $3, $4, 'text')
             RETURNING *`,
            [complaintId, user_id, role, message_text]
        );

        await pool.query(
            `UPDATE maintenance_requests SET updated_at = NOW() WHERE request_id = $1`,
            [complaintId]
        );

        return res.status(201).json({ success: true, message: result.rows[0] });
    } catch (err) {
        console.error('addComplaintMessage error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};



export const getPayments = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT 
                pay.payment_id, pay.amount, pay.due_date, pay.paid_date,
                pay.payment_status, pay.payment_frequency, pay.payment_notes,
                pay.created_at,
                l.lease_id, l.start_date, l.end_date, l.rent_amount, l.rent_period, l.security_deposit,
                p.title as property_title, p.location as property_location, p.emirate,
                COALESCE(lp.full_name, lpp.display_name) as landlord_name,
                pay.landlord_user_id,
                COALESCE(lpp.public_phone, lp.phone) as landlord_phone,
                COALESCE(lpp.public_email, lu.email) as landlord_email,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image
             FROM payments pay
             JOIN leases l ON pay.lease_id = l.lease_id
             JOIN properties p ON l.property_id = p.property_id
                 LEFT JOIN landlord_profiles lp ON pay.landlord_user_id = lp.user_id
                 LEFT JOIN landlord_public_profiles lpp ON pay.landlord_user_id = lpp.user_id
                 LEFT JOIN users lu ON pay.landlord_user_id = lu.user_id AND lu.is_active = true
             WHERE pay.tenant_user_id = $1
             AND l.lease_status = 'active' 
             ORDER BY pay.due_date ASC`,
            [user_id]
        );
        return res.json({ success: true, payments: result.rows });
    } catch (err) {
        console.error('getPayments error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};




export const getLeases = async (req, res) => {
    const { user_id } = req.user;
    try {
        const result = await pool.query(
            `SELECT
                l.landlord_user_id,
                l.lease_id, l.rental_type, l.rent_amount, l.rent_period,
                l.start_date, l.end_date, l.security_deposit, l.lease_status,
                l.tenant_signature, l.tenant_signature_date,
                l.landlord_signature, l.landlord_signature_date,
                l.utilities_included, l.pets_allowed, l.smoking_allowed,
                l.notice_period_days, l.late_payment_penalty_percent,
                l.utilities_paid_by, l.cooling_paid_by, l.registration_fee_paid_by, l.special_terms,
                l.created_at,
                p.property_id, p.title as property_title, p.location as property_location,
                p.emirate, p.bedrooms, p.bathrooms, p.area_sqft,
                COALESCE(lp.full_name, lpp.display_name) as landlord_name,
                lp.verification_status as landlord_verification,
                COALESCE(lp.phone, lpp.public_phone) as landlord_phone,
                lu.email as landlord_email,
                (SELECT image_url FROM property_images 
                 WHERE property_id = p.property_id AND is_primary = true LIMIT 1) as property_image
             FROM leases l
             JOIN properties p ON l.property_id = p.property_id
             JOIN users lu ON l.landlord_user_id = lu.user_id
                 LEFT JOIN landlord_profiles lp ON l.landlord_user_id = lp.user_id
                 LEFT JOIN landlord_public_profiles lpp ON l.landlord_user_id = lpp.user_id
             WHERE l.tenant_user_id = $1
             ORDER BY l.created_at DESC`,
            [user_id]
        );

        const leases = result.rows;
        const active = leases.filter(l => l.lease_status === 'active');
        const pending = leases.filter(l => l.lease_status === 'pending');


        const leasesWithPayments = await Promise.all(leases.map(async (lease) => {
            const payments = await pool.query(
                `SELECT payment_id, amount, due_date, paid_date, payment_status
                 FROM payments WHERE lease_id = $1 ORDER BY due_date ASC`,
                [lease.lease_id]
            );
            return { ...lease, payments: payments.rows };
        }));

        return res.json({
            success: true,
            leases: leasesWithPayments,
            active: leasesWithPayments.filter(l => l.lease_status === 'active'),
            pending: leasesWithPayments.filter(l => l.lease_status === 'pending')
        });
    } catch (err) {
        console.error('getLeases error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const signLease = async (req, res) => {
    const { user_id } = req.user;
    const { leaseId } = req.params;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const leaseCheck = await client.query(
            `SELECT lease_id, lease_status, landlord_signature, property_id
             FROM leases WHERE lease_id = $1 AND tenant_user_id = $2 FOR UPDATE`,
            [leaseId, user_id]
        );

        if (leaseCheck.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Lease not found' });
        }

        const lease = leaseCheck.rows[0];

        if (lease.lease_status !== 'pending') {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'Lease is not pending signature' });
        }
        if (!lease.landlord_signature) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'Landlord has not signed yet' });
        }

        const profileResult = await client.query(
            'SELECT full_name FROM tenant_profiles WHERE user_id = $1', [user_id]
        );
        const tenantName = profileResult.rows[0]?.full_name || 'Tenant';
        const timestamp = new Date();

        const result = await client.query(
            `UPDATE leases 
             SET tenant_signature = $1, tenant_signature_date = $2,
                 lease_status = 'active', signed_at = $2
             WHERE lease_id = $3
             RETURNING *`,
            [tenantName, timestamp, leaseId]
        );

        await client.query(
            `UPDATE applications SET status = 'rejected'
             WHERE property_id = $1 AND tenant_user_id <> $2
               AND status IN ('submitted', 'under_review', 'approved')`,
            [lease.property_id, user_id]
        );
        await client.query(
            `UPDATE viewings SET status = 'cancelled'
             WHERE property_id = $1 AND tenant_user_id <> $2
               AND status IN ('scheduled', 'confirmed')`,
            [lease.property_id, user_id]
        );

        await client.query('COMMIT');
        return res.json({ success: true, lease: result.rows[0] });
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('signLease error:', err);
        return res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
};


export const changePassword = async (req, res) => {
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
        console.error('changePassword error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const updateProfile = async (req, res) => {
    const { user_id } = req.user;
    const { full_name, phone, nationality, date_of_birth, marital_status, number_of_occupants, emergency_contact, emergency_phone } = req.body;
    try {
        const result = await pool.query(
            `UPDATE tenant_profiles SET
                full_name = COALESCE($1, full_name),
                phone = COALESCE($2, phone),
                nationality = $3,
                date_of_birth = $4,
                marital_status = $5,
                number_of_occupants = COALESCE($6, number_of_occupants),
                emergency_contact = $7,
                emergency_phone = $8,
                profile_complete = true
             WHERE user_id = $9 RETURNING *`,
            [full_name, phone, nationality, date_of_birth, marital_status, number_of_occupants, emergency_contact, emergency_phone, user_id]
        );
        return res.json({ success: true, profile: result.rows[0] });
    } catch (err) {
        console.error('updateProfile error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};


export const deleteAccount = async (req, res) => {
    try {
        const { status, body } = await closeAccount(req.user.user_id, "tenant", req.body?.password);
        return res.status(status).json(body);
    } catch (err) {
        console.error('deleteAccount error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};