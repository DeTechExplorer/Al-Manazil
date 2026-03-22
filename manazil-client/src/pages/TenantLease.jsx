import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Search, Heart, FileText, CreditCard, MessageSquare,
    Settings, HelpCircle, User, LogOut, Bell, MapPin, Bed, Bath,
    Square, Calendar, Clock, CheckCircle, XCircle, AlertCircle,
    X, Download, Eye, Building2, Wallet, Shield, Phone, Mail,
    CalendarDays, FileSignature, AlertTriangle, ChevronRight
} from 'lucide-react';
import '../css/TenantLease.css';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext';

const TenantLease = () => {
    const navigate = useNavigate();
    const [tlActiveTab, setTlActiveTab] = useState('lease');
    const [tlSelectedLease, setTlSelectedLease] = useState(null);
    const [tlShowSignModal, setTlShowSignModal] = useState(false);
    const [tlAgreedToTerms, setTlAgreedToTerms] = useState(false);
    const [tlSidebarOpen, setTlSidebarOpen] = useState(false);
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [tlPendingLeases, setTlPendingLeases] = useState([]);
    const [tlActiveLeases, setTlActiveLeases] = useState([]);


    const tlNavItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
        { id: 'properties', icon: Home, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'saved', icon: Heart, label: 'Saved Properties', path: '/tenant/saved' },
        { id: 'applications', icon: FileText, label: 'Applications', path: '/tenant/applications' },
        { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments' },
        { id: 'messages', icon: MessageSquare, label: 'Messages', path: '/tenant/messages' },
        { id: 'settings', icon: Settings, label: 'Settings', path: '/tenant/settings' },
        { id: 'help', icon: HelpCircle, label: 'Help Center', path: '/tenant/help' }
    ];


    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate('/tenant/login');
            return;
        }
        const fetchLeases = async () => {
            setIsPageLoading(true);
            try {
                const response = await api.get('/tenants/lease');
                if (response.data.success) {
                    const mapLease = (l) => ({
                        id: l.lease_id,
                        status: l.lease_status,
                        landlord: {
                            id: l.landlord_user_id,
                            name: l.landlord_name,
                            email: l.landlord_email,
                            phone: l.landlord_phone,
                            avatar: '',
                            verified: true
                        },
                        property: {
                            id: l.property_id,
                            title: l.property_title,
                            location: l.property_location,
                            image: l.property_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            type: 'Apartment',
                            bedrooms: l.bedrooms,
                            bathrooms: l.bathrooms,
                            area: l.area_sqft,
                            furnished: l.utilities_included ? 'Furnished' : 'Unfurnished',
                        },
                        startDate: l.start_date,
                        endDate: l.end_date,
                        duration: Math.round((new Date(l.end_date) - new Date(l.start_date)) / (1000 * 60 * 60 * 24 * 30)),
                        annualRent: l.rent_amount * 12,
                        securityDeposit: l.security_deposit || 0,
                        paymentSchedule: l.payments?.length || 1,
                        payments: l.payments?.map(p => ({
                            amount: p.amount,
                            dueDate: p.due_date,
                            status: p.payment_status,
                            paidAt: p.paid_date
                        })) || [],
                        responsibilities: {
                            dewa: 'tenant',
                            chiller: 'tenant',
                            ejari: 'shared'
                        },
                        noticePeriod: 90,
                        landlordSignedAt: l.landlord_signature_date,
                        tenantSignedAt: l.tenant_signature_date,
                        createdAt: l.created_at
                    });
                    setTlPendingLeases(response.data.pending.map(mapLease));
                    setTlActiveLeases(response.data.active.map(mapLease));
                }
            } catch (err) {
                console.error('fetchLeases error:', err);
            } finally {
                setIsPageLoading(false);
            }
        };
        fetchLeases();
    }, [isAuthenticated, authLoading, navigate]);

    const tlFormatPrice = (price) => {
        if (!price) return '0';
        return new Intl.NumberFormat('en-AE').format(price);
    };

    const tlFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const tlFormatDateTime = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const tlDaysUntil = (dateStr) => {
        if (!dateStr) return 0;
        const now = new Date();
        const target = new Date(dateStr);
        const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const tlDaysRemaining = (endDate) => {
        const days = tlDaysUntil(endDate);
        return days > 0 ? days : 0;
    };


    const tlGetNextPayment = (payments) => {
        if (!payments) return null;
        return payments.find(p => p.status === 'upcoming' || p.status === 'pending');
    };


    const tlOpenSignModal = (lease) => {
        setTlSelectedLease(lease);
        setTlAgreedToTerms(false);
        setTlShowSignModal(true);
    };


    const tlCloseSignModal = () => {
        setTlSelectedLease(null);
        setTlAgreedToTerms(false);
        setTlShowSignModal(false);
    };


    const tlHandleSign = async () => {
        if (!tlSelectedLease || !tlAgreedToTerms) return;
        try {
            const response = await api.put(`/tenants/lease/${tlSelectedLease.id}/sign`);
            if (response.data.success) {
                const timestamp = new Date().toISOString();
                const signedLease = {...tlSelectedLease, status: 'active', tenantSignedAt: timestamp};
                setTlPendingLeases(prev => prev.filter(l => l.id !== tlSelectedLease.id));
                setTlActiveLeases(prev => [signedLease, ...prev]);
                tlCloseSignModal();
            }
        } catch (err) {
            console.error('signLease error:', err);
        }
    };

    const tlStats = {
        pending: tlPendingLeases.length,
        active: tlActiveLeases.length
    };

    if (isPageLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
                Loading lease...
            </div>
        );
    }
    return (
        <div className="tl-page">

            {tlSidebarOpen && (
                <div className="tl-sidebar-overlay" onClick={() => setTlSidebarOpen(false)} />
            )}


            <aside className={`tl-sidebar ${tlSidebarOpen ? 'tl-sidebar--open' : ''}`}>
                <div className="tl-sidebar__inner">
                    <Link to="/" className="tl-sidebar__logo">
                        <div className="tl-sidebar__logo-icon"><span>م</span></div>
                        <div className="tl-sidebar__logo-text">
                            <span className="tl-sidebar__logo-title">Manazil</span>
                            <span className="tl-sidebar__logo-subtitle">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="tl-sidebar__nav">
                        <div className="tl-sidebar__nav-group">
                            <span className="tl-sidebar__nav-label">Main Menu</span>
                            {tlNavItems.slice(0, 3).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTlActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`tl-sidebar__link ${tlActiveTab === item.id ? 'tl-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="tl-sidebar__nav-group">
                            <span className="tl-sidebar__nav-label">My Rentals</span>
                            <button
                                onClick={() => {
                                    setTlActiveTab('applications');
                                    navigate('/tenant/applications');
                                }}
                                className={`tl-sidebar__link ${tlActiveTab === 'applications' ? 'tl-sidebar__link--active' : ''}`}
                            >
                                <FileText size={20} />
                                <span>Applications</span>
                            </button>
                            <button
                                onClick={() => {
                                    setTlActiveTab('lease');
                                    navigate('/tenant/lease');
                                }}
                                className={`tl-sidebar__link ${tlActiveTab === 'lease' ? 'tl-sidebar__link--active' : ''}`}
                            >
                                <FileSignature size={20} />
                                <span>My Lease</span>
                                {tlStats.pending > 0 && (
                                    <span className="tl-sidebar__badge tl-sidebar__badge--amber">{tlStats.pending}</span>
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    setTlActiveTab('payments');
                                    navigate('/tenant/payments');
                                }}
                                className={`tl-sidebar__link ${tlActiveTab === 'payments' ? 'tl-sidebar__link--active' : ''}`}
                            >
                                <CreditCard size={20} />
                                <span>Payments</span>
                            </button>
                        </div>

                        <div className="tl-sidebar__nav-group">
                            <span className="tl-sidebar__nav-label">Account</span>
                            {tlNavItems.slice(6).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTlActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`tl-sidebar__link ${tlActiveTab === item.id ? 'tl-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </nav>

                    <div className="tl-sidebar__user">
                        <div className="tl-sidebar__user-avatar"><User size={20} /></div>
                        <div className="tl-sidebar__user-info">
                            <span className="tl-sidebar__user-name">{user?.full_name || 'Tenant'}</span>
                            <span className="tl-sidebar__user-role">Tenant</span>
                        </div>
                        <div className="tl-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>


            <main className="tl-main">

                <header className="tl-header">
                    <div className="tl-header__left">
                        <button className="tl-header__menu" onClick={() => setTlSidebarOpen(true)}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                        <div>
                            <h1 className="tl-header__title">My Lease</h1>
                            <p className="tl-header__subtitle">View and manage your rental agreements</p>
                        </div>
                    </div>
                    <div className="tl-header__right">
                        <button className="tl-header__bell">
                            <Bell size={20} />
                            {tlStats.pending > 0 && (
                                <span className="tl-header__notif">{tlStats.pending}</span>
                            )}
                        </button>
                    </div>
                </header>


                {tlPendingLeases.length > 0 && (
                    <section className="tl-section tl-section--pending">
                        <div className="tl-section__header">
                            <div className="tl-section__title">
                                <AlertCircle size={20} />
                                <h2>Action Required</h2>
                                <span className="tl-section__count">{tlPendingLeases.length}</span>
                            </div>
                            <p className="tl-section__subtitle">Please review and sign the following lease agreement(s)</p>
                        </div>

                        <div className="tl-pending-grid">
                            {tlPendingLeases.map(lease => (
                                <div key={lease.id} className="tl-pending-card">
                                    <div className="tl-pending-card__badge">
                                        <Clock size={14} />
                                        <span>Awaiting Your Signature</span>
                                    </div>

                                    <div className="tl-pending-card__property">
                                        <img src={lease.property.image} alt={lease.property.title} />
                                        <div className="tl-pending-card__property-info">
                                            <h3>{lease.property.title}</h3>
                                            <p><MapPin size={14} /> {lease.property.location}</p>
                                            <div className="tl-pending-card__specs">
                                                <span><Bed size={14} /> {lease.property.bedrooms === 0 ? 'Studio' : `${lease.property.bedrooms} BR`}</span>
                                                <span><Bath size={14} /> {lease.property.bathrooms} Bath</span>
                                                <span><Square size={14} /> {tlFormatPrice(lease.property.area)} sqft</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="tl-pending-card__details">
                                        <div className="tl-pending-card__detail">
                                            <span className="tl-pending-card__detail-label">Annual Rent</span>
                                            <span className="tl-pending-card__detail-value">AED {tlFormatPrice(lease.annualRent)}</span>
                                        </div>
                                        <div className="tl-pending-card__detail">
                                            <span className="tl-pending-card__detail-label">Duration</span>
                                            <span className="tl-pending-card__detail-value">{lease.duration} months</span>
                                        </div>
                                        <div className="tl-pending-card__detail">
                                            <span className="tl-pending-card__detail-label">Start Date</span>
                                            <span className="tl-pending-card__detail-value">{tlFormatDate(lease.startDate)}</span>
                                        </div>
                                        <div className="tl-pending-card__detail">
                                            <span className="tl-pending-card__detail-label">Payments</span>
                                            <span className="tl-pending-card__detail-value">{lease.paymentSchedule} cheques</span>
                                        </div>
                                    </div>

                                    <div className="tl-pending-card__landlord">
                                        <img src={lease.landlord.avatar} alt={lease.landlord.name} />
                                        <div className="tl-pending-card__landlord-info">
                                            <span className="tl-pending-card__landlord-label">Landlord</span>
                                            <span className="tl-pending-card__landlord-name">
                                                {lease.landlord.name}
                                                {lease.landlord.verified && <CheckCircle size={12} />}
                                            </span>
                                            <span className="tl-pending-card__landlord-signed">
                                                <CheckCircle size={12} /> Signed on {tlFormatDate(lease.landlordSignedAt)}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        className="tl-pending-card__btn"
                                        onClick={() => tlOpenSignModal(lease)}
                                    >
                                        <Eye size={18} />
                                        Review & Sign Lease
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}


                {tlActiveLeases.length > 0 && (
                    <section className="tl-section">
                        <div className="tl-section__header">
                            <div className="tl-section__title">
                                <CheckCircle size={20} />
                                <h2>Active Lease</h2>
                            </div>
                        </div>

                        {tlActiveLeases.map(lease => {
                            const nextPayment = tlGetNextPayment(lease.payments);
                            const daysLeft = tlDaysRemaining(lease.endDate);

                            return (
                                <div key={lease.id} className="tl-active-card">
                                    <div className="tl-active-card__header">
                                        <div className="tl-active-card__status">
                                            <CheckCircle size={16} />
                                            <span>Active Lease</span>
                                        </div>
                                        {lease.ejariNumber && (
                                            <div className="tl-active-card__ejari">
                                                <Shield size={14} />
                                                <span>{lease.ejariNumber}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="tl-active-card__content">
                                        <div className="tl-active-card__property">
                                            <img src={lease.property.image} alt={lease.property.title} />
                                            <div className="tl-active-card__property-info">
                                                <h3>{lease.property.title}</h3>
                                                <p><MapPin size={14} /> {lease.property.location}</p>
                                                <div className="tl-active-card__specs">
                                                    <span><Building2 size={14} /> {lease.property.type}</span>
                                                    <span><Bed size={14} /> {lease.property.bedrooms === 0 ? 'Studio' : `${lease.property.bedrooms} BR`}</span>
                                                    <span><Bath size={14} /> {lease.property.bathrooms} Bath</span>
                                                    <span><Square size={14} /> {tlFormatPrice(lease.property.area)} sqft</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="tl-active-card__grid">
                                            <div className="tl-active-card__info-card">
                                                <CalendarDays size={20} />
                                                <div>
                                                    <span className="tl-active-card__info-label">Lease Period</span>
                                                    <span className="tl-active-card__info-value">
                                                        {tlFormatDate(lease.startDate)} - {tlFormatDate(lease.endDate)}
                                                    </span>
                                                    <span className="tl-active-card__info-note">{daysLeft} days remaining</span>
                                                </div>
                                            </div>

                                            <div className="tl-active-card__info-card">
                                                <Wallet size={20} />
                                                <div>
                                                    <span className="tl-active-card__info-label">Annual Rent</span>
                                                    <span className="tl-active-card__info-value">AED {tlFormatPrice(lease.annualRent)}</span>
                                                    <span className="tl-active-card__info-note">{lease.paymentSchedule} payments</span>
                                                </div>
                                            </div>

                                            {nextPayment && (
                                                <div className="tl-active-card__info-card tl-active-card__info-card--highlight">
                                                    <CreditCard size={20} />
                                                    <div>
                                                        <span className="tl-active-card__info-label">Next Payment</span>
                                                        <span className="tl-active-card__info-value">AED {tlFormatPrice(nextPayment.amount)}</span>
                                                        <span className="tl-active-card__info-note">Due {tlFormatDate(nextPayment.dueDate)}</span>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="tl-active-card__info-card">
                                                <User size={20} />
                                                <div>
                                                    <span className="tl-active-card__info-label">Landlord</span>
                                                    <span className="tl-active-card__info-value">{lease.landlord.name}</span>
                                                    <span className="tl-active-card__info-note">{lease.landlord.phone}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="tl-active-card__actions">
                                            <button className="tl-active-card__btn tl-active-card__btn--primary">
                                                <Download size={18} /> Download Lease
                                            </button>
                                            <button className="tl-active-card__btn tl-active-card__btn--secondary">
                                                <MessageSquare size={18} /> Contact Landlord
                                            </button>
                                            <button
                                                className="tl-active-card__btn tl-active-card__btn--secondary"
                                                onClick={() => navigate('/tenant/complaints')}
                                            >
                                                <AlertTriangle size={18} /> Report Issue
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                )}


                {tlPendingLeases.length === 0 && tlActiveLeases.length === 0 && (
                    <div className="tl-empty">
                        <FileSignature size={64} />
                        <h3>No Active Leases</h3>
                        <p>You don't have any active or pending lease agreements.</p>
                        <button
                            className="tl-empty__btn"
                            onClick={() => navigate('/tenant/properties')}
                        >
                            <Search size={18} />
                            Browse Properties
                        </button>
                    </div>
                )}
            </main>


            {tlShowSignModal && tlSelectedLease && (
                <div className="tl-modal-overlay" onClick={tlCloseSignModal}>
                    <div className="tl-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="tl-modal__header">
                            <h2>Review & Sign Lease Agreement</h2>
                            <button className="tl-modal__close" onClick={tlCloseSignModal}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="tl-modal__body">

                            <div className="tl-modal__property">
                                <img src={tlSelectedLease.property.image} alt={tlSelectedLease.property.title} />
                                <div className="tl-modal__property-info">
                                    <h3>{tlSelectedLease.property.title}</h3>
                                    <p><MapPin size={14} /> {tlSelectedLease.property.location}</p>
                                    <div className="tl-modal__property-specs">
                                        <span><Building2 size={14} /> {tlSelectedLease.property.type}</span>
                                        <span><Bed size={14} /> {tlSelectedLease.property.bedrooms === 0 ? 'Studio' : `${tlSelectedLease.property.bedrooms} BR`}</span>
                                        <span><Bath size={14} /> {tlSelectedLease.property.bathrooms} Bath</span>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><User size={16} /> Landlord</h4>
                                <div className="tl-modal__landlord">
                                    <img src={tlSelectedLease.landlord.avatar} alt={tlSelectedLease.landlord.name} />
                                    <div className="tl-modal__landlord-info">
                                        <span className="tl-modal__landlord-name">
                                            {tlSelectedLease.landlord.name}
                                            {tlSelectedLease.landlord.verified && <CheckCircle size={12} />}
                                        </span>
                                        <div className="tl-modal__landlord-contacts">
                                            <a href={`mailto:${tlSelectedLease.landlord.email}`}>
                                                <Mail size={12} /> {tlSelectedLease.landlord.email}
                                            </a>
                                            <a href={`tel:${tlSelectedLease.landlord.phone}`}>
                                                <Phone size={12} /> {tlSelectedLease.landlord.phone}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><CalendarDays size={16} /> Lease Terms</h4>
                                <div className="tl-modal__terms-grid">
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Start Date</span>
                                        <span className="tl-modal__term-value">{tlFormatDate(tlSelectedLease.startDate)}</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">End Date</span>
                                        <span className="tl-modal__term-value">{tlFormatDate(tlSelectedLease.endDate)}</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Duration</span>
                                        <span className="tl-modal__term-value">{tlSelectedLease.duration} months</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Notice Period</span>
                                        <span className="tl-modal__term-value">{tlSelectedLease.noticePeriod} days</span>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><Wallet size={16} /> Financial Terms</h4>
                                <div className="tl-modal__terms-grid">
                                    <div className="tl-modal__term tl-modal__term--highlight">
                                        <span className="tl-modal__term-label">Annual Rent</span>
                                        <span className="tl-modal__term-value">AED {tlFormatPrice(tlSelectedLease.annualRent)}</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Security Deposit</span>
                                        <span className="tl-modal__term-value">AED {tlFormatPrice(tlSelectedLease.securityDeposit)}</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Payment Schedule</span>
                                        <span className="tl-modal__term-value">{tlSelectedLease.paymentSchedule} Cheques</span>
                                    </div>
                                    <div className="tl-modal__term">
                                        <span className="tl-modal__term-label">Per Payment</span>
                                        <span className="tl-modal__term-value">AED {tlFormatPrice(tlSelectedLease.annualRent / tlSelectedLease.paymentSchedule)}</span>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><CreditCard size={16} /> Payment Schedule</h4>
                                <div className="tl-modal__payments">
                                    {tlSelectedLease.payments.map((payment, index) => (
                                        <div key={index} className="tl-modal__payment">
                                            <div className="tl-modal__payment-info">
                                                <span className="tl-modal__payment-number">Payment {index + 1}</span>
                                                <span className="tl-modal__payment-due">Due: {tlFormatDate(payment.dueDate)}</span>
                                            </div>
                                            <div className="tl-modal__payment-amount">
                                                AED {tlFormatPrice(payment.amount)}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="tl-modal__total-due">
                                    <span>Total Due at Signing (First Payment + Deposit)</span>
                                    <strong>AED {tlFormatPrice(
                                        (tlSelectedLease.annualRent / tlSelectedLease.paymentSchedule) +
                                        tlSelectedLease.securityDeposit
                                    )}</strong>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><Shield size={16} /> Responsibilities</h4>
                                <div className="tl-modal__responsibilities">
                                    <div className="tl-modal__responsibility">
                                        <span>DEWA (Electricity & Water)</span>
                                        <span className={tlSelectedLease.responsibilities.dewa === 'tenant' ? 'tl-modal__responsibility--you' : ''}>
                                            {tlSelectedLease.responsibilities.dewa === 'tenant' ? 'You' : 'Landlord'}
                                        </span>
                                    </div>
                                    <div className="tl-modal__responsibility">
                                        <span>Chiller / AC</span>
                                        <span className={tlSelectedLease.responsibilities.chiller === 'tenant' ? 'tl-modal__responsibility--you' : ''}>
                                            {tlSelectedLease.responsibilities.chiller === 'tenant' ? 'You' : 'Landlord'}
                                        </span>
                                    </div>
                                    <div className="tl-modal__responsibility">
                                        <span>Ejari Registration Fee</span>
                                        <span className={tlSelectedLease.responsibilities.ejari === 'tenant' ? 'tl-modal__responsibility--you' : ''}>
                                            {tlSelectedLease.responsibilities.ejari === 'tenant' ? 'You' :
                                                tlSelectedLease.responsibilities.ejari === 'shared' ? 'Shared' : 'Landlord'}
                                        </span>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__section">
                                <h4><FileSignature size={16} /> Signatures</h4>
                                <div className="tl-modal__signatures">
                                    <div className="tl-modal__signature tl-modal__signature--signed">
                                        <CheckCircle size={20} />
                                        <div>
                                            <span className="tl-modal__signature-role">Landlord</span>
                                            <span className="tl-modal__signature-name">{tlSelectedLease.landlord.name}</span>
                                            <span className="tl-modal__signature-date">Signed on {tlFormatDateTime(tlSelectedLease.landlordSignedAt)}</span>
                                        </div>
                                    </div>
                                    <div className="tl-modal__signature tl-modal__signature--pending">
                                        <Clock size={20} />
                                        <div>
                                            <span className="tl-modal__signature-role">Tenant (You)</span>
                                            <span className="tl-modal__signature-name">{user?.full_name || 'Tenant'}</span>
                                            <span className="tl-modal__signature-pending">Awaiting your signature</span>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className="tl-modal__agreement">
                                <label className="tl-modal__checkbox">
                                    <input
                                        type="checkbox"
                                        checked={tlAgreedToTerms}
                                        onChange={(e) => setTlAgreedToTerms(e.target.checked)}
                                    />
                                    <span className="tl-modal__checkmark"></span>
                                    <span className="tl-modal__checkbox-text">
                                        I have read and agree to all terms and conditions of this lease agreement.
                                        I understand that by signing, I am entering into a legally binding contract.
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="tl-modal__footer">
                            <button
                                className="tl-modal__btn tl-modal__btn--cancel"
                                onClick={tlCloseSignModal}
                            >
                                Cancel
                            </button>
                            <button
                                className={`tl-modal__btn tl-modal__btn--sign ${!tlAgreedToTerms ? 'tl-modal__btn--disabled' : ''}`}
                                onClick={tlHandleSign}
                                disabled={!tlAgreedToTerms}
                            >
                                <FileSignature size={18} />
                                Sign Lease Agreement
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantLease;