import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const savedToken = localStorage.getItem("manazil_token");
        const savedUser = localStorage.getItem("manazil_user");
        if (savedToken) setToken(savedToken);
        if (savedUser) setUser(JSON.parse(savedUser));
        setIsLoading(false);
    }, []);

    useEffect(() => {
        const syncFromOtherTab = (e) => {
            if (e.key !== null && e.key !== "manazil_token" && e.key !== "manazil_user") return;
            setToken(localStorage.getItem("manazil_token"));
            const savedUser = localStorage.getItem("manazil_user");
            setUser(savedUser ? JSON.parse(savedUser) : null);
        };
        window.addEventListener("storage", syncFromOtherTab);
        return () => window.removeEventListener("storage", syncFromOtherTab);
    }, []);

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("manazil_user", JSON.stringify(updatedUser));
    };


    const login = (tokenValue, userValue) => {
        setToken(tokenValue);
        setUser(userValue);
        localStorage.setItem("manazil_token", tokenValue);
        localStorage.setItem("manazil_user", JSON.stringify(userValue));
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("manazil_token");
        localStorage.removeItem("manazil_user");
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
