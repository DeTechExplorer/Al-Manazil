import crypto from "crypto";
import pool from "../config/db.js";

export const MAX_CODE_ATTEMPTS = 5;

export const hashCode = (email, purpose, code) =>
    crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(`${purpose}:${email}:${String(code).trim()}`)
        .digest("hex");

const sameCode = (a, b) => {
    const left = Buffer.from(String(a));
    const right = Buffer.from(String(b));
    return left.length === right.length && crypto.timingSafeEqual(left, right);
};

export const checkCode = async (email, purpose, code, db = pool) => {
    const result = await db.query(
        `SELECT otp_id, otp_code, attempts FROM otp_verifications
         WHERE email = $1 AND purpose = $2 AND is_used = false AND expires_at > NOW()
         ORDER BY created_at DESC LIMIT 1
         FOR UPDATE`,
        [email, purpose]
    );
    const row = result.rows[0];
    if (!row) return { ok: false, message: "Invalid or expired code" };
    if (row.attempts >= MAX_CODE_ATTEMPTS) {
        return { ok: false, message: "Too many attempts. Please request a new code." };
    }
    if (!sameCode(row.otp_code, hashCode(email, purpose, code))) {
        await db.query("UPDATE otp_verifications SET attempts = attempts + 1 WHERE otp_id = $1", [row.otp_id]);
        return { ok: false, message: "Invalid or expired code" };
    }
    return { ok: true, otpId: row.otp_id };
};

// True once the sign-up code for this email has been checked, for 30 minutes
// after it was sent.
export const signupEmailVerified = async (email, db = pool) => {
    const result = await db.query(
        `SELECT 1 FROM otp_verifications
         WHERE email = $1 AND purpose = 'registration' AND is_used = true
           AND created_at > NOW() - INTERVAL '30 minutes'
         LIMIT 1`,
        [email]
    );
    return result.rowCount > 0;
};
