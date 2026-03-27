import { Router } from "express";
import {
    getPublicProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    getMyProperties,
    submitViewingRequest,
    predictRent
} from "../controllers/propertyController.js";
import { protect, requireLandlord } from "../middleware/authMiddleware.js";
import pool from "../config/db.js";
import getCloudinary from '../utils/cloudinary.js';

const router = Router();

router.get("/landlord/my-properties", protect, requireLandlord, getMyProperties);
router.get("/", getPublicProperties);
router.get("/:id", getPropertyById);
router.post("/", protect, requireLandlord, createProperty);
router.put("/:id", protect, requireLandlord, updateProperty);
router.post("/viewings", protect, submitViewingRequest);
router.post("/predict-rent", protect, requireLandlord, predictRent);

router.delete("/:id", protect, requireLandlord, async (req, res) => {
    const { user_id } = req.user;
    const { id } = req.params;
    try {
        const result = await pool.query(
            'DELETE FROM properties WHERE property_id = $1 AND landlord_user_id = $2 RETURNING property_id',
            [id, user_id]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Property not found' });
        return res.json({ success: true });
    } catch (err) {
        return res.status(500).json({ message: 'Server error' });
    }
});

router.post('/:id/images', protect, requireLandlord, async (req, res) => {
    const { id } = req.params;
    const { image_url, is_primary } = req.body;
    try {
        const uploaded = await getCloudinary().uploader.upload(image_url, {
            folder: 'manazil/properties',
            transformation: [{ width: 800, quality: 'auto' }]
        });

        if (is_primary) {
            await pool.query(
                'UPDATE property_images SET is_primary = false WHERE property_id = $1', [id]
            );
        }

        const result = await pool.query(
            `INSERT INTO property_images (property_id, image_url, is_primary)
             VALUES ($1, $2, $3) RETURNING *`,
            [id, uploaded.secure_url, is_primary || false]
        );
        return res.status(201).json({ success: true, image: result.rows[0] });
    } catch (err) {
        console.error('image upload error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
});

export default router;