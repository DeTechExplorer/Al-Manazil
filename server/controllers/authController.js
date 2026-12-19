import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { generateOTP, sendPasswordResetEmail } from "../utils/EmailService.js";
import { passwordProblem } from "../utils/passwords.js";
import { checkCode, hashCode } from "../utils/codes.js";

const RESET_SENT = "If an account exists for this email, we've sent a reset code to it.";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const requestPasswordReset = async (req, res) => {
    const { email } = req.body;
    if (typeof email !== "string" || !EMAIL_PATTERN.test(email)) {
        return res.status(400).json({ message: "Please enter a valid email" });
    }

    try {
        const account = await pool.query(
            "SELECT user_id FROM users WHERE email = $1 AND is_active = true",
            [email]
        );
        if (account.rowCount === 0) {
            return res.json({ success: true, message: RESET_SENT });
        }

        const recent = await pool.query(
            `SELECT 1 FROM otp_verifications
             WHERE email = $1 AND purpose = 'password_reset' AND created_at > NOW() - INTERVAL '60 seconds'`,
            [email]
        );
        if (recent.rowCount > 0) {
            return res.json({ success: true, message: RESET_SENT });
        }

        const code = generateOTP();
        await pool.query(
            "DELETE FROM otp_verifications WHERE email = $1 AND purpose = 'password_reset'",
            [email]
        );
        await pool.query(
            `INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
             VALUES ($1, $2, 'password_reset', NOW() + INTERVAL '10 minutes')`,
            [email, hashCode(email, "password_reset", code)]
        );
        sendPasswordResetEmail(email, code).catch((err) => console.error("password reset email error:", err));

        return res.json({ success: true, message: RESET_SENT });
    } catch (err) {
        console.error("requestPasswordReset error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export const resetPassword = async (req, res) => {
    const { email, code, new_password } = req.body;
    if (typeof email !== "string" || typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ message: "Please enter your email and the code we sent" });
    }
    const problem = passwordProblem(new_password);
    if (problem) return res.status(400).json({ message: problem });

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const check = await checkCode(email, "password_reset", code.trim(), client);
        if (!check.ok) {
            await client.query("COMMIT");
            return res.status(400).json({ message: check.message });
        }

        const hash = await bcrypt.hash(new_password, 10);
        const updated = await client.query(
            `UPDATE users SET password_hash = $1, password_changed_at = date_trunc('second', NOW()), updated_at = NOW()
             WHERE email = $2 AND is_active = true
             RETURNING role`,
            [hash, email]
        );
        await client.query(
            "UPDATE otp_verifications SET is_used = true WHERE otp_id = $1",
            [check.otpId]
        );
        await client.query("COMMIT");

        if (updated.rowCount === 0) {
            return res.status(400).json({ message: "Invalid or expired code" });
        }
        return res.json({ success: true, role: updated.rows[0].role, message: "Your password has been updated" });
    } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("resetPassword error:", err);
        return res.status(500).json({ message: "Server error" });
    } finally {
        client.release();
    }
};
