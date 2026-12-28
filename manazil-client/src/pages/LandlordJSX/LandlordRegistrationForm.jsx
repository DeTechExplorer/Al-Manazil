import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    User, Mail, Phone, CreditCard, Lock, Eye, EyeOff,
    CheckCircle, XCircle, Home, Loader, ArrowLeft, KeyRound
} from 'lucide-react';
import '../../css/Landlord/LandlordRegistrationForm.css';
import api from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LandlordSignUp() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '+971 ',
        emiratesId: '',
        password: '',
        confirmPassword: ''
    });

    const [touched, setTouched] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [step, setStep] = useState('details');
    const [code, setCode] = useState('');
    const [resendIn, setResendIn] = useState(0);
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (resendIn <= 0) return;
        const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendIn]);

    const validations = {
        fullName: {
            isValid: (value) => value.trim().length >= 3,
            message: 'Full name must be at least 3 characters'
        },
        email: {
            isValid: (value) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value),
            message: 'Please enter a valid email address'
        },
        phone: {
            // UAE phone: +971 followed by 9 digits (50/52/54/55/56/58 for mobile)
            isValid: (value) => /^\+971\s?(5[0245689])\s?\d{3}\s?\d{4}$/.test(value.replace(/\s/g, '')),
            message: 'Enter valid UAE number: +971 5X XXX XXXX'
        },
        emiratesId: {
            // Emirates ID: 784-YYYY-NNNNNNN-C (15 digits total)
            isValid: (value) => /^784-\d{4}-\d{7}-\d$/.test(value),
            message: 'Format: 784-YYYY-NNNNNNN-N'
        },
        password: {
            isValid: (value) => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value),
            message: 'Password must meet all requirements'
        },
        confirmPassword: {
            isValid: (value) => value === formData.password && value.length > 0,
            message: 'Passwords do not match'
        }
    };


    const passwordChecks = {
        length: formData.password.length >= 8,
        uppercase: /[A-Z]/.test(formData.password),
        lowercase: /[a-z]/.test(formData.password),
        number: /[0-9]/.test(formData.password)
    };

    const updateFormData = (field, value) => {
        if (field === 'phone') {
            let cleaned = value.replace(/[^\d+]/g, '');
            if (!cleaned.startsWith('+971')) {
                cleaned = '+971' + cleaned.replace('+971', '');
            }

            if (cleaned.length > 13) {
                cleaned = cleaned.slice(0, 13);
            }

            if (cleaned.length > 4) {
                const parts = ['+971'];
                const rest = cleaned.slice(4);
                if (rest.length > 0) parts.push(rest.slice(0, 2));
                if (rest.length > 2) parts.push(rest.slice(2, 5));
                if (rest.length > 5) parts.push(rest.slice(5, 9));
                value = parts.join(' ');
            } else {
                value = cleaned;
            }
        }


        if (field === 'emiratesId') {
            let cleaned = value.replace(/[^\d]/g, '');
            if (cleaned.length > 15) cleaned = cleaned.slice(0, 15);


            if (cleaned.length > 0) {
                let formatted = cleaned.slice(0, 3);
                if (cleaned.length > 3) formatted += '-' + cleaned.slice(3, 7);
                if (cleaned.length > 7) formatted += '-' + cleaned.slice(7, 14);
                if (cleaned.length > 14) formatted += '-' + cleaned.slice(14, 15);
                value = formatted;
            }
        }

        setFormData(prev => ({ ...prev, [field]: value }));
        setSubmitError('');
    };

    const handleBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    const isFieldValid = (field) => {
        return validations[field].isValid(formData[field]);
    };

    const getFieldStatus = (field) => {
        if (!touched[field] && !formData[field]) return 'idle';
        if (isFieldValid(field)) return 'valid';
        return 'invalid';
    };

    const isFormValid = () => {
        return Object.keys(validations).every(field => isFieldValid(field));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const allTouched = {};
        Object.keys(formData).forEach(key => allTouched[key] = true);
        setTouched(allTouched);

        if (!isFormValid()) {
            setSubmitError('Please fix the errors above');
            return;
        }

        setIsSubmitting(true);
        setSubmitError('');

        try {
            await api.post('/landlords/register/initiate', {
                full_name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
            });
            setCode('');
            setResendIn(60);
            setStep('code');
        } catch (error) {
            setSubmitError(error.response?.data?.message || 'Could not send the verification code. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!/^\d{6}$/.test(code)) {
            setSubmitError('Enter the 6-digit code from your email');
            return;
        }

        setIsSubmitting(true);
        setSubmitError('');

        try {
            await api.post('/landlords/register/verify-otp', { email: formData.email, otp: code });
            const response = await api.post('/landlords/register', {
                full_name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                emirates_id: formData.emiratesId,
            });
            if (response.data.success) {
                login(response.data.token, response.data.user);
                navigate('/landlord/dashboard');
            }
        } catch (error) {
            setSubmitError(error.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        if (resendIn > 0) return;
        setResending(true);
        setSubmitError('');
        try {
            await api.post('/landlords/register/resend-otp', { email: formData.email, full_name: formData.fullName });
            setCode('');
            setResendIn(60);
        } catch (error) {
            setSubmitError(error.response?.data?.message || 'Could not resend the code');
        } finally {
            setResending(false);
        }
    };

    const InputStatus = ({ status }) => {
        if (status === 'valid') return <CheckCircle size={18} className="status-icon valid" />;
        if (status === 'invalid') return <XCircle size={18} className="status-icon invalid" />;
        return null;
    };

    return (
        <div className="lr-page">

            <header className="lr-header">
                <div className="lr-header-content">
                    <Link to="/" className="logo">
                        <div className="logo-icon">
                            <span>م</span>
                        </div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">منازل</span>
                        </div>
                    </Link>
                    <Link to="/" className="lr-back-btn">
                        <Home size={18} />
                        <span>Home</span>
                    </Link>
                </div>
            </header>


            <main className="signup-main">
                <div className="signup-container">

                    <div className="form-header">
                        <h1>{step === 'details' ? 'Create Landlord Account' : 'Verify Your Email'}</h1>
                        <p>
                            {step === 'details'
                                ? 'Join Manazil to list and manage your properties in the UAE'
                                : `We sent a 6-digit code to ${formData.email}`}
                        </p>
                    </div>

                    {step === 'code' && (
                        <form className="lr-form" onSubmit={handleVerify}>
                            <div className="lr-field">
                                <label htmlFor="code">
                                    Verification Code <span className="req">*</span>
                                </label>
                                <div className="lr-input-wrapper">
                                    <KeyRound size={18} className="field-icon" />
                                    <input
                                        id="code"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        value={code}
                                        onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setSubmitError(''); }}
                                        placeholder="123456"
                                    />
                                </div>
                                <span className="field-hint">The code expires in 10 minutes</span>
                            </div>

                            {submitError && (
                                <div className="submit-error">
                                    <XCircle size={18} />
                                    <span>{submitError}</span>
                                </div>
                            )}

                            <button type="submit" className="submit-btn" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <Loader size={20} className="spinner" />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <span>Verify & Create Account</span>
                                )}
                            </button>

                            <div className="lr-code-actions">
                                <button type="button" className="lr-link-btn" onClick={() => { setStep('details'); setSubmitError(''); }}>
                                    <ArrowLeft size={14} /> Change details
                                </button>
                                <button type="button" className="lr-link-btn" onClick={handleResend} disabled={resendIn > 0 || resending}>
                                    {resendIn > 0 ? `Resend code in ${resendIn}s` : resending ? 'Sending...' : 'Resend code'}
                                </button>
                            </div>
                        </form>
                    )}

                    {step === 'details' && (
                    <form className="lr-form" onSubmit={handleSubmit}>

                        <div className={`lr-field ${getFieldStatus('fullName')}`}>
                            <label htmlFor="fullName">
                                Full Name <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <User size={18} className="field-icon" />
                                <input
                                    id="fullName"
                                    type="text"
                                    value={formData.fullName}
                                    onChange={(e) => updateFormData('fullName', e.target.value)}
                                    onBlur={() => handleBlur('fullName')}
                                    placeholder="Enter your full name"
                                />
                                <InputStatus status={getFieldStatus('fullName')} />
                            </div>
                            {touched.fullName && !isFieldValid('fullName') && (
                                <span className="field-error">{validations.fullName.message}</span>
                            )}
                        </div>


                        <div className={`lr-field ${getFieldStatus('email')}`}>
                            <label htmlFor="email">
                                Email Address <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <Mail size={18} className="field-icon" />
                                <input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => updateFormData('email', e.target.value)}
                                    onBlur={() => handleBlur('email')}
                                    placeholder="your.email@example.com"
                                />
                                <InputStatus status={getFieldStatus('email')} />
                            </div>
                            {touched.email && !isFieldValid('email') && (
                                <span className="field-error">{validations.email.message}</span>
                            )}
                        </div>


                        <div className={`lr-field ${getFieldStatus('phone')}`}>
                            <label htmlFor="phone">
                                Phone Number <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <Phone size={18} className="field-icon" />
                                <input
                                    id="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => updateFormData('phone', e.target.value)}
                                    onBlur={() => handleBlur('phone')}
                                    placeholder="+971 5X XXX XXXX"
                                />
                                <InputStatus status={getFieldStatus('phone')} />
                            </div>
                            {touched.phone && !isFieldValid('phone') && (
                                <span className="field-error">{validations.phone.message}</span>
                            )}
                            <span className="field-hint">UAE mobile number format</span>
                        </div>


                        <div className={`lr-field ${getFieldStatus('emiratesId')}`}>
                            <label htmlFor="emiratesId">
                                Emirates ID <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <CreditCard size={18} className="field-icon" />
                                <input
                                    id="emiratesId"
                                    type="text"
                                    value={formData.emiratesId}
                                    onChange={(e) => updateFormData('emiratesId', e.target.value)}
                                    onBlur={() => handleBlur('emiratesId')}
                                    placeholder="784-YYYY-NNNNNNN-N"
                                />
                                <InputStatus status={getFieldStatus('emiratesId')} />
                            </div>
                            {touched.emiratesId && !isFieldValid('emiratesId') && (
                                <span className="field-error">{validations.emiratesId.message}</span>
                            )}
                            <span className="field-hint">15-digit Emirates ID number</span>
                        </div>


                        <div className={`lr-field ${getFieldStatus('password')}`}>
                            <label htmlFor="password">
                                Password <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <Lock size={18} className="field-icon" />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => updateFormData('password', e.target.value)}
                                    onBlur={() => handleBlur('password')}
                                    placeholder="Create a strong password"
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>


                            <div className="password-requirements">
                                <div className={`req-item ${passwordChecks.length ? 'met' : ''}`}>
                                    <CheckCircle size={14} />
                                    <span>At least 8 characters</span>
                                </div>
                                <div className={`req-item ${passwordChecks.uppercase ? 'met' : ''}`}>
                                    <CheckCircle size={14} />
                                    <span>One uppercase letter</span>
                                </div>
                                <div className={`req-item ${passwordChecks.lowercase ? 'met' : ''}`}>
                                    <CheckCircle size={14} />
                                    <span>One lowercase letter</span>
                                </div>
                                <div className={`req-item ${passwordChecks.number ? 'met' : ''}`}>
                                    <CheckCircle size={14} />
                                    <span>One number</span>
                                </div>
                            </div>
                        </div>


                        <div className={`lr-field ${getFieldStatus('confirmPassword')}`}>
                            <label htmlFor="confirmPassword">
                                Confirm Password <span className="req">*</span>
                            </label>
                            <div className="lr-input-wrapper">
                                <Lock size={18} className="field-icon" />
                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={formData.confirmPassword}
                                    onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                                    onBlur={() => handleBlur('confirmPassword')}
                                    placeholder="Re-enter your password"
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {touched.confirmPassword && !isFieldValid('confirmPassword') && (
                                <span className="field-error">{validations.confirmPassword.message}</span>
                            )}
                            {formData.confirmPassword && isFieldValid('confirmPassword') && (
                                <span className="field-success">Passwords match!</span>
                            )}
                        </div>


                        {submitError && (
                            <div className="submit-error">
                                <XCircle size={18} />
                                <span>{submitError}</span>
                            </div>
                        )}


                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader size={20} className="spinner" />
                                    <span>Sending Code...</span>
                                </>
                            ) : (
                                <span>Continue</span>
                            )}
                        </button>


                        <p className="terms-text">
                            By creating an account, you agree to our{' '}
                            <a href="/terms">Terms of Service</a> and{' '}
                            <a href="/privacy">Privacy Policy</a>
                        </p>
                    </form>
                    )}


                    <div className="login-link">
                        Already have an account? <Link to="/landlord/login">Sign In</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}