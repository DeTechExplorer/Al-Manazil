import { Router } from "express";
import {
    getPublicProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    getMyProperties,
    submitViewingRequest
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

export default router;
