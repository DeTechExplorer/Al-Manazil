import pool from "../config/db.js";

export const getLeaseDocument = async (req, res) => {
    const { user_id } = req.user;
    const { leaseId } = req.params;

    try {
        const result = await pool.query(
            `SELECT
                l.lease_id, l.lease_status, l.rental_type, l.rent_amount, l.rent_period,
                l.start_date, l.end_date, l.security_deposit,
                l.tenant_signature, l.tenant_signature_date,
                l.landlord_signature, l.landlord_signature_date,
                l.notice_period_days, l.late_payment_penalty_percent,
                l.utilities_paid_by, l.cooling_paid_by, l.registration_fee_paid_by, l.special_terms,
                l.created_at,
                p.title AS property_title, p.location AS property_location, p.address AS property_address,
                p.emirate, p.property_type, p.bedrooms, p.bathrooms, p.area_sqft, p.furnishing_status,
                lp.full_name AS landlord_name, lu.email AS landlord_email,
                COALESCE(lpp.public_phone, lp.phone) AS landlord_phone,
                tp.full_name AS tenant_name, tu.email AS tenant_email, tp.phone AS tenant_phone
             FROM leases l
             JOIN properties p ON l.property_id = p.property_id
             JOIN users lu ON l.landlord_user_id = lu.user_id
             JOIN users tu ON l.tenant_user_id = tu.user_id
             LEFT JOIN landlord_profiles lp ON l.landlord_user_id = lp.user_id
             LEFT JOIN landlord_public_profiles lpp ON l.landlord_user_id = lpp.user_id
             LEFT JOIN tenant_profiles tp ON l.tenant_user_id = tp.user_id
             WHERE l.lease_id = $1 AND (l.tenant_user_id = $2 OR l.landlord_user_id = $2)
               AND l.lease_status <> 'terminated'`,
            [leaseId, user_id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Lease not found" });
        }

        const payments = await pool.query(
            `SELECT amount, due_date, paid_date, payment_status
             FROM payments WHERE lease_id = $1 ORDER BY due_date ASC`,
            [leaseId]
        );

        return res.json({ success: true, lease: { ...result.rows[0], payments: payments.rows } });
    } catch (err) {
        console.error("getLeaseDocument error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
