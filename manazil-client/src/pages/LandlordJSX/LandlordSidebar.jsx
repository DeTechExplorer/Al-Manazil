import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    Home, Users, MessageSquare, CreditCard, Star,
    BarChart3, User, Settings, LogOut, Calendar, FileSignature
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../css/Landlord/LandLordDashboard.css';

export default function LandlordSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, profile, logout } = useAuth();

    const navItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'viewings', icon: Calendar, label: 'Viewing Requests', path: '/landlord/viewings' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'leases', icon: FileSignature, label: 'Leases', path: '/landlord/leases' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'messages', icon: MessageSquare, label: 'Messages', path: '/landlord/messages' }
    ];

    const isActive = (path) => location.pathname === path;

    const handleNav = (path) => {
        navigate(path);
        if (onClose) onClose();
    };

    return (
        <>
            {isOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
                    onClick={onClose}
                />
            )}
            <aside className={`dashboard-sidebar${isOpen ? ' sidebar--open' : ''}`}>
                <div className="sidebar-inner">
                    <Link to="/" className="sidebar-logo">
                        <div className="logo-icon"><span>م</span></div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">Landlord Portal</span>
                        </div>
                    </Link>

                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => handleNav(item.path)}
                                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="sidebar-user">
                        <div className="user-info">
                            <div className="user-avatar"><User size={18} /></div>
                            <div className="user-details">
                                <span className="user-name">{profile?.full_name || user?.full_name || 'Landlord'}</span>
                                <span className="user-role">Landlord</span>
                            </div>
                        </div>
                        <div className="user-actions">
                            <button className="action-btn" title="Settings" onClick={() => handleNav('/landlord/settings')}>
                                <Settings size={18} />
                            </button>
                            <button className="action-btn" title="Logout" onClick={logout}>
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}