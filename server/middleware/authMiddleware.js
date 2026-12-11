import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }

    try {
        const result = await pool.query(
            "SELECT role, is_active, EXTRACT(EPOCH FROM password_changed_at)::bigint AS changed FROM users WHERE user_id = $1",
            [decoded.user_id]
        );
        const account = result.rows[0];
        if (!account || !account.is_active || account.role !== decoded.role) {
            return res.status(401).json({ message: "This account is no longer active." });
        }
        if (account.changed && decoded.iat < Number(account.changed)) {
            return res.status(401).json({ message: "Your password was changed. Please log in again." });
        }
    } catch (err) {
        console.error("protect error:", err);
        return res.status(500).json({ message: "Server error" });
    }

    req.user = { user_id: decoded.user_id, role: decoded.role };
    next();
};

export const requireTenant = (req, res, next) => {
    if (!req.user || req.user.role !== "tenant") {
        return res.status(403).json({ message: "Tenant access only" });
    }
    next();
};

export const requireLandlord = (req, res, next) => {
    if (!req.user || req.user.role !== "landlord") {
        return res.status(403).json({ message: "Landlord access only" });
    }
    next();
};
