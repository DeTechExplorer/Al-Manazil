import { useState } from "react";
import { tenantRegister } from "../api/authApi";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const TenantRegisterPage = () => {
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const res = await tenantRegister({
                email,
                password,
                full_name: fullName,
                phone,
            });
            const { token, user, profile } = res.data;
            login(token, user);
            console.log("New tenant profile:", profile);
            navigate("/");
        } catch (err) {
            console.error("Register error:", err);
            setError("Failed to register. Email may already be in use.");
        }
    };

    return (
        <div>
            <h1>Tenant Register</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Full name;</label>
                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>Phone</label>
                    <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                {error && <div>{error}</div>}
                <button type="submit">Register</button>
            </form>
        </div>
    );
};

export default TenantRegisterPage;
