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
