import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";

export const registerLandlord = async (req, res) => {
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
       VALUES ($1, $2, 'landlord')
       RETURNING user_id, email, role, created_at`,
            [email, passwordHash]
        );

        const user = userResult.rows[0];

        const privateProfileResult = await pool.query(
            `INSERT INTO landlord_profiles (user_id, full_name, phone)
       VALUES ($1, $2, $3)
       RETURNING profile_id, full_name, phone`,
            [user.user_id, full_name, phone]
        );

        const token = generateToken(user.user_id, user.role);

        return res.status(201).json({
            token,
            user,
            privateProfile: privateProfileResult.rows[0],
            publicProfile: null,
        });
    } catch (err) {
        console.error("registerLandlord error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const loginLandlord = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Missing email or password" });
    }

    try {
        const userResult = await pool.query(
            "SELECT user_id, email, password_hash, role, is_active FROM users WHERE email = $1 AND role = 'landlord'",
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
        const result = await pool.query(
            `UPDATE viewings SET status = $1
             WHERE viewing_id = $2 AND landlord_user_id = $3
             RETURNING *`,
            [status, viewingId, user_id]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Viewing not found' });
        return res.json({ success: true, viewing: result.rows[0] });
    } catch (err) {
        console.error('updateViewingStatus error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};
