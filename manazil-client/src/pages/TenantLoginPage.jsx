import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import '../css/TenantLogin.css';

export default function TenantLogin() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [loginError, setLoginError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        setLoginError('');
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);
        setLoginError('');

        try {
            const response = await loginTenant(formData);
            if (response.success) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));


                navigate('/tenant/search');
            }
        } catch (error) {
            setLoginError(error.message || 'Invalid email or password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const loginTenant = async (data) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return {
            success: true,
            token: 'demo-token-123',
            user: {
                id: 1,
                email: data.email,
                role: 'tenant',
                full_name: 'Demo User'
            }
        };
    };

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-branding">
                    <Link to="/" className="login-logo">
                        <div className="logo-icon">
                            <span>م</span>
                        </div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">منازل</span>
                        </div>
                    </Link>

                    <div className="login-branding-content">
                        <h1>Welcome Back</h1>
                        <p>Sign in to continue your home search journey and manage your applications.</p>

                        <div className="login-features">
                            <div className="login-feature-item">
                                <div className="login-feature-icon">🏠</div>
                                <span>Browse verified properties</span>
                            </div>
                            <div className="login-feature-item">
                                <div className="login-feature-icon">📋</div>
                                <span>Track your applications</span>
                            </div>
                            <div className="login-feature-item">
                                <div className="login-feature-icon">💳</div>
                                <span>Manage rent payments</span>
                            </div>
                        </div>
                    </div>

                    <div className="login-branding-footer">
                        <p>Looking to list a property?</p>
                        <Link to="/landlord/login" className="landlord-link">
                            Sign in as Landlord <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>


                <div className="login-form-section">
                    <div className="login-form-container">
                        <div className="login-form-header">
                            <h2>Sign In</h2>
                            <p>Enter your credentials to access your account</p>
                        </div>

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
                                    <Link to="/forgot-password" className="login-forgot-link">
                                        Forgot Password?
                                    </Link>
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
                                    <button
                                        type="button"
                                        className="login-toggle-password"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && <span className="login-error-text">{errors.password}</span>}
                            </div>

                            <div className="login-form-group login-checkbox-group">
                                <label className="login-checkbox-label">
                                    <input type="checkbox" name="remember" />
                                    Remember me for 30 days
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="login-btn-submit"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="login-spinner"></span>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="login-form-footer">
                            <p>
                                Don't have an account?{' '}
                                <Link to="/tenant/signup" className="login-signup-link">
                                    Create Account
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}