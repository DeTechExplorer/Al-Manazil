import { Router } from "express";
import {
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


export default router;
