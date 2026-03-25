import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search, Heart, FileText, CreditCard, MessageSquare,
    Settings, LogOut, User, Bell, MapPin, Calendar, Clock,
    CheckCircle, AlertCircle, Building2, FileSignature, AlertTriangle,
    Wallet, CircleDollarSign, Receipt, Phone, Mail,
    ChevronRight
} from 'lucide-react';
import '../css/TenantPayment.css';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosClient.js';

const TenantPayments = () => {
    const navigate = useNavigate();
    const [tpActiveTab, setTpActiveTab] = useState('payments');
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [tpSidebarOpen, setTpSidebarOpen] = useState(false);
    const [tpLeaseData, setTpLeaseData] = useState(null);
    const [tpPayments, setTpPayments] = useState([]);
    const [isPageLoading, setIsPageLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate('/tenant/login');
        }
    }, [isAuthenticated, authLoading, navigate]);

    useEffect(() => {
        if (authLoading || !isAuthenticated) return;
        const fetchPayments = async () => {
            setIsPageLoading(true);
            try {
                const response = await api.get('/tenants/payments');
                if (response.data.success && response.data.payments.length > 0) {
                    const payments = response.data.payments;
                    const first = payments[0];
                    setTpLeaseData({
                        id: first.lease_id,
                        property: {
                            title: first.property_title,
                            location: first.property_location,
                            image: first.property_image || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
                        },
                        landlord: {
                            name: first.landlord_name || 'Landlord',
                            phone: '',
                            email: ''
                        },
                        startDate: first.start_date,
                        endDate: first.end_date,
                        annualRent: parseFloat(first.rent_amount) * 12,
                        securityDeposit: 0,
                        paymentSchedule: payments.length
                    });
                    setTpPayments(payments.map((p, index) => ({
                        id: p.payment_id,
                        number: index + 1,
                        amount: parseFloat(p.amount),
                        dueDate: p.due_date,
                        status: p.payment_status,
                        paidDate: p.paid_date,
                        method: p.payment_notes || null,
                        reference: ''
                    })));
                }
            } catch (err) {
                console.error('fetchPayments error:', err);
            } finally {
                setIsPageLoading(false);
            }
        };
        fetchPayments();
    }, [isAuthenticated, authLoading]);

    const tpNavItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/browse' },
        { id: 'properties', icon: Building2, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'saved', icon: Heart, label: 'Saved', path: '/tenant/saved' },
        { id: 'applications', icon: FileText, label: 'Applications', path: '/tenant/applications' },
        { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments' },
        { id: 'complaints', icon: AlertTriangle, label: 'Report Issue', path: '/tenant/complaints' }
    ];

    const tpFormatPrice = (price) => {
        if (!price && price !== 0) return '0';
        return new Intl.NumberFormat('en-AE').format(price);
    };

    const tpFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric', month: 'short', year: 'numeric'
        });
    };

    const tpFormatDateShort = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric', month: 'short'
        });
    };

    const tpGetPaymentMethod = (method) => {
        const methods = {
            'bank_transfer': 'Bank Transfer',
            'cheque': 'Cheque',
            'card': 'Card Payment',
            'cash': 'Cash'
        };
        return methods[method] || method;
    };

    const tpDaysUntil = (dateStr) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(dateStr);
        target.setHours(0, 0, 0, 0);
        return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    };

    const tpGetPaymentStatus = (payment) => {
        if (payment.status === 'paid') {
            return { type: 'paid', label: 'Paid', class: 'tp-status--paid' };
        }
        const days = tpDaysUntil(payment.dueDate);
        if (days < 0) {
            return { type: 'overdue', label: `${Math.abs(days)} days overdue`, class: 'tp-status--overdue' };
        }
        const label = days === 0 ? 'Due Today' : `Due in ${days} days`;
        return { type: 'upcoming', label, class: 'tp-status--upcoming' };
    };

    if (isPageLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
                Loading payments...
            </div>
        );
    }

    if (!authLoading && isAuthenticated && !user?.hasActiveLease) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem' }}>
                <CreditCard size={48} style={{ color: '#9ca3af' }} />
                <h3 style={{ color: '#111827' }}>No Active Lease</h3>
                <p style={{ color: '#6b7280' }}>You need an active lease to view payments.</p>
                <button onClick={() => navigate('/tenant/lease')} style={{ padding: '0.75rem 1.5rem', background: 'var(--gradient)', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: 'pointer', fontWeight: 600 }}>
                    View Lease
                </button>
            </div>
        );
    }

    if (!tpLeaseData) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem' }}>
                <CreditCard size={48} style={{ color: '#9ca3af' }} />
                <h3 style={{ color: '#111827' }}>No Payments Found</h3>
                <p style={{ color: '#6b7280' }}>No payment records found for your lease.</p>
            </div>
        );
    }

    const tpPaidPayments = tpPayments.filter(p => p.status === 'paid');
    const tpTotalPaid = tpPaidPayments.reduce((sum, p) => sum + p.amount, 0);
    const tpTotalRemaining = tpLeaseData.annualRent - tpTotalPaid;
    const tpNextPayment = tpPayments.find(p => p.status !== 'paid');
    const tpProgressPercent = tpPayments.length > 0 ? (tpPaidPayments.length / tpPayments.length) * 100 : 0;

    return (
        <div className="tp-page">
            {tpSidebarOpen && (
                <div className="tp-sidebar-overlay" onClick={() => setTpSidebarOpen(false)} />
            )}

            <aside className={`tp-sidebar ${tpSidebarOpen ? 'tp-sidebar--open' : ''}`}>
                <div className="tp-sidebar__inner">
                    <Link to="/" className="tp-sidebar__logo">
                        <div className="tp-sidebar__logo-icon"><span>م</span></div>
                        <div className="tp-sidebar__logo-text">
                            <span className="tp-sidebar__logo-title">Manazil</span>
                            <span className="tp-sidebar__logo-subtitle">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="tp-sidebar__nav">
                        <div className="tp-sidebar__nav-group">
                            <span className="tp-sidebar__nav-label">Main Menu</span>
                            {tpNavItems.slice(0, 4).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => { setTpActiveTab(item.id); navigate(item.path); }}
                                    className={`tp-sidebar__link ${tpActiveTab === item.id ? 'tp-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="tp-sidebar__nav-group">
                            <span className="tp-sidebar__nav-label">My Rentals</span>
                            <button
                                onClick={() => { setTpActiveTab('lease'); navigate('/tenant/lease'); }}
                                className={`tp-sidebar__link ${tpActiveTab === 'lease' ? 'tp-sidebar__link--active' : ''}`}
                            >
                                <FileSignature size={20} />
                                <span>My Lease</span>
                            </button>
                            <button
                                onClick={() => { setTpActiveTab('payments'); navigate('/tenant/payments'); }}
                                className={`tp-sidebar__link ${tpActiveTab === 'payments' ? 'tp-sidebar__link--active' : ''}`}
                            >
                                <CreditCard size={20} />
                                <span>Payments</span>
                            </button>
                            <button
                                onClick={() => { setTpActiveTab('complaints'); navigate('/tenant/complaints'); }}
                                className={`tp-sidebar__link ${tpActiveTab === 'complaints' ? 'tp-sidebar__link--active' : ''}`}
                            >
                                <AlertTriangle size={20} />
                                <span>Report Issue</span>
                            </button>
                        </div>
                    </nav>

                    <div className="tp-sidebar__user">
                        <div className="tp-sidebar__user-avatar"><User size={20} /></div>
                        <div className="tp-sidebar__user-info">
                            <span className="tp-sidebar__user-name">{user?.full_name || 'Tenant'}</span>
                            <span className="tp-sidebar__user-role">Tenant</span>
                        </div>
                        <div className="tp-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="tp-main">
                <header className="tp-header">
                    <div className="tp-header__left">
                        <button className="tp-header__menu" onClick={() => setTpSidebarOpen(true)}>
                            <span></span><span></span><span></span>
                        </button>
                        <div>
                            <h1 className="tp-header__title">My Payments</h1>
                            <p className="tp-header__subtitle">Track your rent payment schedule</p>
                        </div>
                    </div>
                    <div className="tp-header__right">
                        <button className="tp-header__bell"><Bell size={20} /></button>
                    </div>
                </header>

                <div className="tp-content">
                    <div className="tp-lease-card">
                        <div className="tp-lease-card__image">
                            <img src={tpLeaseData.property.image} alt={tpLeaseData.property.title} />
                        </div>
                        <div className="tp-lease-card__info">
                            <h2 className="tp-lease-card__title">{tpLeaseData.property.title}</h2>
                            <p className="tp-lease-card__location">
                                <MapPin size={14} /> {tpLeaseData.property.location}
                            </p>
                            <div className="tp-lease-card__dates">
                                <Calendar size={14} />
                                <span>{tpFormatDate(tpLeaseData.startDate)} → {tpFormatDate(tpLeaseData.endDate)}</span>
                            </div>
                        </div>
                        <button className="tp-lease-card__link" onClick={() => navigate('/tenant/lease')}>
                            View Lease <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="tp-stats">
                        <div className="tp-stat-card">
                            <div className="tp-stat-card__icon tp-stat-card__icon--total"><Wallet size={20} /></div>
                            <div className="tp-stat-card__content">
                                <span className="tp-stat-card__label">Annual Rent</span>
                                <span className="tp-stat-card__value">AED {tpFormatPrice(tpLeaseData.annualRent)}</span>
                                <span className="tp-stat-card__note">{tpLeaseData.paymentSchedule} payments</span>
                            </div>
                        </div>
                        <div className="tp-stat-card">
                            <div className="tp-stat-card__icon tp-stat-card__icon--paid"><CheckCircle size={20} /></div>
                            <div className="tp-stat-card__content">
                                <span className="tp-stat-card__label">Total Paid</span>
                                <span className="tp-stat-card__value tp-stat-card__value--green">AED {tpFormatPrice(tpTotalPaid)}</span>
                                <span className="tp-stat-card__note">{tpPaidPayments.length} of {tpPayments.length} payments</span>
                            </div>
                        </div>
                        <div className="tp-stat-card">
                            <div className="tp-stat-card__icon tp-stat-card__icon--remaining"><CircleDollarSign size={20} /></div>
                            <div className="tp-stat-card__content">
                                <span className="tp-stat-card__label">Remaining</span>
                                <span className="tp-stat-card__value">AED {tpFormatPrice(tpTotalRemaining)}</span>
                                <span className="tp-stat-card__note">{tpPayments.length - tpPaidPayments.length} payments left</span>
                            </div>
                        </div>
                    </div>

                    <div className="tp-progress">
                        <div className="tp-progress__header">
                            <span className="tp-progress__title">Payment Progress</span>
                            <span className="tp-progress__percent">{Math.round(tpProgressPercent)}% Complete</span>
                        </div>
                        <div className="tp-progress__bar">
                            <div className="tp-progress__fill" style={{ width: `${tpProgressPercent}%` }} />
                        </div>
                        <div className="tp-progress__labels">
                            <span>{tpPaidPayments.length} paid</span>
                            <span>{tpPayments.length - tpPaidPayments.length} remaining</span>
                        </div>
                    </div>

                    {tpNextPayment && (
                        <div className={`tp-next-payment ${tpGetPaymentStatus(tpNextPayment).type === 'overdue' ? 'tp-next-payment--overdue' : ''}`}>
                            <div className="tp-next-payment__icon">
                                {tpGetPaymentStatus(tpNextPayment).type === 'overdue'
                                    ? <AlertCircle size={24} />
                                    : <Clock size={24} />}
                            </div>
                            <div className="tp-next-payment__content">
                                <span className="tp-next-payment__label">
                                    {tpGetPaymentStatus(tpNextPayment).type === 'overdue' ? 'Overdue Payment' : 'Next Payment Due'}
                                </span>
                                <span className="tp-next-payment__amount">AED {tpFormatPrice(tpNextPayment.amount)}</span>
                                <span className="tp-next-payment__date">
                                    {tpFormatDate(tpNextPayment.dueDate)} • {tpGetPaymentStatus(tpNextPayment).label}
                                </span>
                            </div>
                            <div className="tp-next-payment__contact">
                                <span className="tp-next-payment__contact-label">Contact landlord for payment:</span>
                                <div className="tp-next-payment__contact-info">
                                    {tpLeaseData.landlord.phone && (
                                        <a href={`tel:${tpLeaseData.landlord.phone}`}>
                                            <Phone size={14} /> {tpLeaseData.landlord.phone}
                                        </a>
                                    )}
                                    {tpLeaseData.landlord.email && (
                                        <a href={`mailto:${tpLeaseData.landlord.email}`}>
                                            <Mail size={14} /> {tpLeaseData.landlord.email}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="tp-schedule">
                        <div className="tp-schedule__header">
                            <h3 className="tp-schedule__title">
                                <Receipt size={20} /> Payment Schedule
                            </h3>
                        </div>
                        <div className="tp-schedule__list">
                            {tpPayments.map((payment) => {
                                const status = tpGetPaymentStatus(payment);
                                return (
                                    <div key={payment.id} className={`tp-payment-row ${status.class}`}>
                                        <div className="tp-payment-row__indicator">
                                            {payment.status === 'paid'
                                                ? <CheckCircle size={20} />
                                                : status.type === 'overdue'
                                                    ? <AlertCircle size={20} />
                                                    : <div className="tp-payment-row__circle" />}
                                        </div>
                                        <div className="tp-payment-row__main">
                                            <div className="tp-payment-row__info">
                                                <span className="tp-payment-row__number">Payment {payment.number} of {tpPayments.length}</span>
                                                <span className="tp-payment-row__date">
                                                    {payment.status === 'paid'
                                                        ? `Paid on ${tpFormatDateShort(payment.paidDate)}`
                                                        : `Due ${tpFormatDateShort(payment.dueDate)}`}
                                                </span>
                                            </div>
                                            <div className="tp-payment-row__amount">
                                                <span className="tp-payment-row__price">AED {tpFormatPrice(payment.amount)}</span>
                                                {payment.status === 'paid' && payment.method && (
                                                    <span className="tp-payment-row__method">{tpGetPaymentMethod(payment.method)}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="tp-payment-row__status">
                                            <span className={`tp-status-badge ${status.class}`}>{status.label}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="tp-landlord-card">
                        <h4 className="tp-landlord-card__title">Payment Questions?</h4>
                        <p className="tp-landlord-card__text">Contact your landlord for payment arrangements or queries.</p>
                        <div className="tp-landlord-card__info">
                            <span className="tp-landlord-card__name">{tpLeaseData.landlord.name}</span>
                            <div className="tp-landlord-card__contacts">
                                {tpLeaseData.landlord.phone && (
                                    <a href={`tel:${tpLeaseData.landlord.phone}`} className="tp-landlord-card__btn">
                                        <Phone size={16} /> Call
                                    </a>
                                )}
                                {tpLeaseData.landlord.email && (
                                    <a href={`mailto:${tpLeaseData.landlord.email}`} className="tp-landlord-card__btn">
                                        <Mail size={16} /> Email
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TenantPayments;