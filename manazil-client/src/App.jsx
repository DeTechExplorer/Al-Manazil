import { Routes, Route, Navigate } from "react-router-dom";
import TenantLogin from "./pages/TenantJSX/TenantLoginPage.jsx";
import TenantSignUp from "./pages/TenantJSX/TenantRegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import LandingPage from "./pages/LandlordJSX/LandingPage.jsx";
import LandlordRegistrationForm from "./pages/LandlordJSX/LandlordRegistrationForm.jsx";
import LandlordDashboard from "./pages/LandlordJSX/LandLordDashboard.jsx";
import MyProperties from "./pages/LandlordJSX/MyProperties.jsx";
import Applicants from "./pages/LandlordJSX/Applicants.jsx";
import Complaints from './pages/LandlordJSX/Complaints.jsx';
import Payments from './pages/LandlordJSX/Payments.jsx';
import TenantBrowsing from "./pages/TenantJSX/TenantBrowsing.jsx";
import PropertyListings from "./pages/TenantJSX/PropertyListing.jsx";
import LandlordViewingRequests from "./pages/LandlordJSX/LandlordViewingsRequest.jsx";
import SavedProperties from "./pages/TenantJSX/SavedProperties.jsx";
import TenantApplications from "./pages/TenantJSX/TenantApplicationPage.jsx";
import LandlordLease from "./pages/LandlordJSX/LandlordLease.jsx";
import TenantLease from "./pages/TenantJSX/TenantLease.jsx";
import TenantComplaints from "./pages/TenantJSX/TenantComplaints.jsx";
import TenantSettings from "./pages/TenantJSX/TenantSetttings.jsx"
import LandlordLogin from "./pages/LandlordJSX/LandlordLogin.jsx";
import TenantPayments from "./pages/TenantJSX/TenantPayment.jsx";
import LandlordSettings from './pages/LandlordJSX/LandlordSettings.jsx';
import Messages from './pages/Messages.jsx';
import RequireRole from './components/RequireRole.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import LeaseDocument from './pages/LeaseDocument.jsx';



const App = () => {
    const { user } = useAuth();

    return (
        <>

            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/landlord/register" element={<LandlordRegistrationForm />} />
                <Route path="/landlord/dashboard" element={<RequireRole role="landlord"><LandlordDashboard /></RequireRole>} />
                <Route path="/landlord/properties" element={<RequireRole role="landlord"><MyProperties /></RequireRole>} />
                <Route path="/landlord/applicants" element={<RequireRole role="landlord"><Applicants /></RequireRole>} />
                <Route path="/landlord/complaints" element={<RequireRole role="landlord"><Complaints /></RequireRole>} />
                <Route path="/landlord/payments" element={<RequireRole role="landlord"><Payments /></RequireRole>} />
                <Route path="/tenant/login" element={<TenantLogin />} />
                <Route path="/tenant/register" element={<TenantSignUp />} />
                <Route path="/tenant/browse" element={<TenantBrowsing />} />
                <Route path="/tenant/properties" element={<PropertyListings />} />
                <Route path="/landlord/viewings" element={<RequireRole role="landlord"><LandlordViewingRequests /></RequireRole>} />
                <Route path="/tenant/saved" element={<RequireRole role="tenant"><SavedProperties /></RequireRole>} />
                <Route path="/tenant/applications" element={<RequireRole role="tenant"><TenantApplications /></RequireRole>} />
                <Route path="/landlord/leases" element={<RequireRole role="landlord"><LandlordLease /></RequireRole>} />
                <Route path="/tenant/lease" element={<RequireRole role="tenant"><TenantLease /></RequireRole>} />
                <Route path="/tenant/complaints" element={<RequireRole role="tenant"><TenantComplaints /></RequireRole>} />
                <Route path="/tenant/settings" element={<RequireRole role="tenant"><TenantSettings /></RequireRole>} />
                <Route path="/landlord/login" element={<LandlordLogin />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/tenant/lease/:leaseId/document" element={<RequireRole role="tenant"><LeaseDocument /></RequireRole>} />
                <Route path="/landlord/leases/:leaseId/document" element={<RequireRole role="landlord"><LeaseDocument /></RequireRole>} />
                <Route path="/tenant/payments" element={<RequireRole role="tenant"><TenantPayments /></RequireRole>} />
                <Route path="/landlord/settings" element={<RequireRole role="landlord"><LandlordSettings /></RequireRole>} />
                <Route path="/landlord/messages" element={<RequireRole role="landlord"><Messages /></RequireRole>} />
                <Route path="/tenant/messages" element={<RequireRole role="tenant"><Messages /></RequireRole>} />
            </Routes>
        </>
    );
};

export default App;
