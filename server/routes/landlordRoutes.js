import { Router } from "express";

import {
    registerLandlord,
    loginLandlord,
    getLandlordMe,
    getViewingRequests,
    updateViewingStatus
} from "../controllers/landlordController.js";
import { protect, requireLandlord } from "../middleware/authMiddleware.js";

const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "landlord" });
});

router.post("/register", registerLandlord);
router.post("/login", loginLandlord);
router.get("/me", protect, requireLandlord, getLandlordMe);

router.get('/viewings', protect, requireLandlord, getViewingRequests);
router.put('/viewings/:viewingId', protect, requireLandlord, updateViewingStatus);

export default router;
