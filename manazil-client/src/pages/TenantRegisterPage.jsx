import React, { useState, useEffect, useRef, RefreshCw  } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle,
    User, Phone, Calendar, CreditCard, Briefcase, Building,
    MapPin, Users, Check, ChevronRight
} from 'lucide-react';
import '../css/TenantSignUp.css';

import api from '../api/axiosClient';


export default function TenantSignUp() {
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

    const steps = [
        { id: 1, title: 'Account', description: 'Create your login credentials' },
        { id: 2, title: 'Verify', description: 'Verify your email address' },
        { id: 3, title: 'Complete', description: 'Finish registration' }
    ];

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
            if (!formData.full_name.trim()) {
                newErrors.full_name = 'Full name is required';
            }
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
            if (!formData.agreeTerms) {
                newErrors.agreeTerms = 'You must agree to the Terms of Service';
            }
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
        if (currentStep === 2) {
            setOtp(['', '', '', '', '', '']);
        }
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
        <div className="signup-page">
            <div className="signup-container">
                <div className="signup-branding">
                    <Link to="/" className="signup-logo">
                        <div className="logo-icon">
                            <span>م</span>
                        </div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">منازل</span>
                        </div>
                    </Link>

                    <div className="signup-branding-content">
                        <h1>Create Your Account</h1>
                        <p>Join thousands of tenants finding their perfect home in the UAE.</p>

                        <div className="signup-steps">
                            {steps.map((step) => (
                                <div
                                    key={step.id}
                                    className={`signup-step-item ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}
                                >
                                    <div className="signup-step-number">
                                        {currentStep > step.id ? <Check size={16} /> : step.id}
                                    </div>
                                    <div className="signup-step-info">
                                        <span className="signup-step-title">{step.title}</span>
                                        <span className="signup-step-desc">{step.description}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="signup-branding-footer">
                        <p>Already have an account?</p>
                        <Link to="/tenant/login" className="signup-login-link">
                            Sign In <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>


                <div className="signup-form-section">
                    <div className="signup-form-container">
                        <div className="signup-form-header">
                            <div className="signup-step-indicator">Step {currentStep} of {steps.length}</div>
                            <h2>{steps[currentStep - 1].title} Information</h2>
                            <p>{steps[currentStep - 1].description}</p>
                        </div>

                        {signupError && (
                            <div className="signup-error-banner">
                                <AlertCircle size={18} />
                                <span>{signupError}</span>
                            </div>
                        )}

                        <div className="signup-form">
                            {currentStep === 1 && (
                                <form className="signup-form-step" onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }}>
                                    <div className="signup-form-group">
                                        <label htmlFor="full_name">Full Name *</label>
                                        <div className={`signup-input-wrapper ${errors.full_name ? 'error' : ''}`}>
                                            <User size={18} />
                                            <input
                                                type="text"
                                                id="full_name"
                                                name="full_name"
                                                value={formData.full_name}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                        {errors.full_name && <span className="signup-error-text">{errors.full_name}</span>}
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="email">Email Address *</label>
                                        <div className={`signup-input-wrapper ${errors.email ? 'error' : ''}`}>
                                            <Mail size={18} />
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="Enter your email"
                                            />
                                        </div>
                                        {errors.email && <span className="signup-error-text">{errors.email}</span>}
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="phone">Phone Number *</label>
                                        <div className={`signup-input-wrapper ${errors.phone ? 'error' : ''}`}>
                                            <Phone size={18} />
                                            <input
                                                type="tel"
                                                id="phone"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="+971 50 123 4567"
                                            />
                                        </div>
                                        {errors.phone && <span className="signup-error-text">{errors.phone}</span>}
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="password">Password *</label>
                                        <div className={`signup-input-wrapper ${errors.password ? 'error' : ''}`}>
                                            <Lock size={18} />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                id="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                placeholder="Create a password"
                                            />
                                            <button
                                                type="button"
                                                className="signup-toggle-password"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        {formData.password && (
                                            <div className="signup-password-strength">
                                                <div className="signup-strength-bar">
                                                    <div
                                                        className="signup-strength-fill"
                                                        style={{ width: `${passwordStrength.strength}%`, backgroundColor: passwordStrength.color }}
                                                    ></div>
                                                </div>
                                                <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                                            </div>
                                        )}
                                        {errors.password && <span className="signup-error-text">{errors.password}</span>}
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="confirmPassword">Confirm Password *</label>
                                        <div className={`signup-input-wrapper ${errors.confirmPassword ? 'error' : ''}`}>
                                            <Lock size={18} />
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                placeholder="Confirm your password"
                                            />
                                            <button
                                                type="button"
                                                className="signup-toggle-password"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            >
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                        {errors.confirmPassword && <span className="signup-error-text">{errors.confirmPassword}</span>}
                                    </div>
                                    <div className={`signup-form-group signup-checkbox-group ${errors.agreeTerms ? 'error' : ''}`}>
                                        <label className="signup-checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="agreeTerms"
                                                checked={formData.agreeTerms}
                                                onChange={handleChange}
                                            />
                                            I agree to the <Link to="/terms" target="_blank">Terms of Service</Link> and <Link to="/privacy" target="_blank">Privacy Policy</Link> *
                                        </label>
                                        {errors.agreeTerms && <span className="signup-error-text">{errors.agreeTerms}</span>}
                                    </div>

                                    <button
                                        type="submit"
                                        className="signup-btn-next"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <span className="signup-spinner"></span>
                                                Sending Code...
                                            </>
                                        ) : (
                                            <>
                                                Continue
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}

                            {currentStep === 2 && (
                            <form className="signup-form-step" onSubmit={(e) => { e.preventDefault(); handleVerifyAndRegister(); }}>
                                <div className="otp-verification">
                                    <div className="otp-icon">
                                        <Mail size={48} />
                                    </div>
                                    <h3>Check Your Email</h3>
                                    <p>We've sent a 6-digit verification code to:</p>
                                    <p className="otp-email">{formData.email}</p>

                                    <div className="otp-inputs">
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
                                                className="otp-input"
                                            />
                                        ))}
                                    </div>

                                    <div className="otp-resend">
                                        {otpTimer > 0 ? (
                                            <p>Resend code in <strong>{otpTimer}s</strong></p>
                                        ) : (
                                            <button
                                                type="button"
                                                className="otp-resend-btn"
                                                onClick={handleResendOTP}
                                                disabled={resendLoading}
                                            >
                                                {resendLoading ? (
                                                    <RefreshCw size={16} className="spinning" />
                                                ) : (
                                                    <RefreshCw size={16} />
                                                )}
                                                Resend Code
                                            </button>
                                        )}
                                    </div>
                                </div>

                            <div className="signup-form-navigation">
                                    <button type="button" className="signup-btn-back" onClick={handleBack}>
                                        <ArrowLeft size={18} />
                                        Back
                                    </button>

                                <button
                                    type="button"
                                    className="signup-btn-submit"
                                    onClick={handleVerifyAndRegister}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                            <>
                                                <span className="signup-spinner"></span>
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                Verify & Create Account
                                                <ChevronRight size={18} />
                                            </>
                                        )}
                                    </button>
                            </div>
                            </form>
                                )}
                            </div>

                        <div className="signup-form-footer">
                            <p>
                                Already have an account?{' '}
                                <Link to="/tenant/login" className="signup-login-link">Sign In</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
