import pool from "../config/db.js";

export const HAS_OPEN_LEASE = `EXISTS (
    SELECT 1 FROM leases ol
    WHERE ol.property_id = p.property_id
      AND ol.lease_status IN ('pending', 'active')
      AND ol.end_date >= CURRENT_DATE
)`;

export const IS_LISTED = `(
    p.property_status = 'available'
    AND NOT ${HAS_OPEN_LEASE}
    AND EXISTS (SELECT 1 FROM users lu WHERE lu.user_id = p.landlord_user_id AND lu.is_active)
)`;

export const OCCUPANCY = `CASE
    WHEN EXISTS (
        SELECT 1 FROM leases ol
        WHERE ol.property_id = p.property_id
          AND ol.lease_status = 'active'
          AND ol.end_date >= CURRENT_DATE
    ) THEN 'occupied'
    WHEN ${HAS_OPEN_LEASE} THEN 'reserved'
    ELSE p.property_status
END`;

export const findListedProperty = async (propertyId, db = pool) => {
    const result = await db.query(
        `SELECT p.property_id, p.landlord_user_id, ${IS_LISTED} AS is_listed
         FROM properties p WHERE p.property_id = $1`,
        [propertyId]
    );
    return result.rows[0] || null;
};
