import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    Search, Heart, Building2, FileText, CreditCard,
    MessageSquare, Settings, User, LogOut, FileSignature,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../css/TenantCSS/TenantSidebar.css';
import api from '../../api/axiosClient.js';

export default function TenantSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, isAuthenticated } = useAuth();
    const [hasActiveLease, setHasActiveLease] = useState(false);
    const [hasPendingLease, setHasPendingLease] = useState(false);

    useEffect(() => {
        const checkLease = async () => {
            if (!isAuthenticated) return;
            try {
                const res = await api.get('/tenants/me');
                setHasActiveLease(res.data.user?.hasActiveLease || false);
                setHasPendingLease(!!res.data.activeLease && res.data.activeLease?.lease_status === 'pending');
            } catch (err) {
                console.error('lease check error:', err);
            }
        };
        checkLease();
    }, [isAuthenticated]);

    const isActive = (path) => location.pathname === path;

    const handleNav = (path) => {
        navigate(path);
        if (onClose) onClose();
    };

    return (
        <>
            {isOpen && (
                <div className="tsb-overlay" onClick={onClose} />
            )}

            <aside className={`tsb-sidebar ${isOpen ? 'tsb-sidebar--open' : ''}`}>
                <div className="tsb-inner">
                    <Link to="/" className="tsb-logo">
                        <div className="tsb-logo-icon"><span>م</span></div>
                        <div className="tsb-logo-text">
                            <span className="tsb-logo-title">Manazil</span>
                            <span className="tsb-logo-sub">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="tsb-nav">
                        <div className="tsb-group">
                            <span className="tsb-group-label">Main Menu</span>
                            <button
                                className={`tsb-item ${isActive('/tenant/browse') ? 'tsb-item--active' : ''}`}
                                onClick={() => handleNav('/tenant/browse')}
                            >
                                <Search size={20} />
                                <span>Featured Listings</span>
                            </button>
                            <button
                                className={`tsb-item ${isActive('/tenant/properties') ? 'tsb-item--active' : ''}`}
                                onClick={() => handleNav('/tenant/properties')}
                            >
                                <Building2 size={20} />
                                <span>Property Listings</span>
                            </button>
                        </div>

                        {isAuthenticated && (
                            <div className="tsb-group">
                                <span className="tsb-group-label">My Rentals</span>

                                <button
                                    className={`tsb-item ${isActive('/tenant/saved') ? 'tsb-item--active' : ''}`}
                                    onClick={() => handleNav('/tenant/saved')}
                                >
                                    <Heart size={20} />
                                    <span>Saved Properties</span>
                                </button>

                                <button
                                    className={`tsb-item ${isActive('/tenant/applications') ? 'tsb-item--active' : ''}`}
                                    onClick={() => handleNav('/tenant/applications')}
                                >
                                    <FileText size={20} />
                                    <span>My Applications</span>
                                </button>

                                {(hasActiveLease || hasPendingLease) && (
                                    <button
                                        className={`tsb-item ${isActive('/tenant/lease') ? 'tsb-item--active' : ''}`}
                                        onClick={() => handleNav('/tenant/lease')}
                                    >
                                        <FileSignature size={20} />
                                        <span>My Lease</span>
                                    </button>
                                )}

                                {hasActiveLease && (
                                    <>
                                        <button
                                            className={`tsb-item ${isActive('/tenant/payments') ? 'tsb-item--active' : ''}`}
                                            onClick={() => handleNav('/tenant/payments')}
                                        >
                                            <CreditCard size={20} />
                                            <span>Payments</span>
                                        </button>

                                        <button
                                            className={`tsb-item ${isActive('/tenant/complaints') ? 'tsb-item--active' : ''}`}
                                            onClick={() => handleNav('/tenant/complaints')}
                                        >
                                            <MessageSquare size={20} />
                                            <span>Complaints</span>
                                        </button>

                                        <button
                                            className={`tsb-item ${isActive('/tenant/messages') ? 'tsb-item--active' : ''}`}
                                            onClick={() => handleNav('/tenant/messages')}
                                        >
                                            <MessageSquare size={20} />
                                            <span>Messages</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        )}

                        {isAuthenticated && (
                            <div className="tsb-group">
                                <span className="tsb-group-label">Account</span>
                                <button
                                    className={`tsb-item ${isActive('/tenant/settings') ? 'tsb-item--active' : ''}`}
                                    onClick={() => handleNav('/tenant/settings')}
                                >
                                    <Settings size={20} />
                                    <span>Settings</span>
                                </button>
                            </div>
                        )}
                    </nav>

                    <div className="tsb-footer">
                        {isAuthenticated ? (
                            <div className="tsb-user">
                                <div className="tsb-user-avatar">
                                    <User size={20} />
                                </div>
                                <div className="tsb-user-info">
                                    <span className="tsb-user-name">{user?.full_name || 'Tenant'}</span>
                                    <span className="tsb-user-role">Tenant</span>
                                </div>
                                <button className="tsb-logout" title="Logout" onClick={logout}>
                                    <LogOut size={18} />
                                </button>
                            </div>
                        ) : (
                            <div className="tsb-auth"></div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
}