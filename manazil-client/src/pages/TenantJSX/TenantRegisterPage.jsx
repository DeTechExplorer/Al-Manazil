import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle,
    User, Phone, Calendar, CreditCard, Briefcase, Building,
    MapPin, Users, Check, ChevronRight, RefreshCw
} from 'lucide-react';
import '../../css/TenantCSS/TenantRegistration.css';
import api from '../../api/axiosClient.js';

export default function TenantRegister() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [signupError, setSignupError] = useState('');

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [otpTimer, setOtpTimer] = useState(0);
    const [resendLoading, setResendLoading] = useState(false);
    const otpRefs = useRef([]);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        phone: '',
        agreeTerms: false,
    });

    useEffect(() => {
        let interval;
        if (otpTimer > 0) {
            interval = setInterval(() => {
                setOtpTimer(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [otpTimer]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        setSignupError('');
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
        setSignupError('');
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (/^\d+$/.test(pastedData)) {
            const newOtp = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
            setOtp(newOtp);
            otpRefs.current[Math.min(pastedData.length, 5)]?.focus();
        }
    };

    const validateStep = (step) => {
        const newErrors = {};
        if (step === 1) {
            if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required';
            if (!formData.email.trim()) {
                newErrors.email = 'Email is required';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                newErrors.email = 'Please enter a valid email';
            }
            if (!formData.phone.trim()) {
                newErrors.phone = 'Phone number is required';
            } else if (!/^(\+971|971|05|5)\d{8,9}$/.test(formData.phone.replace(/\s/g, ''))) {
                newErrors.phone = 'Please enter a valid UAE phone number';
            }
            if (!formData.password) {
                newErrors.password = 'Password is required';
            } else if (formData.password.length < 8) {
                newErrors.password = 'Password must be at least 8 characters';
            } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
                newErrors.password = 'Password must include uppercase, lowercase, and number';
            }
            if (!formData.confirmPassword) {
                newErrors.confirmPassword = 'Please confirm your password';
            } else if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
            if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to the Terms of Service';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSendOTP = async () => {
        if (!validateStep(1)) return;
        setIsLoading(true);
        setSignupError('');
        try {
            await api.post('/tenants/register/initiate', {
                email: formData.email,
                password: formData.password,
                full_name: formData.full_name,
                phone: formData.phone
            });
            setOtpTimer(60);
            setCurrentStep(2);
        } catch (error) {
            setSignupError(error.response?.data?.message || 'Failed to send verification code');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyAndRegister = async () => {
        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            setSignupError('Please enter the complete 6-digit code');
            return;
        }
        setIsLoading(true);
        setSignupError('');
        try {
            await api.post('/tenants/register/verify-otp', {
                email: formData.email,
                otp: otpCode
            });
            const response = await api.post('/tenants/register', {
                email: formData.email,
                password: formData.password,
                full_name: formData.full_name,
                phone: formData.phone
            });
            if (response.data.success) {
                navigate('/tenant/login', {
                    state: { message: 'Account created successfully! Please sign in.' }
                });
            }
        } catch (error) {
            setSignupError(error.response?.data?.message || 'Verification failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (otpTimer > 0) return;
        setResendLoading(true);
        setSignupError('');
        try {
            await api.post('/tenants/register/resend-otp', {
                email: formData.email,
                full_name: formData.full_name
            });
            setOtp(['', '', '', '', '', '']);
            setOtpTimer(60);
        } catch (error) {
            setSignupError(error.response?.data?.message || 'Failed to resend code');
        } finally {
            setResendLoading(false);
        }
    };

    const handleBack = () => {
        if (currentStep === 2) setOtp(['', '', '', '', '', '']);
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const getPasswordStrength = () => {
        const password = formData.password;
        if (!password) return { strength: 0, label: '', color: '' };
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^a-zA-Z\d]/.test(password)) strength++;
        if (strength <= 2) return { strength: 33, label: 'Weak', color: 'var(--red)' };
        if (strength <= 4) return { strength: 66, label: 'Medium', color: 'var(--amber)' };
        return { strength: 100, label: 'Strong', color: 'var(--green)' };
    };

    const passwordStrength = getPasswordStrength();

    return (
        <div className="reg-page">
            <div className="reg-card">


                <div className="reg-header">
                    <Link to="/" className="reg-logo">
                        <div className="reg-logo-icon"><span>م</span></div>
                        <div>
                            <div className="reg-logo-name">Manazil</div>
                            <div className="reg-logo-sub">منازل</div>
                        </div>
                    </Link>
                    <div className="reg-header-text">
                        <h1>{currentStep === 1 ? 'Create Account' : 'Verify Email'}</h1>
                        <p>{currentStep === 1 ? 'Join thousands of tenants in the UAE' : `We sent a code to ${formData.email}`}</p>
                    </div>
                </div>


                <div className="reg-progress">
                    <div className="reg-progress-fill" style={{ width: currentStep === 1 ? '50%' : '100%' }} />
                </div>


                <div className="reg-body">
                    {signupError && (
                        <div className="reg-error-banner">
                            <AlertCircle size={16} />
                            <span>{signupError}</span>
                        </div>
                    )}


                    {currentStep === 1 && (
                        <form onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }} className="reg-form">
                            <div className="reg-row">
                                <div className="reg-field">
                                    <label>Full Name</label>
                                    <div className={`reg-input ${errors.full_name ? 'err' : ''}`}>
                                        <User size={16} />
                                        <input
                                            type="text"
                                            name="full_name"
                                            value={formData.full_name}
                                            onChange={handleChange}
                                            placeholder="Your full name"
                                        />
                                    </div>
                                    {errors.full_name && <span className="reg-err-text">{errors.full_name}</span>}
                                </div>

                                <div className="reg-field">
                                    <label>Phone Number</label>
                                    <div className={`reg-input ${errors.phone ? 'err' : ''}`}>
                                        <Phone size={16} />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+971 50 123 4567"
                                        />
                                    </div>
                                    {errors.phone && <span className="reg-err-text">{errors.phone}</span>}
                                </div>
                            </div>

                            <div className="reg-field">
                                <label>Email Address</label>
                                <div className={`reg-input ${errors.email ? 'err' : ''}`}>
                                    <Mail size={16} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                    />
                                </div>
                                {errors.email && <span className="reg-err-text">{errors.email}</span>}
                            </div>

                            <div className="reg-row">
                                <div className="reg-field">
                                    <label>Password</label>
                                    <div className={`reg-input ${errors.password ? 'err' : ''}`}>
                                        <Lock size={16} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Min. 8 characters"
                                        />
                                        <button type="button" className="reg-eye" onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    {formData.password && (
                                        <div className="reg-strength">
                                            <div className="reg-strength-bar">
                                                <div className="reg-strength-fill" style={{ width: `${passwordStrength.strength}%`, background: passwordStrength.color }} />
                                            </div>
                                            <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                                        </div>
                                    )}
                                    {errors.password && <span className="reg-err-text">{errors.password}</span>}
                                </div>

                                <div className="reg-field">
                                    <label>Confirm Password</label>
                                    <div className={`reg-input ${errors.confirmPassword ? 'err' : ''}`}>
                                        <Lock size={16} />
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Repeat password"
                                        />
                                        <button type="button" className="reg-eye" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <span className="reg-err-text">{errors.confirmPassword}</span>}
                                </div>
                            </div>

                            <div className={`reg-field ${errors.agreeTerms ? 'err' : ''}`}>
                                <label className="reg-checkbox">
                                    <input
                                        type="checkbox"
                                        name="agreeTerms"
                                        checked={formData.agreeTerms}
                                        onChange={handleChange}
                                    />
                                    <span>I agree to the <Link to="/terms" target="_blank">Terms of Service</Link> and <Link to="/privacy" target="_blank">Privacy Policy</Link></span>
                                </label>
                                {errors.agreeTerms && <span className="reg-err-text">{errors.agreeTerms}</span>}
                            </div>

                            <button type="submit" className="reg-btn-primary" disabled={isLoading}>
                                {isLoading ? <><span className="reg-spinner" />Sending Code...</> : <>Continue <ArrowRight size={16} /></>}
                            </button>

                            <p className="reg-footer-text">
                                Already have an account? <Link to="/tenant/login">Sign In</Link>
                            </p>
                        </form>
                    )}


                    {currentStep === 2 && (
                        <div className="reg-otp">
                            <div className="reg-otp-icon">
                                <Mail size={32} />
                            </div>
                            <p className="reg-otp-hint">Enter the 6-digit code sent to your registered</p>

                            <div className="reg-otp-inputs">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={el => otpRefs.current[index] = el}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        onPaste={index === 0 ? handleOtpPaste : undefined}
                                        className="reg-otp-box"
                                    />
                                ))}
                            </div>

                            <div className="reg-otp-resend">
                                {otpTimer > 0 ? (
                                    <span>Resend in <strong>{otpTimer}s</strong></span>
                                ) : (
                                    <button type="button" className="reg-resend-btn" onClick={handleResendOTP} disabled={resendLoading}>
                                        <RefreshCw size={14} className={resendLoading ? 'reg-spin' : ''} />
                                        Resend Code
                                    </button>
                                )}
                            </div>

                            <div className="reg-otp-actions">
                                <button type="button" className="reg-btn-secondary" onClick={handleBack}>
                                    <ArrowLeft size={16} /> Back
                                </button>
                                <button type="button" className="reg-btn-primary" onClick={handleVerifyAndRegister} disabled={isLoading}>
                                    {isLoading ? <><span className="reg-spinner" />Creating...</> : <>Verify & Create Account <ChevronRight size={16} /></>}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}