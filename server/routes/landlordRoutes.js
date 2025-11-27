import { Router } from "express";

import {
    registerLandlord,
    loginLandlord,
    getLandlordMe,
} from "../controllers/landlordController.js";
import { protect, requireLandlord } from "../middleware/authMiddleware.js";

const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "landlord" });
});

router.post("/register", registerLandlord);
router.post("/login", loginLandlord);
router.get("/me", protect, requireLandlord, getLandlordMe);

export default router;
