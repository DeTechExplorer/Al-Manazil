import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User, Mail, Phone, Building, Shield, CreditCard,
    Save, X, Edit2, Eye, EyeOff, AlertCircle, CheckCircle, Trash2,
    ArrowLeft, Lock
} from 'lucide-react';
import api from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LandlordSidebar from './LandlordSidebar.jsx';
import '../../css/TenantCSS/TenantSettings.css';

export default function LandlordSettings() {
    const navigate = useNavigate();
    const { user, logout, login, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const [profile, setProfile] = useState({
        full_name: '',
        email: '',
        phone: '',
        company_name: '',
        emirates_id: '',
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

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsPageLoading(true);
        try {
            const response = await api.get('/landlords/me');
            const data = response.data;
            setProfile({
                full_name: data.privateProfile?.full_name || '',
                email: data.user?.email || '',
                phone: data.privateProfile?.phone || '',
                company_name: data.privateProfile?.company_name || '',
                emirates_id: data.privateProfile?.emirates_id || '',
                created_at: data.user?.created_at || ''
            });
        } catch (err) {
            setError('Failed to load profile.');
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
            const response = await api.put('/landlords/profile', {
                full_name: editData.full_name,
                phone: editData.phone,
                company_name: editData.company_name || null,
            });
            if (response.data.success) {
                setProfile(prev => ({ ...prev, ...editData }));
                updateUser({ ...user, full_name: editData.full_name, phone: editData.phone });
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
        if (!passwordData.current_password) errors.current_password = 'Current password is required';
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
        setError('');
        setSuccess('');
        if (!validatePassword()) return;
        setIsChangingPassword(true);
        try {
            const response = await api.put('/landlords/change-password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password
            });
            if (response.data.success) {
                if (response.data.token) login(response.data.token, user);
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


    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-AE', {
            year: 'numeric', month: 'long', day: 'numeric'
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

    const handleDeleteAccount = async () => {
        if (!deletePassword) {
            setDeleteError('Please enter your password to confirm deletion.');
            return;
        }
        setIsDeleting(true);
        setDeleteError('');
        try {
            const response = await api.delete('/landlords/account', {
                data: { password: deletePassword }
            });
            if (response.data.success) {
                logout();
                navigate('/');
            }
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Failed to delete account.');
        } finally {
            setIsDeleting(false);
        }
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
            <LandlordSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <main className="ts-main">
                <header className="ts-header">
                    <div className="ts-header-left">
                        <button className="ts-menu-btn" onClick={() => setSidebarOpen(true)}>
                            <span></span><span></span><span></span>
                        </button>
                        <div>
                            <h1>Account Settings</h1>
                            <p>Manage your profile and security settings</p>
                        </div>
                    </div>
                    <button className="ts-back-btn" onClick={() => navigate('/landlord/dashboard')}>
                        <ArrowLeft size={18} />
                        Back to Dashboard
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
                                        <h2>Landlord Information</h2>
                                        <p>Your account and business details</p>
                                    </div>
                                    {!isEditing ? (
                                        <button className="ts-btn ts-btn-secondary" onClick={handleEdit}>
                                            <Edit2 size={16} /> Edit Profile
                                        </button>
                                    ) : (
                                        <div className="ts-btn-group">
                                            <button className="ts-btn ts-btn-ghost" onClick={handleCancel}>Cancel</button>
                                            <button className="ts-btn ts-btn-primary" onClick={handleSave} disabled={isSaving}>
                                                {isSaving ? <><span className="ts-btn-spinner" />Saving...</> : <><Save size={16} />Save Changes</>}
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
                                                    <input type="text" name="full_name" value={editData.full_name} onChange={handleChange} placeholder="Full name" />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <User size={18} /><span>{profile.full_name || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Email Address</label>
                                            <div className="ts-field-value ts-field-readonly">
                                                <Mail size={18} /><span>{profile.email}</span>
                                                <span className="ts-badge ts-badge-success">Verified</span>
                                            </div>
                                        </div>

                                        <div className="ts-field">
                                            <label>Phone Number</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Phone size={18} />
                                                    <input type="tel" name="phone" value={editData.phone} onChange={handleChange} placeholder="+971 50 123 4567" />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Phone size={18} /><span>{profile.phone || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Company Name</label>
                                            {isEditing ? (
                                                <div className="ts-input-wrapper">
                                                    <Building size={18} />
                                                    <input type="text" name="company_name" value={editData.company_name} onChange={handleChange} placeholder="Optional" />
                                                </div>
                                            ) : (
                                                <div className="ts-field-value">
                                                    <Building size={18} /><span>{profile.company_name || '—'}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ts-field">
                                            <label>Emirates ID</label>
                                            <div className="ts-field-value ts-field-readonly">
                                                <CreditCard size={18} /><span>{profile.emirates_id || '—'}</span>
                                            </div>
                                        </div>

                                        <div className="ts-field">
                                            <label>Member Since</label>
                                            <div className="ts-field-value ts-field-readonly">
                                                <User size={18} /><span>{formatDate(profile.created_at)}</span>
                                            </div>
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
                                                <button type="button" className="ts-toggle-password" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                                                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                            {passwordErrors.current_password && <span className="ts-error-text">{passwordErrors.current_password}</span>}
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
                                                <button type="button" className="ts-toggle-password" onClick={() => setShowNewPassword(!showNewPassword)}>
                                                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                            {passwordData.new_password && (
                                                <div className="ts-password-strength">
                                                    <div className="ts-strength-bar">
                                                        <div className="ts-strength-fill" style={{ width: `${passwordStrength.strength}%`, backgroundColor: passwordStrength.color }} />
                                                    </div>
                                                    <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                                                </div>
                                            )}
                                            {passwordErrors.new_password && <span className="ts-error-text">{passwordErrors.new_password}</span>}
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
                                            {passwordErrors.confirm_password && <span className="ts-error-text">{passwordErrors.confirm_password}</span>}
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
                                                            <p>All your properties, leases, and account data will be permanently removed.</p>
                                                        </div>
                                                    </div>
                                                    <button className="ts-btn ts-btn-danger" onClick={() => { setDeleteError(''); setShowDeleteModal(true); }}>
                                                        <Trash2 size={16} />
                                                        Delete Account
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <button type="submit" className="ts-btn ts-btn-primary" disabled={isChangingPassword}>
                                            {isChangingPassword
                                                ? <><span className="ts-btn-spinner" />Changing Password...</>
                                                : <><Lock size={16} />Change Password</>
                                            }
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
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
                                    {deleteError && <span className="ts-error-text">{deleteError}</span>}
                                </div>
                            </div>
                            <div className="ts-modal-footer">
                                <button className="ts-btn ts-btn-ghost" onClick={() => { setShowDeleteModal(false); setDeletePassword(''); setDeleteError(''); }}>
                                    Cancel
                                </button>
                                <button className="ts-btn ts-btn-danger" onClick={handleDeleteAccount} disabled={isDeleting || !deletePassword}>
                                    {isDeleting
                                        ? <><span className="ts-btn-spinner" />Deleting...</>
                                        : <><Trash2 size={16} />Delete My Account</>
                                    }
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}