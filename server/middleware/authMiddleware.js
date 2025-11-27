import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
    let token = null;

    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            user_id: decoded.user_id,
            role: decoded.role,
        };
        next();
    } catch (err) {
        console.error("JWT error:", err.message);
        return res.status(401).json({ message: "Not authorized, token failed" });
    }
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
