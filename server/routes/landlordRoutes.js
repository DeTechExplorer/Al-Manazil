import { Router } from "express";

import {
    registerLandlord,
    loginLandlord,
    getLandlordMe,
    getViewingRequests,
    updateViewingStatus,unlockApplication, getApplications, getLeases, createLease, updateApplicationStatus,
    getPayments, markPaymentPaid, sendPaymentReminder,
    getLandlordComplaints, addLandlordComplaintMessage, updateComplaintStatus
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
router.put('/viewings/:viewingId/unlock', protect, requireLandlord, unlockApplication);

router.get('/applications', protect, requireLandlord, getApplications);
router.put('/applications/:applicationId', protect, requireLandlord, updateApplicationStatus);
router.get('/leases', protect, requireLandlord, getLeases);
router.post('/leases', protect, requireLandlord, createLease);

router.get('/payments', protect, requireLandlord, getPayments);
router.put('/payments/:paymentId/paid', protect, requireLandlord, markPaymentPaid);
router.post('/payments/:paymentId/remind', protect, requireLandlord, sendPaymentReminder);

router.get('/complaints', protect, requireLandlord, getLandlordComplaints);
router.post('/complaints/:complaintId/messages', protect, requireLandlord, addLandlordComplaintMessage);
router.put('/complaints/:complaintId/status', protect, requireLandlord, updateComplaintStatus);

export default router;
