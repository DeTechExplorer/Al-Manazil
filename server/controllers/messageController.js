import pool from '../config/db.js';

export const getConversations = async (req, res) => {
    const { user_id, role } = req.user;
    try {
        const result = await pool.query(
            `SELECT DISTINCT
                l.lease_id,
                l.lease_status,
                p.title as property_title,
                p.location as property_location,
                CASE WHEN $2 = 'landlord' THEN tp.full_name ELSE lp.full_name END as contact_name,
                CASE WHEN $2 = 'landlord' THEN tu.email ELSE lu.email END as contact_email,
                CASE WHEN $2 = 'landlord' THEN l.tenant_user_id ELSE l.landlord_user_id END as contact_id,
                (SELECT content FROM messages WHERE lease_id = l.lease_id ORDER BY created_at DESC LIMIT 1) as last_message,
                (SELECT created_at FROM messages WHERE lease_id = l.lease_id ORDER BY created_at DESC LIMIT 1) as last_message_at,
                (SELECT COUNT(*) FROM messages WHERE lease_id = l.lease_id AND receiver_id = $1 AND is_read = false) as unread_count
             FROM leases l
             JOIN properties p ON l.property_id = p.property_id
             JOIN users tu ON l.tenant_user_id = tu.user_id
             JOIN users lu ON l.landlord_user_id = lu.user_id
             JOIN tenant_profiles tp ON l.tenant_user_id = tp.user_id
             JOIN landlord_profiles lp ON l.landlord_user_id = lp.user_id
             WHERE (l.tenant_user_id = $1 OR l.landlord_user_id = $1)
               AND l.lease_status IN ('active', 'pending')
             ORDER BY last_message_at DESC NULLS LAST`,
            [user_id, role]
        );
        return res.json({ success: true, conversations: result.rows });
    } catch (err) {
        console.error('getConversations error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getMessages = async (req, res) => {
    const { user_id } = req.user;
    const { leaseId } = req.params;
    try {
        const leaseCheck = await pool.query(
            `SELECT lease_id FROM leases 
             WHERE lease_id = $1 AND (tenant_user_id = $2 OR landlord_user_id = $2)`,
            [leaseId, user_id]
        );
        if (leaseCheck.rowCount === 0) return res.status(403).json({ message: 'Access denied' });

        await pool.query(
            `UPDATE messages SET is_read = true 
             WHERE lease_id = $1 AND receiver_id = $2`,
            [leaseId, user_id]
        );

        const result = await pool.query(
            `SELECT 
                m.message_id, m.content, m.created_at, m.is_read,
                m.sender_id, m.receiver_id,
                CASE WHEN m.sender_id = u.user_id THEN 
                    COALESCE(tp.full_name, lp.full_name)
                END as sender_name
             FROM messages m
             JOIN users u ON m.sender_id = u.user_id
             LEFT JOIN tenant_profiles tp ON u.user_id = tp.user_id AND u.role = 'tenant'
             LEFT JOIN landlord_profiles lp ON u.user_id = lp.user_id AND u.role = 'landlord'
             WHERE m.lease_id = $1
             ORDER BY m.created_at ASC`,
            [leaseId]
        );
        return res.json({ success: true, messages: result.rows });
    } catch (err) {
        console.error('getMessages error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const sendMessage = async (req, res) => {
    const { user_id } = req.user;
    const { leaseId } = req.params;
    const { content } = req.body;

    if (!content?.trim()) return res.status(400).json({ message: 'Message cannot be empty' });

    try {
        const leaseCheck = await pool.query(
            `SELECT lease_id, tenant_user_id, landlord_user_id FROM leases 
             WHERE lease_id = $1 AND (tenant_user_id = $2 OR landlord_user_id = $2)
             AND lease_status IN ('active', 'pending')`,
            [leaseId, user_id]
        );
        if (leaseCheck.rowCount === 0) return res.status(403).json({ message: 'Access denied' });

        const lease = leaseCheck.rows[0];
        const receiver_id = lease.tenant_user_id === user_id
            ? lease.landlord_user_id
            : lease.tenant_user_id;

        const result = await pool.query(
            `INSERT INTO messages (lease_id, sender_id, receiver_id, content)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [leaseId, user_id, receiver_id, content.trim()]
        );

        return res.status(201).json({ success: true, message: result.rows[0] });
    } catch (err) {
        console.error('sendMessage error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};