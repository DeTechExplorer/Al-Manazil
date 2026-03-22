import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    User, Mail, Phone, Calendar, Users, Shield, Trash2,
    Save, X, Edit2, Eye, EyeOff, AlertCircle, CheckCircle,
    ChevronRight, LogOut, Settings, ArrowLeft, Globe, Heart,
    Lock, Bell, FileText, CreditCard, MessageSquare, Search,
    Building2, FileSignature, Home
} from 'lucide-react';
import '../css/TenantSettings.css';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function TenantSettings() {
    const navigate = useNavigate();
    const { user, logout, isAuthenticated, isLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [profile, setProfile] = useState({
        full_name: '',
        email: '',
        phone: '',
        nationality: '',
        date_of_birth: '',
        marital_status: '',
        number_of_occupants: 1,
        emergency_contact: '',
        emergency_phone: '',
        profile_complete: false,
        created_at: ''
    });

    const [editData, setEditData] = useState({});

    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState({});
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const nationalities = [
        'UAE', 'Saudi Arabia', 'Egypt', 'India', 'Pakistan', 'Philippines',
        'Bangladesh', 'United Kingdom', 'United States', 'Jordan', 'Lebanon',
        'Syria', 'Iraq', 'Yemen', 'Oman', 'Kuwait', 'Bahrain', 'Qatar', 'Other'
    ];

    const navItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
        { id: 'saved', icon: Heart, label: 'Saved', path: '/tenant/saved', requiresAuth: true },
        { id: 'applications', icon: FileText, label: 'My Applications', path: '/tenant/applications', requiresAuth: true },
        { id: 'properties', icon: Building2, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease', requiresAuth: true, requiresLease: true },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments', requiresAuth: true, requiresLease: true },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/tenant/complaints', requiresAuth: true, requiresLease: true }
    ];

    const hasActiveLease = user?.hasActiveLease || false;

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/tenant/login');
            return;
        }
        fetchProfile();
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        if (isPageLoading) return;
        if (!isAuthenticated) {
            navigate('/tenant/login');
            return;
        }
        fetchProfile();
    }, [isAuthenticated, isPageLoading, navigate]);

    
    const fetchProfile = async () => {
        setIsPageLoading(true);
        setError('');

        try {
            const response = await api.get('/tenants/me');
            const data = response.data;

            setProfile({
                full_name: data.profile?.full_name || '',
                email: data.user?.email || '',
                phone: data.profile?.phone || '',
                nationality: data.profile?.nationality || '',
                date_of_birth: data.profile?.date_of_birth ? data.profile.date_of_birth.split('T')[0] : '',
                marital_status: data.profile?.marital_status || '',
                number_of_occupants: data.profile?.number_of_occupants || 1,
                emergency_contact: data.profile?.emergency_contact || '',
                emergency_phone: data.profile?.emergency_phone || '',
                profile_complete: data.profile?.profile_complete || false,
                created_at: data.user?.created_at || ''
            });
        } catch (err) {
            setError('Failed to load profile. Please try again.');
            console.error('Fetch profile error:', err);
        } finally {
            setIsPageLoading(false);
        }
    };

    const handleEdit = () => {
        setEditData({ ...profile });
        setIsEditing(true);
        setError('');
        setSuccess('');
    };

    const handleCancel = () => {
        setEditData({});
        setIsEditing(false);
        setError('');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.put('/tenants/profile', {
                full_name: editData.full_name,
                phone: editData.phone,
                nationality: editData.nationality || null,
                date_of_birth: editData.date_of_birth || null,
                marital_status: editData.marital_status || null,
                number_of_occupants: parseInt(editData.number_of_occupants) || 1,
                emergency_contact: editData.emergency_contact || null,
                emergency_phone: editData.emergency_phone || null
            });

            if (response.data.success) {
                setProfile(prev => ({ ...prev, ...editData }));
                setIsEditing(false);
                setSuccess('Profile updated successfully!');
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile.');
        } finally {
            setIsSaving(false);
        }
    };

    const validatePassword = () => {
        const errors = {};

        if (!passwordData.current_password) {
            errors.current_password = 'Current password is required';
        }
        if (!passwordData.new_password) {
            errors.new_password = 'New password is required';
        } else if (passwordData.new_password.length < 8) {
            errors.new_password = 'Password must be at least 8 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordData.new_password)) {
            errors.new_password = 'Must include uppercase, lowercase, and number';
        }
        if (!passwordData.confirm_password) {
            errors.confirm_password = 'Please confirm your new password';
        } else if (passwordData.new_password !== passwordData.confirm_password) {
            errors.confirm_password = 'Passwords do not match';
        }

        setPasswordErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!validatePassword()) return;

        setIsChangingPassword(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.put('/tenants/change-password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password
            });

            if (response.data.success) {
                setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
                setSuccess('Password changed successfully!');
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to change password.');
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!deletePassword) {
            setError('Please enter your password to confirm deletion.');
            return;
        }

        setIsDeleting(true);
        setError('');

        try {
            const response = await api.delete('/tenants/account', {
                data: { password: deletePassword }
            });

            if (response.data.success) {
                logout();
                navigate('/', { state: { message: 'Your account has been deleted.' } });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete account.');
        } finally {
            setIsDeleting(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-AE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getPasswordStrength = () => {
        const password = passwordData.new_password;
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

    if (isPageLoading) {
        return (
            <div className="ts-loading">
                <div className="ts-loading-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="ts-layout">
            {sidebarOpen && (
                <div className="ts-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}

            <aside className={`ts-sidebar ${sidebarOpen ? 'ts-sidebar--open' : ''}`}>
                <div className="ts-sidebar-inner">
                    <Link to="/" className="ts-sidebar-logo">
                        <div className="ts-logo-icon">
                            <span>م</span>
                        </div>
                        <div className="ts-logo-text">
                            <span className="ts-logo-title">Manazil</span>
                            <span className="ts-logo-subtitle">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="ts-sidebar-nav">
                        <div className="ts-nav-group">
                            <span className="ts-nav-group-label">Main Menu</span>
                            {navItems.filter(item => !item.requiresAuth).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        navigate(item.path);
                                        setSidebarOpen(false);
                                    }}
                                    className="ts-nav-item"
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        {isAuthenticated && (
                            <div className="ts-nav-group">
                                <span className="ts-nav-group-label">My Rentals</span>
                                {navItems.filter(item => item.requiresAuth && !item.requiresLease).map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            navigate(item.path);
                                            setSidebarOpen(false);
                                        }}
                                        className="ts-nav-item"
                                    >
                                        <item.icon size={20} />
                                        <span>{item.label}</span>
                                    </button>
                                ))}

                                {hasActiveLease && navItems.filter(item => item.requiresLease).map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            navigate(item.path);
                                            setSidebarOpen(false);
                                        }}
                                        className="ts-nav-item"
                                    >
                                        <item.icon size={20} />
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </nav>

                    <div className="ts-sidebar-user">
                        <div className="ts-user-info">
                            <div className="ts-user-avatar">
                                <User size={18} />
                            </div>
                            <div className="ts-user-details">
                                <span className="ts-user-name">{profile.full_name || 'User'}</span>
                                <span className="ts-user-role">Tenant</span>
                            </div>
                        </div>
                        <div className="ts-user-actions">
                            <button className="ts-action-btn active" title="Settings">
                                <Settings size={18} />
                            </button>
                            <button className="ts-action-btn" title="Logout" onClick={logout}>
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="ts-main">
                <header className="ts-header">
                    <div className="ts-header-left">
                        <button className="ts-menu-btn" onClick={() => setSidebarOpen(true)}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                        <div>
                            <h1>Account Settings</h1>
                            <p>Manage your profile and security settings</p>
                        </div>
                    </div>
                    <button className="ts-back-btn" onClick={() => navigate('/tenant/search')}>
                        <ArrowLeft size={18} />
                        Back to Search
                    </button>
                </header>

                <div className="ts-content">
                    {error && (
                        <div className="ts-alert ts-alert-error">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                            <button onClick={() => setError('')}><X size={16} /></button>
                        </div>
                    )}

                    {success && (
                        <div className="ts-alert ts-alert-success">
                            <CheckCircle size={18} />
                            <span>{success}</span>
                            <button onClick={() => setSuccess('')}><X size={16} /></button>
                        </div>
                    )}

                    <div className="ts-tabs">
                        <button
                            className={`ts-tab ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <User size={18} />
                            Profile
                        </button>
                        <button
                            className={`ts-tab ${activeTab === 'security' ? 'active' : ''}`}
                            onClick={() => setActiveTab('security')}
                        >
                            <Shield size={18} />
                            Security
                        </button>
                    </div>


                    {activeTab === 'profile' && (
                        <div className="ts-tab-content">
                            <div className="ts-card">
                                <div className="ts-card-header">
                                    <div>
                                        <h2>Personal Information</h2>
                                        <p>Your basic profile details</p>
                                    </div>
                                    {!isEditing ? (
                                        <button className="ts-btn ts-btn-secondary" onClick={handleEdit}>
                                            <Edit2 size={16} />
                                            Edit Profile
                                        </button>
                                    ) : (
                                        <div className="ts-btn-group">
                                            <button className="ts-btn ts-btn-ghost" onClick={handleCancel}>
                                                Cancel
                                            </button>
                                            <button
                                                className="ts-btn ts-btn-primary"
                                                onClick={handleSave}
                                                disabled={isSaving}
                                            >
                                                {isSaving ? (
                                                    <>
                                                        <span className="ts-btn-spinner"></span>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={16} />
                                                        Save Changes
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="ts-card-body">
                                    <div className="ts-profile-grid">
                                        <div className="ts-field">
                                            <label>Full Name</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <User size={18} />
                                                    <input
                                                        type="text"
                                                        name="full_name"
                                                        value={editData.full_name}
                                                        onChange={handleChange}
                                                        placeholder="Enter your full name"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <User size={18} />
                                                    <span>{profile.full_name || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Email Address</label>
                                            <div className="ts-field-value ts-field-readonly">
                                                <Mail size={18} />
                                                <span>{profile.email}</span>
                                                <span className="ts-badge ts-badge-success">Verified</span>
                                            </div>
                                        </div>

                                        <div className="ts-field">
                                            <label>Phone Number</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Phone size={18} />
                                                    <input
                                                        type="tel"
                                                        name="phone"
                                                        value={editData.phone}
                                                        onChange={handleChange}
                                                        placeholder="+971 50 123 4567"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Phone size={18} />
                                                    <span>{profile.phone || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Nationality</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper ts-select-wrapper">
                                                    <Globe size={18} />
                                                    <select
                                                        name="nationality"
                                                        value={editData.nationality}
                                                        onChange={handleChange}
                                                    >
                                                        <option value="">Select nationality</option>
                                                        {nationalities.map(nat => (
                                                            <option key={nat} value={nat}>{nat}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Globe size={18} />
                                                    <span>{profile.nationality || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Date of Birth</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Calendar size={18} />
                                                    <input
                                                        type="date"
                                                        name="date_of_birth"
                                                        value={editData.date_of_birth}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Calendar size={18} />
                                                    <span>{formatDate(profile.date_of_birth) || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Marital Status</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper ts-select-wrapper">
                                                    <Users size={18} />
                                                    <select
                                                        name="marital_status"
                                                        value={editData.marital_status}
                                                        onChange={handleChange}
                                                    >
                                                        <option value="">Select status</option>
                                                        <option value="Single">Single</option>
                                                        <option value="Married">Married</option>
                                                        <option value="Divorced">Divorced</option>
                                                    </select>
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Users size={18} />
                                                    <span>{profile.marital_status || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Number of Occupants</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Users size={18} />
                                                    <input
                                                        type="number"
                                                        name="number_of_occupants"
                                                        value={editData.number_of_occupants}
                                                        onChange={handleChange}
                                                        min="1"
                                                        max="20"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Users size={18} />
                                                    <span>{profile.number_of_occupants || 1}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Member Since</label>
                                            <div className="ts-field-value ts-field-readonly">
                                                <Calendar size={18} />
                                                <span>{formatDate(profile.created_at)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ts-card">
                                <div className="ts-card-header">
                                    <div>
                                        <h2>Emergency Contact</h2>
                                        <p>Contact person in case of emergency</p>
                                    </div>
                                </div>

                                <div className="ts-card-body">
                                    <div className="ts-profile-grid ts-grid-2">
                                        <div className="ts-field">
                                            <label>Contact Name</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <User size={18} />
                                                    <input
                                                        type="text"
                                                        name="emergency_contact"
                                                        value={editData.emergency_contact}
                                                        onChange={handleChange}
                                                        placeholder="Emergency contact name"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <User size={18} />
                                                    <span>{profile.emergency_contact || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Contact Phone</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Phone size={18} />
                                                    <input
                                                        type="tel"
                                                        name="emergency_phone"
                                                        value={editData.emergency_phone}
                                                        onChange={handleChange}
                                                        placeholder="+971 50 123 4567"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Phone size={18} />
                                                    <span>{profile.emergency_phone || '—'}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}


                    {activeTab === 'security' && (
                        <div className="ts-tab-content">
                            <div className="ts-card">
                                <div className="ts-card-header">
                                    <div>
                                        <h2>Change Password</h2>
                                        <p>Update your account password</p>
                                    </div>
                                </div>

                                <div className="ts-card-body">
                                    <form onSubmit={handleChangePassword} className="ts-password-form">
                                        <div className="ts-field">
                                            <label>Current Password</label>
                                            <div className={`ts-input-wrapper ${passwordErrors.current_password ? 'error' : ''}`}>
                                                <Lock size={18} />
                                                <input
                                                    type={showCurrentPassword ? 'text' : 'password'}
                                                    value={passwordData.current_password}
                                                    onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
                                                    placeholder="Enter current password"
                                                />
                                                <button
                                                    type="button"
                                                    className="ts-toggle-password"
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                >
                                                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                            {passwordErrors.current_password && (
                                                <span className="ts-error-text">{passwordErrors.current_password}</span>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>New Password</label>
                                            <div className={`ts-input-wrapper ${passwordErrors.new_password ? 'error' : ''}`}>
                                                <Lock size={18} />
                                                <input
                                                    type={showNewPassword ? 'text' : 'password'}
                                                    value={passwordData.new_password}
                                                    onChange={(e) => setPasswordData(prev => ({ ...prev, new_password: e.target.value }))}
                                                    placeholder="Enter new password"
                                                />
                                                <button
                                                    type="button"
                                                    className="ts-toggle-password"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                >
                                                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                            {passwordData.new_password && (
                                                <div className="ts-password-strength">
                                                    <div className="ts-strength-bar">
                                                        <div
                                                            className="ts-strength-fill"
                                                            style={{ width: `${passwordStrength.strength}%`, backgroundColor: passwordStrength.color }}
                                                        />
                                                    </div>
                                                    <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                                                </div>
                                            )}
                                            {passwordErrors.new_password && (
                                                <span className="ts-error-text">{passwordErrors.new_password}</span>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Confirm New Password</label>
                                            <div className={`ts-input-wrapper ${passwordErrors.confirm_password ? 'error' : ''}`}>
                                                <Lock size={18} />
                                                <input
                                                    type="password"
                                                    value={passwordData.confirm_password}
                                                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirm_password: e.target.value }))}
                                                    placeholder="Confirm new password"
                                                />
                                            </div>
                                            {passwordErrors.confirm_password && (
                                                <span className="ts-error-text">{passwordErrors.confirm_password}</span>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            className="ts-btn ts-btn-primary"
                                            disabled={isChangingPassword}
                                        >
                                            {isChangingPassword ? (
                                                <>
                                                    <span className="ts-btn-spinner"></span>
                                                    Changing Password...
                                                </>
                                            ) : (
                                                <>
                                                    <Lock size={16} />
                                                    Change Password
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            </div>

                            <div className="ts-card ts-card-danger">
                                <div className="ts-card-header">
                                    <div>
                                        <h2>Delete Account</h2>
                                        <p>Permanently delete your account and all data</p>
                                    </div>
                                </div>

                                <div className="ts-card-body">
                                    <div className="ts-danger-zone">
                                        <div className="ts-danger-info">
                                            <AlertCircle size={24} />
                                            <div>
                                                <h4>This action cannot be undone</h4>
                                                <p>Once you delete your account, all your data including saved properties, applications, and profile information will be permanently removed.</p>
                                            </div>
                                        </div>
                                        <button
                                            className="ts-btn ts-btn-danger"
                                            onClick={() => setShowDeleteModal(true)}
                                        >
                                            <Trash2 size={16} />
                                            Delete Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>


            {showDeleteModal && (
                <div className="ts-modal-overlay" onClick={() => setShowDeleteModal(false)}>
                    <div className="ts-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="ts-modal-header">
                            <div className="ts-modal-icon ts-modal-icon-danger">
                                <Trash2 size={24} />
                            </div>
                            <h3>Delete Account</h3>
                            <p>This action is permanent and cannot be undone.</p>
                        </div>

                        <div className="ts-modal-body">
                            <div className="ts-field">
                                <label>Enter your password to confirm</label>
                                <div className="ts-input-wrapper">
                                    <Lock size={18} />
                                    <input
                                        type="password"
                                        value={deletePassword}
                                        onChange={(e) => setDeletePassword(e.target.value)}
                                        placeholder="Enter your password"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="ts-modal-footer">
                            <button
                                className="ts-btn ts-btn-ghost"
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeletePassword('');
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="ts-btn ts-btn-danger"
                                onClick={handleDeleteAccount}
                                disabled={isDeleting || !deletePassword}
                            >
                                {isDeleting ? (
                                    <>
                                        <span className="ts-btn-spinner"></span>
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Delete My Account
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}