import axios from "axios";
import { TOKEN_KEY, USER_KEY, clearSession, loginPathFor } from "./session.js";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5002/api",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let redirecting = false;

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const sentToken = Boolean(error.config?.headers?.Authorization);
        const authRequest = /\/(login|register)/.test(error.config?.url || "");
        if (error.response?.status === 401 && sentToken && !authRequest && !redirecting) {
            redirecting = true;
            let role = null;
            try {
                role = JSON.parse(localStorage.getItem(USER_KEY) || "null")?.role;
            } catch {
                role = null;
            }
            clearSession();
            const next = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.assign(`${loginPathFor(role)}?expired=1&next=${next}`);
        }
        return Promise.reject(error);
    }
);

export default api;
