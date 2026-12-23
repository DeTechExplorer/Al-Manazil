import jwt from "jsonwebtoken";

const generateToken = (userId, role) => {
    return jwt.sign(
        { user_id: userId, role },
        process.env.JWT_SECRET,
        { expiresIn: "24h", algorithm: "HS256" }
    );
};

export default generateToken;