import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireRole({ role, children }) {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    if (!isAuthenticated || user?.role !== role) {
        const next = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/${role}/login?next=${next}`} replace />;
    }
    return children;
}
