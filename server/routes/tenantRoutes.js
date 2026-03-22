import { Router } from "express";
import {
    initiateRegistration,
    verifyOTP,
    resendOTP,
    registerTenant,
    loginTenant,
    getTenantMe,
} from "../controllers/tenantController.js";
import { protect, requireTenant } from "../middleware/authMiddleware.js";


const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "tenant" });
});

router.post("/register", registerTenant);
router.post("/login", loginTenant);
router.get("/me", protect, requireTenant, getTenantMe);
router.post("/register/initiate", initiateRegistration);
router.post("/register/verify-otp", verifyOTP);
router.post("/register/resend-otp", resendOTP);


export default router;
