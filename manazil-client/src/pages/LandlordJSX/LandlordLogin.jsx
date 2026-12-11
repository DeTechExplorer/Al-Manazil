import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import '../../css/TenantCSS/TenantLogin.css';
import api from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { safeNextPath, hadExpiredSession, forgetExpiredSession } from '../../api/session.js';

export default function LandlordLogin() {
    const navigate = useNavigate();
    const { login, isAuthenticated, user } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [loginError, setLoginError] = useState('');
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const [sessionExpired] = useState(() => hadExpiredSession(location.search));
    const [successMessage] = useState(location.state?.message || '');
    const nextPath = safeNextPath(params.get('next'), 'landlord') || '/landlord/dashboard';

    useEffect(() => {
        forgetExpiredSession();
    }, []);

    useEffect(() => {
        if (isAuthenticated && user?.role === 'landlord') {
            navigate(nextPath, { replace: true });
        }
    }, [isAuthenticated, user, navigate, nextPath]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        setLoginError('');
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email';
        if (!formData.password) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setIsLoading(true);
        setLoginError('');
        try {
            const response = await api.post('/landlords/login', {
                email: formData.email,
                password: formData.password
            });
            if (response.data.token) {
                login(response.data.token, {
                    ...response.data.user,
                    full_name: response.data.privateProfile?.full_name || '',
                    phone: response.data.privateProfile?.phone || '',
                    role: 'landlord'
                });
                navigate(nextPath, { replace: true });
            }
        } catch (error) {
            setLoginError(error.response?.data?.message || 'Invalid email or password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <div className="login-branding">
                    <Link to="/" className="login-logo">
                        <div className="logo-icon"><span>م</span></div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">منازل</span>
                        </div>
                    </Link>
                    <div className="login-branding-content">
                        <h1>Landlord Portal</h1>
                        <p>Sign in to manage your properties, view applications, and track payments.</p>
                        <div className="login-features">
                            <div className="login-feature-item">
                                <div className="login-feature-icon">🏠</div>
                                <span>Manage your listings</span>
                            </div>
                            <div className="login-feature-item">
                                <div className="login-feature-icon">📋</div>
                                <span>Review tenant applications</span>
                            </div>
                            <div className="login-feature-item">
                                <div className="login-feature-icon">💳</div>
                                <span>Track rent payments</span>
                            </div>
                        </div>
                    </div>
                    <div className="login-branding-footer">
                        <p>Looking for a property?</p>
                        <Link to="/tenant/login" className="landlord-link">
                            Sign in as Tenant <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                <div className="login-form-section">
                    <div className="login-form-container">
                        <div className="login-form-header">
                            <h2>Landlord Sign In</h2>
                            <p>Enter your credentials to access your portal</p>
                        </div>

                        {successMessage && !loginError && (
                            <div className="login-success-banner">
                                <CheckCircle size={18} />
                                <span>{successMessage}</span>
                            </div>
                        )}

                        {sessionExpired && !successMessage && !loginError && (
                            <div className="login-notice-banner">
                                <AlertCircle size={18} />
                                <span>Your session has expired. Please sign in again.</span>
                            </div>
                        )}

                        {loginError && (
                            <div className="login-error-banner">
                                <AlertCircle size={18} />
                                <span>{loginError}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="login-form">
                            <div className="login-form-group">
                                <label htmlFor="email">Email Address</label>
                                <div className={`login-input-wrapper ${errors.email ? 'error' : ''}`}>
                                    <Mail size={18} />
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                    />
                                </div>
                                {errors.email && <span className="login-error-text">{errors.email}</span>}
                            </div>

                            <div className="login-form-group">
                                <div className="login-label-row">
                                    <label htmlFor="password">Password</label>
                                    <Link to="/forgot-password?role=landlord" className="login-forgot-link">Forgot Password?</Link>
                                </div>
                                <div className={`login-input-wrapper ${errors.password ? 'error' : ''}`}>
                                    <Lock size={18} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                    />
                                    <button type="button" className="login-toggle-password" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && <span className="login-error-text">{errors.password}</span>}
                            </div>

                            <button type="submit" className="login-btn-submit" disabled={isLoading}>
                                {isLoading ? (
                                    <><span className="login-spinner"></span>Signing in...</>
                                ) : (
                                    <>Sign In <ArrowRight size={18} /></>
                                )}
                            </button>
                        </form>

                        <div className="login-form-footer">
                            <p>Don't have an account?{' '}
                                <Link to="/landlord/register" className="login-signup-link">Create Account</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}