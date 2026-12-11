import pool from '../config/db.js';

export const getConversations = async (req, res) => {
    const { user_id, role } = req.user;
    try {
        const result = await pool.query(
            `SELECT DISTINCT ON (other_user_id)
                other_user_id,
                contact_name,
                contact_email,
                last_message,
                last_message_at,
                unread_count
             FROM (
                 SELECT
                 CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END as other_user_id,
                 CASE WHEN m.sender_id = $1 THEN
                 COALESCE(tp2.full_name, lp2.full_name, lpp2.display_name, u2.email)
                 ELSE
                 COALESCE(tp1.full_name, lp1.full_name, lpp1.display_name, u1.email)
                 END as contact_name,
                 CASE WHEN m.sender_id = $1 THEN u2.email ELSE u1.email END as contact_email,
                 m.content as last_message,
                 m.created_at as last_message_at,
                 (SELECT COUNT(*) FROM messages m2
                 WHERE m2.sender_id != $1
                 AND m2.receiver_id = $1
                 AND m2.is_read = false
                 AND (m2.sender_id = CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END)
                 ) as unread_count
                 FROM messages m
                 JOIN users u1 ON m.sender_id = u1.user_id
                 JOIN users u2 ON m.receiver_id = u2.user_id
                 LEFT JOIN tenant_profiles tp1 ON u1.user_id = tp1.user_id
                 LEFT JOIN tenant_profiles tp2 ON u2.user_id = tp2.user_id
                 LEFT JOIN landlord_profiles lp1 ON u1.user_id = lp1.user_id
                 LEFT JOIN landlord_profiles lp2 ON u2.user_id = lp2.user_id
                 LEFT JOIN landlord_public_profiles lpp1 ON u1.user_id = lpp1.user_id
                 LEFT JOIN landlord_public_profiles lpp2 ON u2.user_id = lpp2.user_id
                 WHERE m.sender_id = $1 OR m.receiver_id = $1
                 ORDER BY m.created_at DESC
                 ) conversations
             ORDER BY other_user_id, last_message_at DESC`,
            [user_id]
        );
        return res.json({ success: true, conversations: result.rows });
    } catch (err) {
        console.error('getConversations error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};


export const getMessages = async (req, res) => {
    const { user_id } = req.user;
    const { userId } = req.params;

    try {
        await pool.query(
            `UPDATE messages SET is_read = true 
             WHERE sender_id = $1 AND receiver_id = $2`,
            [userId, user_id]
        );

        const result = await pool.query(
            `SELECT
                 m.message_id, m.content, m.created_at, m.is_read,
                 m.sender_id, m.receiver_id
             FROM messages m
             WHERE (m.sender_id = $1 AND m.receiver_id = $2)
                OR (m.sender_id = $2 AND m.receiver_id = $1)
             ORDER BY m.created_at ASC`,
            [user_id, userId]
        );
        return res.json({ success: true, messages: result.rows });
    } catch (err) {
        console.error('getMessages error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const sendMessage = async (req, res) => {
    const { user_id } = req.user;
    const { userId } = req.params;
    const { content } = req.body;

    if (typeof content !== 'string' || !content.trim()) return res.status(400).json({ message: 'Message cannot be empty' });
    if (content.length > 2000) return res.status(400).json({ message: 'Messages must be 2000 characters or fewer' });
    if (String(userId) === String(user_id)) return res.status(400).json({ message: "You can't message yourself" });

    try {
        const receiverCheck = await pool.query(
            'SELECT role FROM users WHERE user_id = $1 AND is_active = true', [userId]
        );
        if (receiverCheck.rowCount === 0 || receiverCheck.rows[0].role === req.user.role)
            return res.status(404).json({ message: 'User not found' });

        const tenantId = req.user.role === 'tenant' ? user_id : userId;
        const landlordId = req.user.role === 'landlord' ? user_id : userId;
        const allowed = req.user.role === 'tenant'
            ? await pool.query('SELECT 1 FROM properties WHERE landlord_user_id = $1 LIMIT 1', [landlordId])
            : await pool.query(
                `SELECT 1 FROM viewings WHERE tenant_user_id = $1 AND landlord_user_id = $2
                 UNION ALL SELECT 1 FROM applications WHERE tenant_user_id = $1 AND landlord_user_id = $2
                 UNION ALL SELECT 1 FROM leases WHERE tenant_user_id = $1 AND landlord_user_id = $2
                 UNION ALL SELECT 1 FROM messages WHERE sender_id = $1 AND receiver_id = $2
                 LIMIT 1`,
                [tenantId, landlordId]
            );
        if (allowed.rowCount === 0) {
            return res.status(403).json({ message: "You can only message people you're renting with or who contacted you" });
        }

        const result = await pool.query(
            `INSERT INTO messages (sender_id, receiver_id, content)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [user_id, userId, content.trim()]
        );

        return res.status(201).json({ success: true, message: result.rows[0] });
    } catch (err) {
        console.error('sendMessage error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
};