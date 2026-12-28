import { Router } from "express";

import {
    registerLandlord,
    loginLandlord,
    getLandlordMe,
    getViewingRequests,
    updateViewingStatus,unlockApplication, getApplications, getLeases, createLease, withdrawLease, updateApplicationStatus,
    getPayments, markPaymentPaid, sendPaymentReminder,
    getLandlordComplaints, addLandlordComplaintMessage, updateComplaintStatus,
    updateLandlordProfile, changeLandlordPassword, deleteLandlordAccount, getLandlordPublicProfile
} from "../controllers/landlordController.js";
import { protect, requireLandlord, optionalAuth } from "../middleware/authMiddleware.js";
import { initiateRegistration, verifyOTP, resendOTP } from "../controllers/tenantController.js";
import { loginLimiter, codeRequestLimiter, codeRequestIpLimiter, codeCheckLimiter } from "../middleware/rateLimits.js";

const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "landlord" });
});

router.post("/register/initiate", codeRequestIpLimiter, codeRequestLimiter, initiateRegistration);
router.post("/register/verify-otp", codeCheckLimiter, verifyOTP);
router.post("/register/resend-otp", codeRequestIpLimiter, codeRequestLimiter, resendOTP);
router.post("/register", codeCheckLimiter, registerLandlord);
router.post("/login", loginLimiter, loginLandlord);
router.get("/me", protect, requireLandlord, getLandlordMe);

router.get('/viewings', protect, requireLandlord, getViewingRequests);
router.put('/viewings/:viewingId', protect, requireLandlord, updateViewingStatus);
router.put('/viewings/:viewingId/unlock', protect, requireLandlord, unlockApplication);

router.get('/applications', protect, requireLandlord, getApplications);
router.put('/applications/:applicationId', protect, requireLandlord, updateApplicationStatus);
router.get('/leases', protect, requireLandlord, getLeases);
router.post('/leases', protect, requireLandlord, createLease);
router.put('/leases/:leaseId/withdraw', protect, requireLandlord, withdrawLease);

router.get('/payments', protect, requireLandlord, getPayments);
router.put('/payments/:paymentId/paid', protect, requireLandlord, markPaymentPaid);
router.post('/payments/:paymentId/remind', protect, requireLandlord, sendPaymentReminder);

router.get('/complaints', protect, requireLandlord, getLandlordComplaints);
router.post('/complaints/:complaintId/messages', protect, requireLandlord, addLandlordComplaintMessage);
router.put('/complaints/:complaintId/status', protect, requireLandlord, updateComplaintStatus);

router.put('/profile', protect, requireLandlord, updateLandlordProfile);
router.put('/change-password', protect, requireLandlord, changeLandlordPassword);
router.delete('/account', protect, requireLandlord, deleteLandlordAccount);

router.get('/:id/public-profile', optionalAuth, getLandlordPublicProfile);
export default router;
