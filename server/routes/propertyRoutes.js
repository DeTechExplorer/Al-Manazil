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



const router = Router();


router.get(
    "/landlord/my-properties",
    protect,
    requireLandlord,
    getMyProperties
);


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

export default router;
