import { createContext, useContext, useEffect, useState } from "react";
import { TOKEN_KEY, USER_KEY, clearSession, readSession } from "../api/session.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [session] = useState(readSession);
    const [token, setToken] = useState(session.token);
    const [user, setUser] = useState(session.user);
    const isLoading = false;

    useEffect(() => {
        const syncFromOtherTab = (e) => {
            if (e.key !== null && e.key !== TOKEN_KEY && e.key !== USER_KEY) return;
            const current = readSession();
            setToken(current.token);
            setUser(current.user);
        };
        window.addEventListener("storage", syncFromOtherTab);
        return () => window.removeEventListener("storage", syncFromOtherTab);
    }, []);

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    };


    const login = (tokenValue, userValue) => {
        setToken(tokenValue);
        setUser(userValue);
        localStorage.setItem(TOKEN_KEY, tokenValue);
        localStorage.setItem(USER_KEY, JSON.stringify(userValue));
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        clearSession();
        window.location.href = '/';
    };

    const value = {
        token, user, login, logout, updateUser, isLoading,
        isAuthenticated: !!token,
        isTenant: !!token && user?.role === "tenant",
        isLandlord: !!token && user?.role === "landlord",
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
