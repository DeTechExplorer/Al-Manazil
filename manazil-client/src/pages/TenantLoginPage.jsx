import { useState } from "react";
import { tenantLogin } from "../api/authApi";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const TenantLoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const res = await tenantLogin({ email, password });
            const { token, user, profile } = res.data;
            login(token, user);
            console.log("Tenant profile:", profile);
            navigate("/");
        } catch (err) {
            console.error("Login error:", err);
            setError("Invalid email or password");
        }
    };

    return (
        <div>
            <h1>Tenant Login</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email:&nbsp;</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>Password:&nbsp;</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                {error && <div>{error}</div>}
                <button type="submit">Login</button>
            </form>
        </div>
    );
};

export default TenantLoginPage;
