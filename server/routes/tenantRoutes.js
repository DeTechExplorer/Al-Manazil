import { Router } from "express";
const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "tenant" });
});

export default router;
