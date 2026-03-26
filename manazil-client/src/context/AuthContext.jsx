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

    const value = { token, user, login, logout, updateUser,  isAuthenticated: !!token, isLoading  };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
