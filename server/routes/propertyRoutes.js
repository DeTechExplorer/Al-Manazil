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
import { protect, requireLandlord, requireTenant } from "../middleware/authMiddleware.js";
import pool from "../config/db.js";
import getCloudinary from '../utils/cloudinary.js';

const router = Router();

router.get("/landlord/my-properties", protect, requireLandlord, getMyProperties);
router.get("/", getPublicProperties);
router.get("/:id", getPropertyById);
router.post("/", protect, requireLandlord, createProperty);
router.put("/:id", protect, requireLandlord, updateProperty);
router.post("/viewings", protect, requireTenant, submitViewingRequest);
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

const IMAGE_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
// A 5 MB file is about 6.7 MB once base64-encoded.
const MAX_IMAGE_LENGTH = 7 * 1024 * 1024;

const ownsProperty = async (propertyId, userId) => {
    const result = await pool.query(
        'SELECT 1 FROM properties WHERE property_id = $1 AND landlord_user_id = $2',
        [propertyId, userId]
    );
    return result.rowCount > 0;
};

router.post('/:id/images', protect, requireLandlord, async (req, res) => {
    const { id } = req.params;
    const { image_url, is_primary } = req.body;

    if (typeof image_url !== 'string' || !IMAGE_PATTERN.test(image_url)) {
        return res.status(400).json({ message: 'Photos must be JPEG, PNG or WebP images' });
    }
    if (image_url.length > MAX_IMAGE_LENGTH) {
        return res.status(400).json({ message: 'Each photo must be 5 MB or smaller' });
    }

    try {
        if (!(await ownsProperty(id, req.user.user_id))) {
            return res.status(404).json({ message: 'Property not found' });
        }

        const uploaded = await getCloudinary().uploader.upload(image_url, {
            folder: 'manazil/properties',
            transformation: [{ width: 800, quality: 'auto' }]
        });

        const existing = await pool.query('SELECT 1 FROM property_images WHERE property_id = $1 AND is_primary = true', [id]);
        const makePrimary = Boolean(is_primary) || existing.rowCount === 0;
        if (makePrimary) {
            await pool.query('UPDATE property_images SET is_primary = false WHERE property_id = $1', [id]);
        }

        const result = await pool.query(
            `INSERT INTO property_images (property_id, image_url, is_primary)
             VALUES ($1, $2, $3) RETURNING *`,
            [id, uploaded.secure_url, makePrimary]
        );
        return res.status(201).json({ success: true, image: result.rows[0] });
    } catch (err) {
        console.error('image upload error:', err);
        return res.status(500).json({ message: 'Image upload failed' });
    }
});

router.delete('/:id/images/:imageId', protect, requireLandlord, async (req, res) => {
    const { id, imageId } = req.params;
    try {
        if (!(await ownsProperty(id, req.user.user_id))) {
            return res.status(404).json({ message: 'Property not found' });
        }
        const deleted = await pool.query(
            'DELETE FROM property_images WHERE image_id = $1 AND property_id = $2 RETURNING is_primary',
            [imageId, id]
        );
        if (deleted.rowCount === 0) return res.status(404).json({ message: 'Image not found' });

        if (deleted.rows[0].is_primary) {
            await pool.query(
                `UPDATE property_images SET is_primary = true
                 WHERE image_id = (SELECT MIN(image_id) FROM property_images WHERE property_id = $1)`,
                [id]
            );
        }
        return res.json({ success: true });
    } catch (err) {
        console.error('image delete error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
});

router.put('/:id/images/:imageId/primary', protect, requireLandlord, async (req, res) => {
    const { id, imageId } = req.params;
    try {
        if (!(await ownsProperty(id, req.user.user_id))) {
            return res.status(404).json({ message: 'Property not found' });
        }
        const found = await pool.query('SELECT 1 FROM property_images WHERE image_id = $1 AND property_id = $2', [imageId, id]);
        if (found.rowCount === 0) return res.status(404).json({ message: 'Image not found' });

        await pool.query('UPDATE property_images SET is_primary = (image_id = $1) WHERE property_id = $2', [imageId, id]);
        return res.json({ success: true });
    } catch (err) {
        console.error('set main image error:', err);
        return res.status(500).json({ message: 'Server error' });
    }
});

export default router;