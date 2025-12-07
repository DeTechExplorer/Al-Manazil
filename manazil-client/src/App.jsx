import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import TenantLoginPage from "./pages/TenantLoginPage.jsx";
import TenantRegisterPage from "./pages/TenantRegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

const App = () => {
    const { user } = useAuth();

    return (
        <>

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/tenant/login" element={<TenantLoginPage />} />
                <Route path="/tenant/register" element={<TenantRegisterPage />} />



                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
};

export default App;
