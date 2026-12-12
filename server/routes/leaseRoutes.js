import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getLeaseDocument } from "../controllers/leaseController.js";

const router = Router();

router.get("/:leaseId/document", protect, getLeaseDocument);

export default router;
