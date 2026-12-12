import bcrypt from "bcryptjs";
import crypto from "crypto";
import pool from "../config/db.js";

const LEASE_OWNER = { tenant: "tenant_user_id", landlord: "landlord_user_id" };

const anonymise = async (client, userId, role) => {
    const lockedHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
    await client.query(
        `UPDATE users
         SET email = $2, password_hash = $3, is_active = false, email_verified = false, updated_at = NOW()
         WHERE user_id = $1`,
        [userId, `deleted-${userId}@deleted.manazil.invalid`, lockedHash]
    );

    if (role === "tenant") {
        await client.query(
            `UPDATE tenant_profiles
             SET phone = NULL, nationality = NULL, date_of_birth = NULL, emirates_id = NULL,
                 marital_status = NULL, company_name = NULL, job_title = NULL, monthly_salary = NULL,
                 employment_start_date = NULL, emergency_contact = NULL, emergency_phone = NULL
             WHERE user_id = $1`,
            [userId]
        );
        await client.query("DELETE FROM tenant_documents WHERE user_id = $1", [userId]);
    } else {
        await client.query(
            `UPDATE landlord_profiles
             SET phone = NULL, emirates_id = NULL, bank_account_iban = NULL
             WHERE user_id = $1`,
            [userId]
        );
        await client.query(
            `UPDATE landlord_public_profiles
             SET public_email = NULL, public_phone = NULL, profile_photo_url = NULL, show_contact_info = false
             WHERE user_id = $1`,
            [userId]
        );
    }

    await client.query("DELETE FROM saved_properties WHERE user_id = $1", [userId]);
    await client.query("DELETE FROM notifications WHERE user_id = $1", [userId]);
    await client.query("DELETE FROM user_settings WHERE user_id = $1", [userId]);
};

const closeOpenRequests = async (client, userId, role) => {
    const owner = LEASE_OWNER[role];

    const pending = await client.query(
        `UPDATE leases SET lease_status = 'terminated'
         WHERE ${owner} = $1 AND lease_status = 'pending'
         RETURNING lease_id, application_id`,
        [userId]
    );
    for (const lease of pending.rows) {
        await client.query(`DELETE FROM payments WHERE lease_id = $1 AND payment_status <> 'paid'`, [lease.lease_id]);
    }

    await client.query(
        `UPDATE viewings SET status = 'cancelled'
         WHERE ${owner} = $1 AND status IN ('scheduled', 'confirmed')`,
        [userId]
    );
    await client.query(
        `UPDATE applications SET status = 'rejected'
         WHERE ${owner} = $1 AND status IN ('submitted', 'under_review', 'approved')`,
        [userId]
    );
};

export const closeAccount = async (userId, role, password) => {
    if (!password) return { status: 400, body: { message: "Password is required" } };

    const owner = LEASE_OWNER[role];
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const user = await client.query(
            "SELECT password_hash FROM users WHERE user_id = $1 AND role = $2 FOR UPDATE",
            [userId, role]
        );
        if (user.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: 404, body: { message: "Account not found" } };
        }
        if (!(await bcrypt.compare(password, user.rows[0].password_hash))) {
            await client.query("ROLLBACK");
            return { status: 400, body: { message: "Incorrect password" } };
        }

        const running = await client.query(
            `SELECT to_char(end_date, 'FMDD Mon YYYY') AS end_date FROM leases
             WHERE ${owner} = $1 AND lease_status = 'active' AND end_date >= CURRENT_DATE
             ORDER BY end_date DESC LIMIT 1`,
            [userId]
        );
        if (running.rowCount > 0) {
            await client.query("ROLLBACK");
            const message = role === "tenant"
                ? `You have a lease running until ${running.rows[0].end_date}. You can close your account once it ends.`
                : `You have tenants with leases running until ${running.rows[0].end_date}. You can close your account once they end.`;
            return { status: 409, body: { message } };
        }

        await closeOpenRequests(client, userId, role);

        const history = await client.query(
            `SELECT 1 FROM leases
             WHERE ${owner} = $1 AND (signed_at IS NOT NULL OR lease_status IN ('active', 'expired'))
             LIMIT 1`,
            [userId]
        );

        if (history.rowCount > 0) {
            await anonymise(client, userId, role);
        } else {
            await client.query("DELETE FROM users WHERE user_id = $1", [userId]);
        }

        await client.query("COMMIT");
        return { status: 200, body: { success: true, message: "Account deleted" } };
    } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
    } finally {
        client.release();
    }
};
