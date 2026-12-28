import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const readToken = async (req) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
    if (!token) return { status: 401, message: "Not authorized, no token" };

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch (err) {
        return { status: 401, message: "Your session has expired. Please log in again." };
    }

    const result = await pool.query(
        "SELECT role, is_active, EXTRACT(EPOCH FROM password_changed_at)::bigint AS changed FROM users WHERE user_id = $1",
        [decoded.user_id]
    );
    const account = result.rows[0];
    if (!account || !account.is_active || account.role !== decoded.role) {
        return { status: 401, message: "This account is no longer active." };
    }
    if (account.changed && decoded.iat < Number(account.changed)) {
        return { status: 401, message: "Your password was changed. Please log in again." };
    }
    return { user: { user_id: decoded.user_id, role: decoded.role } };
};

export const protect = async (req, res, next) => {
    try {
        const { user, status, message } = await readToken(req);
        if (!user) return res.status(status).json({ message });
        req.user = user;
        next();
    } catch (err) {
        console.error("protect error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const optionalAuth = async (req, res, next) => {
    try {
        const { user } = await readToken(req);
        if (user) req.user = user;
    } catch (err) {
        console.error("optionalAuth error:", err);
    }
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
