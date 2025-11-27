import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";

export const registerTenant = async (req, res) => {
    const { email, password, full_name, phone } = req.body;

    if (!email || !password || !full_name || !phone) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    try {
        const existing = await pool.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existing.rowCount > 0) {
            return res.status(400).json({ message: "Email already in use" });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const userResult = await pool.query(
            `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'tenant')
       RETURNING user_id, email, role, created_at`,
            [email, passwordHash]
        );

        const user = userResult.rows[0];

        const profileResult = await pool.query(
            `INSERT INTO tenant_profiles (user_id, full_name, phone)
       VALUES ($1, $2, $3)
       RETURNING profile_id, full_name, phone`,
            [user.user_id, full_name, phone]
        );

        const token = generateToken(user.user_id, user.role);

        return res.status(201).json({
            token,
            user,
            profile: profileResult.rows[0],
        });
    } catch (err) {
        console.error("registerTenant error:", err);
        return res.status(500).json({ message: "Server error" });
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

        const token = generateToken(user.user_id, user.role);

        return res.json({
            token,
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role,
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

        return res.json({
            user: userResult.rows[0],
            profile: profileResult.rows[0] || null,
        });
    } catch (err) {
        console.error("getTenantMe error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
