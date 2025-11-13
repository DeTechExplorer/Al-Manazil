import { Router } from "express";
const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "landlord" });
});

export default router;
