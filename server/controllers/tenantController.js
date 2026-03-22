import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";
import { generateOTP, sendOTPEmail, sendWelcomeEmail } from "../utils/EmailService.js";



export const initiateRegistration = async (req, res) => {
    const { email, password, full_name, phone } = req.body;

    if (!email || !password || !full_name || !phone) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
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
            [email, otp, expiresAt]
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

    try {
        const result = await pool.query(
            `SELECT otp_id FROM otp_verifications 
             WHERE email = $1 AND otp_code = $2 AND purpose = 'registration'
             AND is_used = false AND expires_at > NOW()`,
            [email, otp]
        );

        if (result.rowCount === 0) {
            return res.status(400).json({ message: "Invalid or expired verification code" });
        }

        await pool.query(
            "UPDATE otp_verifications SET is_used = true WHERE otp_id = $1",
            [result.rows[0].otp_id]
        );

        return res.status(200).json({
            success: true,
            message: "Email verified successfully",
            verified: true
        });
    } catch (err) {
        console.error("verifyOTP error:", err);
        return res.status(500).json({ message: "Verification failed" });
    }
};


export const resendOTP = async (req, res) => {
    const { email, full_name } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const recentOTPs = await pool.query(
            `SELECT COUNT(*) as count FROM otp_verifications 
             WHERE email = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
            [email]
        );

        if (parseInt(recentOTPs.rows[0].count) >= 3) {
            return res.status(429).json({ message: "Too many requests. Please try again later." });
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
            [email, otp, expiresAt]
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

    if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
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
            `SELECT lease_id, property_id, start_date, end_date 
             FROM leases 
             WHERE tenant_user_id = $1 AND lease_status = 'active'
             LIMIT 1`,
            [user.user_id]
        );

        const hasActiveLease = leaseResult.rowCount > 0;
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
             WHERE l.tenant_user_id = $1 AND l.lease_status = 'active'
             LIMIT 1`,
            [user_id]
        );

        const hasActiveLease = leaseResult.rowCount > 0;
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
