import { Router } from "express";
import { requestPasswordReset, resetPassword } from "../controllers/authController.js";
import { codeRequestLimiter, codeRequestIpLimiter, codeCheckLimiter } from "../middleware/rateLimits.js";

const router = Router();

router.post("/forgot-password", codeRequestIpLimiter, codeRequestLimiter, requestPasswordReset);
router.post("/reset-password", codeCheckLimiter, resetPassword);

export default router;
