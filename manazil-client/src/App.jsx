import { Routes, Route, Navigate } from "react-router-dom";
import TenantLogin from "./pages/TenantLoginPage.jsx";
import TenantSignUp from "./pages/TenantRegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LandlordRegistrationForm from "./pages/LandlordRegistrationForm";
import LandlordDashboard from "./pages/LandLordDashboard";
import MyProperties from "./pages/MyProperties.jsx";
import Applicants from "./pages/Applicants";
import Complaints from './pages/Complaints';
import Payments from './pages/Payments';
import TenantBrowsing from "./pages/TenantBrowsing";
import PropertyListings from "./pages/PropertyListing.jsx";
import LandlordViewingRequests from "./pages/LandlordViewingsRequest.jsx";
import SavedProperties from "./pages/SavedProperties.jsx";
import TenantApplications from "./pages/TenantApplicationPage.jsx";
import LandlordLease from "./pages/LandlordLease";
import TenantLease from "./pages/TenantLease";
import TenantComplaints from "./pages/TenantComplaints.jsx";
import TenantSettings from "./pages/TenantSetttings.jsx"
import LandlordLogin from "./pages/LandlordLogin.jsx";
import TenantPayments from "./pages/TenantPayment.jsx";
import LandlordSettings from './pages/LandlordSettings.jsx';
import Messages from './pages/Messages.jsx';



const App = () => {
    const { user } = useAuth();

    return (
        <>

            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/landlord/register" element={<LandlordRegistrationForm />} />
                <Route path="/landlord/dashboard" element={<LandlordDashboard />} />
                <Route path="/landlord/properties" element={<MyProperties />} />
                <Route path="/landlord/applicants" element={<Applicants />} />
                <Route path="/landlord/complaints" element={<Complaints />} />
                <Route path="/landlord/payments" element={<Payments />} />
                <Route path="/tenant/login" element={<TenantLogin />} />
                <Route path="/tenant/register" element={<TenantSignUp />} />
                <Route path="/tenant/browse" element={<TenantBrowsing/>}  />
                <Route path="/tenant/properties" element={<PropertyListings />} />
                <Route path="/landlord/viewings" element={<LandlordViewingRequests />} />
                <Route path="/tenant/saved" element={<SavedProperties />} />
                <Route path="/tenant/applications" element={<TenantApplications />} />
                <Route path="/landlord/leases" element={<LandlordLease />} />
                <Route path="/tenant/lease" element={<TenantLease />} />
                <Route path="/tenant/complaints" element={<TenantComplaints />} />
                <Route path="/tenant/settings" element={<TenantSettings />} />
                <Route path="/landlord/login" element={<LandlordLogin />} />
                <Route path="/tenant/payments" element={<TenantPayments />} />
                <Route path="/landlord/settings" element={<LandlordSettings />} />
                <Route path="/landlord/messages" element={<Messages />} />
                <Route path="/tenant/messages" element={<Messages />} />


            </Routes>
        </>
    );
};

export default App;
