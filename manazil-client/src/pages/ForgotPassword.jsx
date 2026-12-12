import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, KeyRound, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import '../css/TenantCSS/TenantLogin.css';
import api from '../api/axiosClient.js';

const passwordProblem = (password) => {
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
        return 'Password must include uppercase, lowercase, and a number';
    }
    return '';
};

export default function ForgotPassword() {
    const navigate = useNavigate();
    const location = useLocation();
    const area = new URLSearchParams(location.search).get('role') === 'landlord' ? 'landlord' : 'tenant';

    const [step, setStep] = useState('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [resendIn, setResendIn] = useState(0);

    useEffect(() => {
        if (resendIn <= 0) return undefined;
        const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendIn]);

    const sendCode = async (e) => {
        e?.preventDefault();
        setError('');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Please enter a valid email');
            return;
        }
        setBusy(true);
        try {
            const { data } = await api.post('/auth/forgot-password', { email });
            setNotice(data.message);
            setStep('reset');
            setResendIn(60);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not send the code. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const resetPassword = async (e) => {
        e.preventDefault();
        setError('');
        if (!/^\d{6}$/.test(code.trim())) {
            setError('Enter the 6-digit code from the email');
            return;
        }
        const problem = passwordProblem(password);
        if (problem) {
            setError(problem);
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match');
            return;
        }
        setBusy(true);
        try {
            const { data } = await api.post('/auth/reset-password', { email, code: code.trim(), new_password: password });
            navigate(`/${data.role === 'landlord' ? 'landlord' : 'tenant'}/login`, {
                replace: true,
                state: { message: 'Your password has been updated. Please sign in.' }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Could not reset your password. Please try again.');
        } finally {
            setBusy(false);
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
                        <h1>Reset Password</h1>
                        <p>We'll email you a code so you can choose a new password.</p>
                    </div>
                </div>

                <div className="login-form-section">
                    <div className="login-form-container">
                        <div className="login-form-header">
                            <h2>{step === 'email' ? 'Forgot your password?' : 'Choose a new password'}</h2>
                            <p>
                                {step === 'email'
                                    ? 'Enter the email you signed up with.'
                                    : `Enter the code sent to ${email} and your new password.`}
                            </p>
                        </div>

                        {notice && step === 'reset' && !error && (
                            <div className="login-success-banner">
                                <CheckCircle size={18} />
                                <span>{notice}</span>
                            </div>
                        )}

                        {error && (
                            <div className="login-error-banner">
                                <AlertCircle size={18} />
                                <span>{error}</span>
                            </div>
                        )}

                        {step === 'email' ? (
                            <form onSubmit={sendCode} className="login-form">
                                <div className="login-form-group">
                                    <label htmlFor="email">Email Address</label>
                                    <div className="login-input-wrapper">
                                        <Mail size={18} />
                                        <input
                                            type="email"
                                            id="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter your email"
                                            autoComplete="email"
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="login-btn-submit" disabled={busy}>
                                    {busy ? 'Sending...' : <>Send Code <ArrowRight size={18} /></>}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={resetPassword} className="login-form">
                                <div className="login-form-group">
                                    <label htmlFor="code">Code</label>
                                    <div className="login-input-wrapper">
                                        <KeyRound size={18} />
                                        <input
                                            id="code"
                                            inputMode="numeric"
                                            maxLength={6}
                                            value={code}
                                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                            placeholder="6-digit code"
                                            autoComplete="one-time-code"
                                        />
                                    </div>
                                </div>
                                <div className="login-form-group">
                                    <label htmlFor="new-password">New Password</label>
                                    <div className="login-input-wrapper">
                                        <Lock size={18} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="new-password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Min. 8 characters"
                                            autoComplete="new-password"
                                        />
                                        <button type="button" className="login-toggle-password" onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="login-form-group">
                                    <label htmlFor="confirm-password">Confirm Password</label>
                                    <div className="login-input-wrapper">
                                        <Lock size={18} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="confirm-password"
                                            value={confirm}
                                            onChange={(e) => setConfirm(e.target.value)}
                                            placeholder="Repeat password"
                                            autoComplete="new-password"
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="login-btn-submit" disabled={busy}>
                                    {busy ? 'Saving...' : <>Reset Password <ArrowRight size={18} /></>}
                                </button>
                                <button
                                    type="button"
                                    className="login-forgot-link login-resend"
                                    onClick={sendCode}
                                    disabled={busy || resendIn > 0}
                                >
                                    {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
                                </button>
                            </form>
                        )}

                        <div className="login-form-footer">
                            <p>
                                Remembered it?{' '}
                                <Link to={`/${area}/login`} className="login-signup-link">Back to sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
