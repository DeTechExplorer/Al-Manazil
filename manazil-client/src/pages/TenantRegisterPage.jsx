import React, { useState, useEffect, useRef  } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle,
    User, Phone, Calendar, CreditCard, Briefcase, Building,
    MapPin, Users, Check, ChevronRight
} from 'lucide-react';
import '../css/TenantSignUp.css';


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
        fullName: '',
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



    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, 4));
        }
    };

    const handleBack = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep(4)) return;

        setIsLoading(true);
        setSignupError('');

        try {
            const signupData = {
                email: formData.email,
                password: formData.password,
                role: 'tenant',
                profile: {
                    full_name: formData.fullName,
                    phone: formData.phone,
                    nationality: formData.nationality,
                    date_of_birth: formData.dateOfBirth || null,
                    emirates_id: formData.emiratesId,
                    marital_status: formData.maritalStatus || null,
                    number_of_occupants: parseInt(formData.numberOfOccupants) || 1,
                    employment_status: formData.employmentStatus,
                    company_name: formData.companyName || null,
                    job_title: formData.jobTitle || null,
                    monthly_salary: formData.monthlySalary ? parseFloat(formData.monthlySalary) : null,
                    current_address: formData.currentAddress || null,
                    emergency_contact: formData.emergencyContactName || null,
                    emergency_phone: formData.emergencyContactPhone || null
                }
            };

            const response = await registerTenant(signupData);

            if (response.success) {
                navigate('/tenant/login', {
                    state: { message: 'Account created successfully! Please sign in.' }
                });
            }
        } catch (error) {
            setSignupError(error.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const registerTenant = async (data) => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        console.log('Registration data:', data);
        return { success: true, message: 'Account created successfully' };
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

    const formatEmiratesId = (value) => {
        const digits = value.replace(/\D/g, '');
        let formatted = '';
        if (digits.length > 0) formatted += digits.substring(0, 3);
        if (digits.length > 3) formatted += '-' + digits.substring(3, 7);
        if (digits.length > 7) formatted += '-' + digits.substring(7, 14);
        if (digits.length > 14) formatted += '-' + digits.substring(14, 15);
        return formatted;
    };

    const handleEmiratesIdChange = (e) => {
        const formatted = formatEmiratesId(e.target.value);
        setFormData(prev => ({ ...prev, emiratesId: formatted }));
        if (errors.emiratesId) {
            setErrors(prev => ({ ...prev, emiratesId: '' }));
        }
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

                        <form onSubmit={handleSubmit} className="signup-form">
                            {currentStep === 1 && (
                                <div className="signup-form-step">
                                    <div className="signup-step-section">
                                        <h3 className="signup-section-title">Login Credentials</h3>
                                        <p className="signup-section-desc">This information is private and used for account access only.</p>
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
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="signup-form-step">
                                    <div className="signup-step-section">
                                        <h3 className="signup-section-title">Personal Details</h3>
                                        <p className="signup-section-desc">This information will be visible to landlords when you apply for properties.</p>
                                    </div>

                                    <div className="signup-form-row">
                                        <div className="signup-form-group">
                                            <label htmlFor="fullName">Full Name *</label>
                                            <div className={`signup-input-wrapper ${errors.fullName ? 'error' : ''}`}>
                                                <User size={18} />
                                                <input
                                                    type="text"
                                                    id="fullName"
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleChange}
                                                    placeholder="Enter your full name"
                                                />
                                            </div>
                                            {errors.fullName && <span className="signup-error-text">{errors.fullName}</span>}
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
                                    </div>

                                    <div className="signup-form-row">
                                        <div className="signup-form-group">
                                            <label htmlFor="nationality">Nationality</label>
                                            <div className="signup-input-wrapper signup-select-wrapper">
                                                <select
                                                    id="nationality"
                                                    name="nationality"
                                                    value={formData.nationality}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select nationality</option>
                                                    {nationalities.map(nat => (
                                                        <option key={nat} value={nat}>{nat}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="signup-form-group">
                                            <label htmlFor="dateOfBirth">Date of Birth</label>
                                            <div className="signup-input-wrapper">
                                                <Calendar size={18} />
                                                <input
                                                    type="date"
                                                    id="dateOfBirth"
                                                    name="dateOfBirth"
                                                    value={formData.dateOfBirth}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="emiratesId">Emirates ID *</label>
                                        <div className={`signup-input-wrapper ${errors.emiratesId ? 'error' : ''}`}>
                                            <CreditCard size={18} />
                                            <input
                                                type="text"
                                                id="emiratesId"
                                                name="emiratesId"
                                                value={formData.emiratesId}
                                                onChange={handleEmiratesIdChange}
                                                placeholder="784-XXXX-XXXXXXX-X"
                                                maxLength="18"
                                            />
                                        </div>
                                        {errors.emiratesId && <span className="signup-error-text">{errors.emiratesId}</span>}
                                    </div>

                                    <div className="signup-form-row">
                                        <div className="signup-form-group">
                                            <label htmlFor="maritalStatus">Marital Status</label>
                                            <div className="signup-input-wrapper signup-select-wrapper">
                                                <select
                                                    id="maritalStatus"
                                                    name="maritalStatus"
                                                    value={formData.maritalStatus}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select status</option>
                                                    <option value="Single">Single</option>
                                                    <option value="Married">Married</option>
                                                    <option value="Divorced">Divorced</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="signup-form-group">
                                            <label htmlFor="numberOfOccupants">Number of Occupants</label>
                                            <div className="signup-input-wrapper">
                                                <Users size={18} />
                                                <input
                                                    type="number"
                                                    id="numberOfOccupants"
                                                    name="numberOfOccupants"
                                                    value={formData.numberOfOccupants}
                                                    onChange={handleChange}
                                                    min="1"
                                                    max="20"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="signup-form-step">
                                    <div className="signup-step-section">
                                        <h3 className="signup-section-title">Employment Details</h3>
                                        <p className="signup-section-desc">Your employment information helps landlords assess your application.</p>
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="employmentStatus">Employment Status *</label>
                                        <div className={`signup-input-wrapper signup-select-wrapper ${errors.employmentStatus ? 'error' : ''}`}>
                                            <select
                                                id="employmentStatus"
                                                name="employmentStatus"
                                                value={formData.employmentStatus}
                                                onChange={handleChange}
                                            >
                                                <option value="">Select status</option>
                                                <option value="Employed">Employed</option>
                                                <option value="Self-employed">Self-employed</option>
                                                <option value="Student">Student</option>
                                                <option value="Retired">Retired</option>
                                                <option value="Unemployed">Unemployed</option>
                                            </select>
                                        </div>
                                        {errors.employmentStatus && <span className="signup-error-text">{errors.employmentStatus}</span>}
                                    </div>

                                    {(formData.employmentStatus === 'Employed' || formData.employmentStatus === 'Self-employed') && (
                                        <>
                                            <div className="signup-form-row">
                                                <div className="signup-form-group">
                                                    <label htmlFor="companyName">Company Name *</label>
                                                    <div className={`signup-input-wrapper ${errors.companyName ? 'error' : ''}`}>
                                                        <Building size={18} />
                                                        <input
                                                            type="text"
                                                            id="companyName"
                                                            name="companyName"
                                                            value={formData.companyName}
                                                            onChange={handleChange}
                                                            placeholder="Enter company name"
                                                        />
                                                    </div>
                                                    {errors.companyName && <span className="signup-error-text">{errors.companyName}</span>}
                                                </div>

                                                <div className="signup-form-group">
                                                    <label htmlFor="jobTitle">Job Title *</label>
                                                    <div className={`signup-input-wrapper ${errors.jobTitle ? 'error' : ''}`}>
                                                        <Briefcase size={18} />
                                                        <input
                                                            type="text"
                                                            id="jobTitle"
                                                            name="jobTitle"
                                                            value={formData.jobTitle}
                                                            onChange={handleChange}
                                                            placeholder="Enter job title"
                                                        />
                                                    </div>
                                                    {errors.jobTitle && <span className="signup-error-text">{errors.jobTitle}</span>}
                                                </div>
                                            </div>

                                            <div className="signup-form-group">
                                                <label htmlFor="monthlySalary">Monthly Salary (AED)</label>
                                                <div className="signup-input-wrapper">
                                                    <span className="signup-currency-prefix">AED</span>
                                                    <input
                                                        type="number"
                                                        id="monthlySalary"
                                                        name="monthlySalary"
                                                        value={formData.monthlySalary}
                                                        onChange={handleChange}
                                                        placeholder="Enter monthly salary"
                                                        className="with-prefix"
                                                    />
                                                </div>
                                                <span className="signup-helper-text">Optional - You can add this later</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {currentStep === 4 && (
                                <div className="signup-form-step">
                                    <div className="signup-step-section">
                                        <h3 className="signup-section-title">Additional Information</h3>
                                        <p className="signup-section-desc">Optional details that may be helpful for your applications.</p>
                                    </div>

                                    <div className="signup-form-group">
                                        <label htmlFor="currentAddress">Current Address</label>
                                        <div className="signup-input-wrapper">
                                            <MapPin size={18} />
                                            <textarea
                                                id="currentAddress"
                                                name="currentAddress"
                                                value={formData.currentAddress}
                                                onChange={handleChange}
                                                placeholder="Enter your current address"
                                                rows="2"
                                            />
                                        </div>
                                    </div>

                                    <div className="signup-form-row">
                                        <div className="signup-form-group">
                                            <label htmlFor="emergencyContactName">Emergency Contact Name</label>
                                            <div className="signup-input-wrapper">
                                                <User size={18} />
                                                <input
                                                    type="text"
                                                    id="emergencyContactName"
                                                    name="emergencyContactName"
                                                    value={formData.emergencyContactName}
                                                    onChange={handleChange}
                                                    placeholder="Contact name"
                                                />
                                            </div>
                                        </div>

                                        <div className="signup-form-group">
                                            <label htmlFor="emergencyContactPhone">Emergency Contact Phone</label>
                                            <div className="signup-input-wrapper">
                                                <Phone size={18} />
                                                <input
                                                    type="tel"
                                                    id="emergencyContactPhone"
                                                    name="emergencyContactPhone"
                                                    value={formData.emergencyContactPhone}
                                                    onChange={handleChange}
                                                    placeholder="+971 50 123 4567"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="signup-agreements-section">
                                        <h4>Terms & Agreements</h4>

                                        <div className={`signup-form-group signup-checkbox-group ${errors.agreeTerms ? 'error' : ''}`}>
                                            <label className="signup-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    name="agreeTerms"
                                                    checked={formData.agreeTerms}
                                                    onChange={handleChange}
                                                />
                                                I agree to the <Link to="/terms" target="_blank">Terms of Service</Link> *
                                            </label>
                                            {errors.agreeTerms && <span className="signup-error-text">{errors.agreeTerms}</span>}
                                        </div>

                                        <div className={`signup-form-group signup-checkbox-group ${errors.agreePrivacy ? 'error' : ''}`}>
                                            <label className="signup-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    name="agreePrivacy"
                                                    checked={formData.agreePrivacy}
                                                    onChange={handleChange}
                                                />
                                                I agree to the <Link to="/privacy" target="_blank">Privacy Policy</Link> *
                                            </label>
                                            {errors.agreePrivacy && <span className="signup-error-text">{errors.agreePrivacy}</span>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="signup-form-navigation">
                                {currentStep > 1 && (
                                    <button type="button" className="signup-btn-back" onClick={handleBack}>
                                        <ArrowLeft size={18} />
                                        Back
                                    </button>
                                )}

                                {currentStep < 4 ? (
                                    <button type="button" className="signup-btn-next" onClick={handleNext}>
                                        Next
                                        <ArrowRight size={18} />
                                    </button>
                                ) : (
                                    <button type="submit" className="signup-btn-submit" disabled={isLoading}>
                                        {isLoading ? (
                                            <>
                                                <span className="signup-spinner"></span>
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                Create Account
                                                <ChevronRight size={18} />
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </form>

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