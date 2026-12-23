import { Router } from "express";
import {
    initiateRegistration, verifyOTP, resendOTP, registerTenant, loginTenant, getTenantMe,
    getSavedProperties, getSavedPropertyIds, saveProperty, unsaveProperty,
    getApplications, submitApplication, getApplicationById,
    getComplaints, createComplaint, addComplaintMessage, getUnlockedViewings, getMyViewings, cancelViewing,
    getPayments, getLeases, signLease, changePassword, updateProfile, deleteAccount
} from "../controllers/tenantController.js";
import { protect, requireTenant } from "../middleware/authMiddleware.js";
import { loginLimiter, codeRequestLimiter, codeRequestIpLimiter, codeCheckLimiter } from "../middleware/rateLimits.js";




const router = Router();


router.get("/_ping", (req, res) => {
    res.json({ ok: true, scope: "tenant" });
});


router.post("/register", codeCheckLimiter, registerTenant);
router.post("/login", loginLimiter, loginTenant);
router.post("/register/initiate", codeRequestIpLimiter, codeRequestLimiter, initiateRegistration);
router.post("/register/verify-otp", codeCheckLimiter, verifyOTP);
router.post("/register/resend-otp", codeRequestIpLimiter, codeRequestLimiter, resendOTP);


router.get("/me", protect, requireTenant, getTenantMe);


router.get("/saved", protect, requireTenant, getSavedProperties);
router.get("/saved/ids", protect, requireTenant, getSavedPropertyIds);
router.post("/saved/:propertyId", protect, requireTenant, saveProperty);
router.delete("/saved/:propertyId", protect, requireTenant, unsaveProperty);


router.get("/applications", protect, requireTenant, getApplications);
router.post("/applications", protect, requireTenant, submitApplication);
router.get("/applications/:applicationId", protect, requireTenant, getApplicationById);
router.get('/unlocked-viewings', protect, requireTenant, getUnlockedViewings);
router.get('/viewings', protect, requireTenant, getMyViewings);
router.put('/viewings/:viewingId/cancel', protect, requireTenant, cancelViewing);


router.get("/complaints", protect, requireTenant, getComplaints);
router.post("/complaints", protect, requireTenant, createComplaint);
router.post("/complaints/:complaintId/messages", protect, requireTenant, addComplaintMessage);


router.get("/payments", protect, requireTenant, getPayments);


router.get("/lease", protect, requireTenant, getLeases);
router.put("/lease/:leaseId/sign", protect, requireTenant, signLease);


router.put('/change-password', protect, requireTenant, changePassword);
router.put('/profile', protect, requireTenant, updateProfile);
router.delete('/account', protect, requireTenant, deleteAccount);


export default router;
