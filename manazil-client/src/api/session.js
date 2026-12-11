export const TOKEN_KEY = "manazil_token";
export const USER_KEY = "manazil_user";
const EXPIRED_FLAG = "manazil_session_expired";

const tokenExpiry = (token) => {
    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        return JSON.parse(atob(payload)).exp * 1000;
    } catch {
        return 0;
    }
};

export const tokenExpired = (token) => !token || tokenExpiry(token) <= Date.now();

export const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

export const readSession = () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser || tokenExpired(token)) {
        if (token) sessionStorage.setItem(EXPIRED_FLAG, "1");
        if (token || rawUser) clearSession();
        return { token: null, user: null };
    }
    try {
        return { token, user: JSON.parse(rawUser) };
    } catch {
        clearSession();
        return { token: null, user: null };
    }
};

export const loginPathFor = (role) => (role === "landlord" ? "/landlord/login" : "/tenant/login");

export const safeNextPath = (next, area) => {
    if (typeof next !== "string" || !next.startsWith(`/${area}/`) || next.startsWith("//")) return null;
    if (next.startsWith(`/${area}/login`) || next.startsWith(`/${area}/register`)) return null;
    return next;
};

export const loginRedirect = (area = "tenant") => {
    const here = window.location.pathname + window.location.search;
    if (/^\/(tenant|landlord)\/(login|register)/.test(window.location.pathname)) return here;
    return `/${area}/login?next=${encodeURIComponent(here)}`;
};

export const hadExpiredSession = (search) =>
    sessionStorage.getItem(EXPIRED_FLAG) === "1" || new URLSearchParams(search).get("expired") === "1";

export const forgetExpiredSession = () => sessionStorage.removeItem(EXPIRED_FLAG);
