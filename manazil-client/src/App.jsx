import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import TenantLoginPage from "./pages/TenantLoginPage.jsx";
import TenantRegisterPage from "./pages/TenantRegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LandlordRegistrationForm from "./pages/LandlordRegistrationForm";
import LandlordDashboard from "./pages/LandLordDashboard";



const App = () => {
    const { user } = useAuth();

    return (
        <>

            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/landlord/register" element={<LandlordRegistrationForm />} />
                <Route path="/landlord/dashboard" element={<LandlordDashboard />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/tenant/login" element={<TenantLoginPage />} />
                <Route path="/tenant/register" element={<TenantRegisterPage />} />
            </Routes>
        </>
    );
};

export default App;
