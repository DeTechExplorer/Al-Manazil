import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Users, MessageSquare, CreditCard, Star, BarChart3,
    User, Settings, LogOut, Bell, Search, Calendar, FileText,
    CheckCircle, XCircle, Clock, AlertCircle, ChevronDown, X,
    MapPin, Bed, Bath, Square, Phone, Mail, Download, Eye,
    Send, Edit, Plus, Building2, Wallet, Shield,
    CalendarDays, FileSignature, Printer, RefreshCw, AlertTriangle
} from 'lucide-react';
import "../css/LandlordLease.css";

const LandlordLeases = () => {
    const navigate = useNavigate();
    const [llActiveTab, setLlActiveTab] = useState('leases');
    const [llFilterStatus, setLlFilterStatus] = useState('all');
    const [llSearchQuery, setLlSearchQuery] = useState('');
    const [llSelectedLease, setLlSelectedLease] = useState(null);
    const [llShowLeaseModal, setLlShowLeaseModal] = useState(false);
    const [llShowCreateModal, setLlShowCreateModal] = useState(false);
    const [llSelectedApplication, setLlSelectedApplication] = useState(null);


    const [llLeaseForm, setLlLeaseForm] = useState({
        startDate: '',
        duration: '12',
        paymentSchedule: '4',
        securityDeposit: '',
        ejariResponsibility: 'tenant',
        dewaResponsibility: 'tenant',
        chillerResponsibility: 'tenant',
        specialTerms: '',
        latePenalty: '5',
        noticePeriod: '90'
    });


    const llNavItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'viewings', icon: Calendar, label: 'Viewing Requests', path: '/landlord/viewings' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'leases', icon: FileSignature, label: 'Leases', path: '/landlord/leases' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
    ];


    const [llApprovedApplications, setLlApprovedApplications] = useState([
        {
            id: 1,
            tenant: {
                id: 201,
                name: 'Fatima Al Zahra',
                email: 'fatima.alzahra@email.com',
                phone: '+971 50 123 4567',
                emiratesId: '784-1990-1234567-1',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'
            },
            property: {
                id: 1,
                title: 'Luxury Marina Apartment',
                location: 'Dubai Marina, Tower 5, Unit 3201',
                image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                price: 95000,
                bedrooms: 2,
                bathrooms: 2,
                area: 1450,
                type: 'Apartment',
                furnished: 'Furnished',
                parking: 1
            },
            approvedAt: '2026-03-01T10:00:00',
            requestedMoveIn: '2026-04-01',
            requestedDuration: '12 months'
        },
        {
            id: 2,
            tenant: {
                id: 202,
                name: 'Ahmed Hassan',
                email: 'ahmed.hassan@email.com',
                phone: '+971 55 987 6543',
                emiratesId: '784-1988-7654321-2',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
            },
            property: {
                id: 3,
                title: 'Spacious Villa with Pool',
                location: 'Arabian Ranches 2, Palma Residence, Villa 45',
                image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
                price: 220000,
                bedrooms: 4,
                bathrooms: 5,
                area: 3800,
                type: 'Villa',
                furnished: 'Unfurnished',
                parking: 2
            },
            approvedAt: '2026-03-05T14:00:00',
            requestedMoveIn: '2026-04-15',
            requestedDuration: '24 months'
        }
    ]);


    const [llLeases, setLlLeases] = useState([
        {
            id: 1,
            status: 'active',
            tenant: {
                id: 203,
                name: 'Sarah Johnson',
                email: 'sarah.j@email.com',
                phone: '+971 52 456 7890',
                emiratesId: '784-1992-9876543-3',
                avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100'
            },
            property: {
                id: 2,
                title: 'Modern Studio in Business Bay',
                location: 'Business Bay, Executive Tower K, Unit 1805',
                image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                price: 45000,
                bedrooms: 0,
                bathrooms: 1,
                area: 520,
                type: 'Studio',
                furnished: 'Furnished',
                parking: 1
            },
            startDate: '2025-06-01',
            endDate: '2026-05-31',
            duration: 12,
            annualRent: 45000,
            securityDeposit: 2250,
            paymentSchedule: 4,
            payments: [
                { amount: 11250, dueDate: '2025-06-01', status: 'paid', paidAt: '2025-05-28' },
                { amount: 11250, dueDate: '2025-09-01', status: 'paid', paidAt: '2025-08-30' },
                { amount: 11250, dueDate: '2025-12-01', status: 'paid', paidAt: '2025-11-29' },
                { amount: 11250, dueDate: '2026-03-01', status: 'upcoming' }
            ],
            ejariNumber: 'EJARI-2025-123456',
            tenantSignedAt: '2025-05-20T10:00:00',
            landlordSignedAt: '2025-05-20T14:00:00',
            createdAt: '2025-05-15T09:00:00',
            auditLog: [
                { action: 'created', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2025-05-15T09:00:00' },
                { action: 'landlord_signed', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2025-05-20T14:00:00' },
                { action: 'tenant_signed', by: 'tenant', byName: 'Sarah Johnson', at: '2025-05-20T10:00:00' },
                { action: 'activated', by: 'system', at: '2025-05-20T14:00:00' }
            ]
        },
        {
            id: 2,
            status: 'pending',
            tenant: {
                id: 204,
                name: 'Mohammed Al Rashid',
                email: 'mo.rashid@email.com',
                phone: '+971 56 111 2222',
                emiratesId: '784-1985-5432109-4',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
            },
            property: {
                id: 5,
                title: 'Premium 3BR Penthouse in JBR',
                location: 'JBR, Sadaf Tower, Penthouse Level',
                image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
                price: 350000,
                bedrooms: 3,
                bathrooms: 4,
                area: 4200,
                type: 'Penthouse',
                furnished: 'Furnished',
                parking: 3
            },
            startDate: '2026-04-01',
            endDate: '2027-03-31',
            duration: 12,
            annualRent: 350000,
            securityDeposit: 17500,
            paymentSchedule: 2,
            payments: [
                { amount: 175000, dueDate: '2026-04-01', status: 'pending' },
                { amount: 175000, dueDate: '2026-10-01', status: 'pending' }
            ],
            ejariNumber: null,
            tenantSignedAt: null,
            landlordSignedAt: '2026-03-08T11:00:00',
            createdAt: '2026-03-08T10:00:00',
            auditLog: [
                { action: 'created', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2026-03-08T10:00:00' },
                { action: 'landlord_signed', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2026-03-08T11:00:00' },
                { action: 'sent_to_tenant', by: 'system', at: '2026-03-08T11:00:00' }
            ]
        },
        {
            id: 3,
            status: 'expiring',
            tenant: {
                id: 205,
                name: 'Lisa Chen',
                email: 'lisa.chen@email.com',
                phone: '+971 50 333 4444',
                emiratesId: '784-1995-1122334-5',
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
            },
            property: {
                id: 4,
                title: 'JBR Beachfront Apartment',
                location: 'JBR, Murjan Tower 1, Unit 2505',
                image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
                price: 120000,
                bedrooms: 2,
                bathrooms: 2,
                area: 1200,
                type: 'Apartment',
                furnished: 'Semi-Furnished',
                parking: 1
            },
            startDate: '2025-04-01',
            endDate: '2026-03-31',
            duration: 12,
            annualRent: 120000,
            securityDeposit: 6000,
            paymentSchedule: 4,
            payments: [
                { amount: 30000, dueDate: '2025-04-01', status: 'paid', paidAt: '2025-03-28' },
                { amount: 30000, dueDate: '2025-07-01', status: 'paid', paidAt: '2025-06-29' },
                { amount: 30000, dueDate: '2025-10-01', status: 'paid', paidAt: '2025-09-30' },
                { amount: 30000, dueDate: '2026-01-01', status: 'paid', paidAt: '2025-12-30' }
            ],
            ejariNumber: 'EJARI-2025-789012',
            tenantSignedAt: '2025-03-20T09:00:00',
            landlordSignedAt: '2025-03-20T15:00:00',
            createdAt: '2025-03-15T10:00:00',
            auditLog: [
                { action: 'created', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2025-03-15T10:00:00' },
                { action: 'landlord_signed', by: 'landlord', byName: 'Ahmed Al Maktoum', at: '2025-03-20T15:00:00' },
                { action: 'tenant_signed', by: 'tenant', byName: 'Lisa Chen', at: '2025-03-20T09:00:00' },
                { action: 'activated', by: 'system', at: '2025-03-20T15:00:00' }
            ]
        }
    ]);


    const llFormatPrice = (price) => {
        if (!price) return '0';
        return new Intl.NumberFormat('en-AE').format(price);
    };

    const llFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const llFormatDateTime = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const llDaysUntil = (dateStr) => {
        if (!dateStr) return 0;
        const now = new Date();
        const target = new Date(dateStr);
        const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const llGetStatusClass = (status) => {
        const classes = {
            'draft': 'll-status--draft',
            'pending': 'll-status--pending',
            'active': 'll-status--active',
            'expiring': 'll-status--expiring',
            'expired': 'll-status--expired',
            'terminated': 'll-status--terminated'
        };
        return classes[status] || '';
    };

    const llGetStatusLabel = (status) => {
        const labels = {
            'draft': 'Draft - Sign Required',
            'pending': 'Awaiting Tenant Signature',
            'active': 'Active',
            'expiring': 'Expiring Soon',
            'expired': 'Expired',
            'terminated': 'Terminated'
        };
        return labels[status] || status;
    };

    const llGetStatusIcon = (status) => {
        const icons = {
            'draft': <Edit size={14} />,
            'pending': <Clock size={14} />,
            'active': <CheckCircle size={14} />,
            'expiring': <AlertTriangle size={14} />,
            'expired': <XCircle size={14} />,
            'terminated': <XCircle size={14} />
        };
        return icons[status] || null;
    };


    const llFilteredLeases = llLeases.filter(lease => {
        if (!lease) return false;
        if (llFilterStatus !== 'all' && lease.status !== llFilterStatus) return false;
        if (llSearchQuery) {
            const query = llSearchQuery.toLowerCase();
            return (
                (lease.tenant?.name || '').toLowerCase().includes(query) ||
                (lease.property?.title || '').toLowerCase().includes(query) ||
                (lease.property?.location || '').toLowerCase().includes(query)
            );
        }
        return true;
    });


    const llStats = {
        draft: llLeases.filter(l => l.status === 'draft').length,
        pendingSignature: llLeases.filter(l => l.status === 'pending' || l.status === 'draft').length + llApprovedApplications.length,
        active: llLeases.filter(l => l.status === 'active').length,
        expiring: llLeases.filter(l => l.status === 'expiring').length,
        total: llLeases.length
    };


    const llOpenCreateLease = (application) => {
        setLlSelectedApplication(application);
        setLlLeaseForm({
            startDate: application.requestedMoveIn || '',
            duration: application.requestedDuration?.replace(' months', '') || '12',
            paymentSchedule: '4',
            securityDeposit: Math.round(application.property.price * 0.05).toString(),
            ejariResponsibility: 'tenant',
            dewaResponsibility: 'tenant',
            chillerResponsibility: 'tenant',
            specialTerms: '',
            latePenalty: '5',
            noticePeriod: '90'
        });
        setLlShowCreateModal(true);
    };


    const llHandleCreateLease = () => {
        if (!llSelectedApplication) return;

        const endDate = new Date(llLeaseForm.startDate);
        endDate.setMonth(endDate.getMonth() + parseInt(llLeaseForm.duration));

        const numPayments = parseInt(llLeaseForm.paymentSchedule);
        const paymentAmount = llSelectedApplication.property.price / numPayments;
        const payments = [];

        for (let i = 0; i < numPayments; i++) {
            const dueDate = new Date(llLeaseForm.startDate);
            dueDate.setMonth(dueDate.getMonth() + (i * (12 / numPayments)));
            payments.push({
                amount: paymentAmount,
                dueDate: dueDate.toISOString().split('T')[0],
                status: 'pending'
            });
        }

        const leaseId = Date.now();
        const timestamp = new Date().toISOString();

        const newLease = {
            id: leaseId,
            status: 'draft',
            tenant: llSelectedApplication.tenant,
            property: llSelectedApplication.property,
            startDate: llLeaseForm.startDate,
            endDate: endDate.toISOString().split('T')[0],
            duration: parseInt(llLeaseForm.duration),
            annualRent: llSelectedApplication.property.price,
            securityDeposit: parseInt(llLeaseForm.securityDeposit),
            paymentSchedule: numPayments,
            payments: payments,
            ejariNumber: null,
            tenantSignedAt: null,
            landlordSignedAt: null,
            createdAt: timestamp,
            specialTerms: llLeaseForm.specialTerms,
            responsibilities: {
                ejari: llLeaseForm.ejariResponsibility,
                dewa: llLeaseForm.dewaResponsibility,
                chiller: llLeaseForm.chillerResponsibility
            },
            latePenalty: parseInt(llLeaseForm.latePenalty),
            noticePeriod: parseInt(llLeaseForm.noticePeriod),

            auditLog: [
                {
                    action: 'created',
                    by: 'landlord',
                    byName: 'Ahmed Al Maktoum',
                    at: timestamp
                }
            ]
        };

        setLlLeases(prev => [newLease, ...prev]);

        setLlApprovedApplications(prev => prev.filter(app => app.id !== llSelectedApplication.id));

        setLlShowCreateModal(false);
        setLlSelectedApplication(null);
    };


    const llHandleLandlordSign = (leaseId) => {
        const timestamp = new Date().toISOString();

        setLlLeases(prev => prev.map(lease => {
            if (lease.id === leaseId) {
                const updatedAuditLog = [
                    ...(lease.auditLog || []),
                    {
                        action: 'landlord_signed',
                        by: 'landlord',
                        byName: 'Ahmed Al Maktoum',
                        at: timestamp
                    },
                    {
                        action: 'sent_to_tenant',
                        by: 'system',
                        at: timestamp
                    }
                ];

                return {
                    ...lease,
                    status: 'pending',
                    landlordSignedAt: timestamp,
                    auditLog: updatedAuditLog
                };
            }
            return lease;
        }));


        setLlShowLeaseModal(false);
        setLlSelectedLease(null);
    };


    const llOpenLeaseDetail = (lease) => {
        setLlSelectedLease(lease);
        setLlShowLeaseModal(true);
    };

    const llCloseLeaseDetail = () => {
        setLlSelectedLease(null);
        setLlShowLeaseModal(false);
    };

    return (
        <div className="ll-page">
            <aside className="ll-sidebar">
                <div className="ll-sidebar__inner">
                    <Link to="/" className="ll-sidebar__logo">
                        <div className="ll-sidebar__logo-icon"><span>م</span></div>
                        <div className="ll-sidebar__logo-text">
                            <span className="ll-sidebar__logo-title">Manazil</span>
                            <span className="ll-sidebar__logo-subtitle">Landlord Portal</span>
                        </div>
                    </Link>

                    <nav className="ll-sidebar__nav">
                        {llNavItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setLlActiveTab(item.id);
                                    navigate(item.path);
                                }}
                                className={`ll-sidebar__link ${llActiveTab === item.id ? 'll-sidebar__link--active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                                {item.id === 'leases' && llStats.pendingSignature > 0 && (
                                    <span className="ll-sidebar__badge ll-sidebar__badge--amber">{llStats.pendingSignature}</span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="ll-sidebar__user">
                        <div className="ll-sidebar__user-avatar"><User size={20} /></div>
                        <div className="ll-sidebar__user-info">
                            <span className="ll-sidebar__user-name">Ahmed Al Maktoum</span>
                            <span className="ll-sidebar__user-role">Landlord</span>
                        </div>
                        <div className="ll-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>


            <main className="ll-main">

                <header className="ll-header">
                    <div className="ll-header__left">
                        <h1 className="ll-header__title">Lease Management</h1>
                        <p className="ll-header__subtitle">Create, manage and track rental agreements</p>
                    </div>
                    <div className="ll-header__right">
                        <div className="ll-header__search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search leases..."
                                value={llSearchQuery}
                                onChange={(e) => setLlSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="ll-header__bell">
                            <Bell size={20} />
                            {llStats.pendingSignature > 0 && (
                                <span className="ll-header__notif">{llStats.pendingSignature}</span>
                            )}
                        </button>
                    </div>
                </header>


                <div className="ll-stats">
                    <div className="ll-stats__card ll-stats__card--pending">
                        <div className="ll-stats__icon"><Clock size={24} /></div>
                        <div className="ll-stats__info">
                            <span className="ll-stats__value">{llStats.pendingSignature}</span>
                            <span className="ll-stats__label">Pending Actions</span>
                        </div>
                    </div>
                    <div className="ll-stats__card ll-stats__card--active">
                        <div className="ll-stats__icon"><CheckCircle size={24} /></div>
                        <div className="ll-stats__info">
                            <span className="ll-stats__value">{llStats.active}</span>
                            <span className="ll-stats__label">Active Leases</span>
                        </div>
                    </div>
                    <div className="ll-stats__card ll-stats__card--expiring">
                        <div className="ll-stats__icon"><AlertTriangle size={24} /></div>
                        <div className="ll-stats__info">
                            <span className="ll-stats__value">{llStats.expiring}</span>
                            <span className="ll-stats__label">Expiring Soon</span>
                        </div>
                    </div>
                    <div className="ll-stats__card ll-stats__card--total">
                        <div className="ll-stats__icon"><FileSignature size={24} /></div>
                        <div className="ll-stats__info">
                            <span className="ll-stats__value">{llStats.total}</span>
                            <span className="ll-stats__label">Total Leases</span>
                        </div>
                    </div>
                </div>


                {llApprovedApplications.length > 0 && (
                    <section className="ll-section">
                        <div className="ll-section__header">
                            <div className="ll-section__title">
                                <Plus size={20} />
                                <h2>Ready to Create Lease</h2>
                                <span className="ll-section__count">{llApprovedApplications.length}</span>
                            </div>
                            <p className="ll-section__subtitle">Approved applications awaiting lease creation</p>
                        </div>

                        <div className="ll-create-grid">
                            {llApprovedApplications.map(app => (
                                <div key={app.id} className="ll-create-card">
                                    <div className="ll-create-card__property">
                                        <img src={app.property.image} alt={app.property.title} />
                                        <div className="ll-create-card__property-info">
                                            <h3>{app.property.title}</h3>
                                            <p><MapPin size={14} /> {app.property.location}</p>
                                            <div className="ll-create-card__specs">
                                                <span><Bed size={14} /> {app.property.bedrooms === 0 ? 'Studio' : `${app.property.bedrooms} BR`}</span>
                                                <span><Bath size={14} /> {app.property.bathrooms} Bath</span>
                                                <span><Square size={14} /> {llFormatPrice(app.property.area)} sqft</span>
                                            </div>
                                            <span className="ll-create-card__price">AED {llFormatPrice(app.property.price)}/year</span>
                                        </div>
                                    </div>

                                    <div className="ll-create-card__divider"></div>

                                    <div className="ll-create-card__tenant">
                                        <img src={app.tenant.avatar} alt={app.tenant.name} />
                                        <div className="ll-create-card__tenant-info">
                                            <span className="ll-create-card__tenant-name">{app.tenant.name}</span>
                                            <span className="ll-create-card__tenant-detail">
                                                <Calendar size={12} /> Move-in: {llFormatDate(app.requestedMoveIn)}
                                            </span>
                                            <span className="ll-create-card__tenant-detail">
                                                <Clock size={12} /> Duration: {app.requestedDuration}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        className="ll-create-card__btn"
                                        onClick={() => llOpenCreateLease(app)}
                                    >
                                        <FileSignature size={18} />
                                        Create Lease
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}


                <section className="ll-section">
                    <div className="ll-section__header">
                        <div className="ll-section__title">
                            <FileText size={20} />
                            <h2>All Leases</h2>
                            <span className="ll-section__count">{llLeases.length}</span>
                        </div>
                        <div className="ll-section__filters">
                            <div className="ll-filter-select">
                                <select
                                    value={llFilterStatus}
                                    onChange={(e) => setLlFilterStatus(e.target.value)}
                                >
                                    <option value="all">All Status</option>
                                    <option value="draft">Draft (Sign Required)</option>
                                    <option value="pending">Awaiting Tenant</option>
                                    <option value="active">Active</option>
                                    <option value="expiring">Expiring Soon</option>
                                    <option value="expired">Expired</option>
                                </select>
                                <ChevronDown size={16} />
                            </div>
                        </div>
                    </div>

                    {llFilteredLeases.length === 0 ? (
                        <div className="ll-empty">
                            <FileSignature size={48} />
                            <h3>No Leases Found</h3>
                            <p>
                                {llFilterStatus !== 'all'
                                    ? 'No leases match the selected filter.'
                                    : 'You haven\'t created any leases yet.'}
                            </p>
                        </div>
                    ) : (
                        <div className="ll-leases-list">
                            {llFilteredLeases.map(lease => (
                                <div
                                    key={lease.id}
                                    className="ll-lease-card"
                                    onClick={() => llOpenLeaseDetail(lease)}
                                >
                                    <div className="ll-lease-card__image">
                                        <img src={lease.property?.image || ''} alt={lease.property?.title || 'Property'} />
                                        <span className={`ll-lease-card__status ${llGetStatusClass(lease.status)}`}>
                                            {llGetStatusIcon(lease.status)}
                                            {llGetStatusLabel(lease.status)}
                                        </span>
                                    </div>

                                    <div className="ll-lease-card__content">
                                        <h3 className="ll-lease-card__title">{lease.property?.title || 'Property'}</h3>
                                        <p className="ll-lease-card__location">
                                            <MapPin size={14} /> {lease.property?.location || 'Location'}
                                        </p>

                                        <div className="ll-lease-card__tenant">
                                            <img src={lease.tenant?.avatar || ''} alt={lease.tenant?.name || 'Tenant'} />
                                            <span>{lease.tenant?.name || 'Tenant'}</span>
                                        </div>

                                        <div className="ll-lease-card__details">
                                            <div className="ll-lease-card__detail">
                                                <Calendar size={14} />
                                                <span>{llFormatDate(lease.startDate)} - {llFormatDate(lease.endDate)}</span>
                                            </div>
                                            <div className="ll-lease-card__detail">
                                                <Wallet size={14} />
                                                <span>AED {llFormatPrice(lease.annualRent)}/year</span>
                                            </div>
                                        </div>

                                        {lease.status === 'draft' && (
                                            <div className="ll-lease-card__alert ll-lease-card__alert--draft">
                                                <Edit size={14} />
                                                <span>Your signature required</span>
                                            </div>
                                        )}

                                        {lease.status === 'pending' && !lease.tenantSignedAt && (
                                            <div className="ll-lease-card__alert ll-lease-card__alert--pending">
                                                <Clock size={14} />
                                                <span>Waiting for tenant signature</span>
                                            </div>
                                        )}

                                        {lease.status === 'expiring' && (
                                            <div className="ll-lease-card__alert ll-lease-card__alert--expiring">
                                                <AlertTriangle size={14} />
                                                <span>Expires in {llDaysUntil(lease.endDate)} days</span>
                                            </div>
                                        )}

                                        {lease.status === 'active' && lease.ejariNumber && (
                                            <div className="ll-lease-card__ejari">
                                                <Shield size={14} />
                                                <span>{lease.ejariNumber}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="ll-lease-card__actions">
                                        <button className="ll-lease-card__btn" title="View Details">
                                            <Eye size={18} />
                                        </button>
                                        <button className="ll-lease-card__btn" title="Download PDF">
                                            <Download size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>


            {llShowLeaseModal && llSelectedLease && (
                <div className="ll-modal-overlay" onClick={llCloseLeaseDetail}>
                    <div className="ll-modal ll-modal--detail" onClick={(e) => e.stopPropagation()}>
                        <div className="ll-modal__header">
                            <h2>Lease Agreement</h2>
                            <div className="ll-modal__header-actions">
                                <button className="ll-modal__header-btn" title="Print">
                                    <Printer size={20} />
                                </button>
                                <button className="ll-modal__header-btn" title="Download PDF">
                                    <Download size={20} />
                                </button>
                                <button className="ll-modal__close" onClick={llCloseLeaseDetail}>
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        <div className="ll-modal__body">
                            {/* Status Banner */}
                            <div className={`ll-modal__status-banner ${llGetStatusClass(llSelectedLease.status)}`}>
                                {llGetStatusIcon(llSelectedLease.status)}
                                <span>{llGetStatusLabel(llSelectedLease.status)}</span>
                                {llSelectedLease.status === 'draft' && (
                                    <span className="ll-modal__status-note">Review the terms and sign to send to tenant</span>
                                )}
                                {llSelectedLease.status === 'pending' && (
                                    <span className="ll-modal__status-note">Waiting for tenant to sign</span>
                                )}
                            </div>


                            <div className="ll-modal__section">
                                <h3><Building2 size={18} /> Property Details</h3>
                                <div className="ll-modal__property">
                                    <img src={llSelectedLease.property?.image || ''} alt={llSelectedLease.property?.title || 'Property'} />
                                    <div className="ll-modal__property-info">
                                        <h4>{llSelectedLease.property?.title || 'Property'}</h4>
                                        <p><MapPin size={14} /> {llSelectedLease.property?.location || 'Location'}</p>
                                        <div className="ll-modal__property-specs">
                                            <span><Building2 size={14} /> {llSelectedLease.property?.type || 'Property'}</span>
                                            <span><Bed size={14} /> {llSelectedLease.property?.bedrooms === 0 ? 'Studio' : `${llSelectedLease.property?.bedrooms} Bedrooms`}</span>
                                            <span><Bath size={14} /> {llSelectedLease.property?.bathrooms} Bathrooms</span>
                                            <span><Square size={14} /> {llFormatPrice(llSelectedLease.property?.area)} sqft</span>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className="ll-modal__section">
                                <h3><User size={18} /> Tenant Information</h3>
                                <div className="ll-modal__tenant">
                                    <img src={llSelectedLease.tenant?.avatar || ''} alt={llSelectedLease.tenant?.name || 'Tenant'} />
                                    <div className="ll-modal__tenant-info">
                                        <h4>{llSelectedLease.tenant?.name || 'Tenant'}</h4>
                                        <div className="ll-modal__tenant-contacts">
                                            <a href={`mailto:${llSelectedLease.tenant?.email}`}>
                                                <Mail size={14} /> {llSelectedLease.tenant?.email}
                                            </a>
                                            <a href={`tel:${llSelectedLease.tenant?.phone}`}>
                                                <Phone size={14} /> {llSelectedLease.tenant?.phone}
                                            </a>
                                        </div>
                                        <span className="ll-modal__tenant-id">
                                            Emirates ID: {llSelectedLease.tenant?.emiratesId || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>


                            <div className="ll-modal__section">
                                <h3><CalendarDays size={18} /> Lease Terms</h3>
                                <div className="ll-modal__terms-grid">
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Start Date</span>
                                        <span className="ll-modal__term-value">{llFormatDate(llSelectedLease.startDate)}</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">End Date</span>
                                        <span className="ll-modal__term-value">{llFormatDate(llSelectedLease.endDate)}</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Duration</span>
                                        <span className="ll-modal__term-value">{llSelectedLease.duration} months</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Notice Period</span>
                                        <span className="ll-modal__term-value">{llSelectedLease.noticePeriod || 90} days</span>
                                    </div>
                                </div>
                            </div>


                            <div className="ll-modal__section">
                                <h3><Wallet size={18} /> Financial Terms</h3>
                                <div className="ll-modal__terms-grid">
                                    <div className="ll-modal__term ll-modal__term--highlight">
                                        <span className="ll-modal__term-label">Annual Rent</span>
                                        <span className="ll-modal__term-value">AED {llFormatPrice(llSelectedLease.annualRent)}</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Security Deposit</span>
                                        <span className="ll-modal__term-value">AED {llFormatPrice(llSelectedLease.securityDeposit)}</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Payment Schedule</span>
                                        <span className="ll-modal__term-value">{llSelectedLease.paymentSchedule} Cheques</span>
                                    </div>
                                    <div className="ll-modal__term">
                                        <span className="ll-modal__term-label">Per Payment</span>
                                        <span className="ll-modal__term-value">AED {llFormatPrice(llSelectedLease.annualRent / llSelectedLease.paymentSchedule)}</span>
                                    </div>
                                </div>
                            </div>


                            <div className="ll-modal__section">
                                <h3><CreditCard size={18} /> Payment Schedule</h3>
                                <div className="ll-modal__payments">
                                    {llSelectedLease.payments?.map((payment, index) => (
                                        <div key={index} className={`ll-modal__payment ${payment.status === 'paid' ? 'll-modal__payment--paid' : ''}`}>
                                            <div className="ll-modal__payment-info">
                                                <span className="ll-modal__payment-number">Payment {index + 1}</span>
                                                <span className="ll-modal__payment-due">Due: {llFormatDate(payment.dueDate)}</span>
                                            </div>
                                            <div className="ll-modal__payment-amount">
                                                AED {llFormatPrice(payment.amount)}
                                            </div>
                                            <div className={`ll-modal__payment-status ${payment.status === 'paid' ? 'll-modal__payment-status--paid' : ''}`}>
                                                {payment.status === 'paid' ? (
                                                    <><CheckCircle size={14} /> Paid</>
                                                ) : (
                                                    <><Clock size={14} /> {payment.status === 'upcoming' ? 'Upcoming' : 'Pending'}</>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>


                            <div className="ll-modal__section">
                                <h3><FileSignature size={18} /> Signatures</h3>
                                <div className="ll-modal__signatures">
                                    <div className={`ll-modal__signature ${llSelectedLease.landlordSignedAt ? 'll-modal__signature--signed' : ''}`}>
                                        <div className="ll-modal__signature-icon">
                                            {llSelectedLease.landlordSignedAt ? <CheckCircle size={20} /> : <Clock size={20} />}
                                        </div>
                                        <div className="ll-modal__signature-info">
                                            <span className="ll-modal__signature-role">Landlord</span>
                                            <span className="ll-modal__signature-name">Ahmed Al Maktoum</span>
                                            {llSelectedLease.landlordSignedAt ? (
                                                <span className="ll-modal__signature-date">
                                                    Signed on {llFormatDateTime(llSelectedLease.landlordSignedAt)}
                                                </span>
                                            ) : (
                                                <span className="ll-modal__signature-pending">Signature required</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className={`ll-modal__signature ${llSelectedLease.tenantSignedAt ? 'll-modal__signature--signed' : ''}`}>
                                        <div className="ll-modal__signature-icon">
                                            {llSelectedLease.tenantSignedAt ? <CheckCircle size={20} /> : <Clock size={20} />}
                                        </div>
                                        <div className="ll-modal__signature-info">
                                            <span className="ll-modal__signature-role">Tenant</span>
                                            <span className="ll-modal__signature-name">{llSelectedLease.tenant?.name || 'Tenant'}</span>
                                            {llSelectedLease.tenantSignedAt ? (
                                                <span className="ll-modal__signature-date">
                                                    Signed on {llFormatDateTime(llSelectedLease.tenantSignedAt)}
                                                </span>
                                            ) : (
                                                <span className="ll-modal__signature-pending">
                                                    {llSelectedLease.landlordSignedAt ? 'Awaiting signature' : 'Pending landlord signature'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>


                            {llSelectedLease.auditLog && llSelectedLease.auditLog.length > 0 && (
                                <div className="ll-modal__section">
                                    <h3><Shield size={18} /> Audit Trail</h3>
                                    <div className="ll-modal__audit">
                                        {llSelectedLease.auditLog.map((log, index) => (
                                            <div key={index} className="ll-modal__audit-item">
                                                <div className="ll-modal__audit-dot"></div>
                                                <div className="ll-modal__audit-content">
                                                    <span className="ll-modal__audit-action">
                                                        {log.action === 'created' && 'Lease created'}
                                                        {log.action === 'landlord_signed' && 'Landlord signed'}
                                                        {log.action === 'sent_to_tenant' && 'Sent to tenant'}
                                                        {log.action === 'tenant_signed' && 'Tenant signed'}
                                                        {log.action === 'activated' && 'Lease activated'}
                                                    </span>
                                                    <span className="ll-modal__audit-by">
                                                        {log.byName || log.by}
                                                    </span>
                                                    <span className="ll-modal__audit-time">
                                                        {llFormatDateTime(log.at)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}


                            {llSelectedLease.status === 'active' && (
                                <div className="ll-modal__section">
                                    <h3><Shield size={18} /> Ejari Registration</h3>
                                    {llSelectedLease.ejariNumber ? (
                                        <div className="ll-modal__ejari-registered">
                                            <CheckCircle size={20} />
                                            <div>
                                                <span className="ll-modal__ejari-number">{llSelectedLease.ejariNumber}</span>
                                                <span className="ll-modal__ejari-label">Registered with Dubai Land Department</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="ll-modal__ejari-pending">
                                            <AlertCircle size={20} />
                                            <span>Ejari registration pending</span>
                                            <button className="ll-modal__btn ll-modal__btn--ejari">
                                                Register Ejari
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>


                        <div className="ll-modal__footer">
                            {llSelectedLease.status === 'draft' && (
                                <>
                                    <button className="ll-modal__btn ll-modal__btn--secondary">
                                        <Edit size={18} /> Edit Lease
                                    </button>
                                    <button
                                        className="ll-modal__btn ll-modal__btn--create"
                                        onClick={() => llHandleLandlordSign(llSelectedLease.id)}
                                    >
                                        <FileSignature size={18} /> Sign & Send to Tenant
                                    </button>
                                </>
                            )}

                            {llSelectedLease.status === 'pending' && (
                                <>
                                    <button className="ll-modal__btn ll-modal__btn--secondary">
                                        <Send size={18} /> Resend to Tenant
                                    </button>
                                    <button className="ll-modal__btn ll-modal__btn--secondary">
                                        <Edit size={18} /> Edit Lease
                                    </button>
                                </>
                            )}

                            {llSelectedLease.status === 'expiring' && (
                                <button className="ll-modal__btn ll-modal__btn--primary">
                                    <RefreshCw size={18} /> Create Renewal
                                </button>
                            )}

                            {llSelectedLease.status === 'active' && (
                                <button className="ll-modal__btn ll-modal__btn--secondary">
                                    <Download size={18} /> Download PDF
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}


            {llShowCreateModal && llSelectedApplication && (
                <div className="ll-modal-overlay" onClick={() => setLlShowCreateModal(false)}>
                    <div className="ll-modal ll-modal--create" onClick={(e) => e.stopPropagation()}>
                        <div className="ll-modal__header">
                            <h2>Create Lease Agreement</h2>
                            <button className="ll-modal__close" onClick={() => setLlShowCreateModal(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="ll-modal__body">
                            {/* Property & Tenant Summary */}
                            <div className="ll-modal__summary">
                                <div className="ll-modal__summary-property">
                                    <img src={llSelectedApplication.property.image} alt={llSelectedApplication.property.title} />
                                    <div>
                                        <h4>{llSelectedApplication.property.title}</h4>
                                        <p><MapPin size={14} /> {llSelectedApplication.property.location}</p>
                                        <span className="ll-modal__summary-price">AED {llFormatPrice(llSelectedApplication.property.price)}/year</span>
                                    </div>
                                </div>
                                <div className="ll-modal__summary-tenant">
                                    <img src={llSelectedApplication.tenant.avatar} alt={llSelectedApplication.tenant.name} />
                                    <div>
                                        <h4>{llSelectedApplication.tenant.name}</h4>
                                        <p>{llSelectedApplication.tenant.email}</p>
                                    </div>
                                </div>
                            </div>


                            <div className="ll-form">
                                <div className="ll-form__section-title">
                                    <CalendarDays size={16} /> Lease Period
                                </div>

                                <div className="ll-form__row">
                                    <div className="ll-form__field">
                                        <label>Start Date</label>
                                        <input
                                            type="date"
                                            value={llLeaseForm.startDate}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, startDate: e.target.value }))}
                                        />
                                    </div>
                                    <div className="ll-form__field">
                                        <label>Duration</label>
                                        <select
                                            value={llLeaseForm.duration}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, duration: e.target.value }))}
                                        >
                                            <option value="6">6 months</option>
                                            <option value="12">12 months</option>
                                            <option value="24">24 months</option>
                                            <option value="36">36 months</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="ll-form__section-title">
                                    <Wallet size={16} /> Payment Terms
                                </div>

                                <div className="ll-form__row">
                                    <div className="ll-form__field">
                                        <label>Payment Schedule</label>
                                        <select
                                            value={llLeaseForm.paymentSchedule}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, paymentSchedule: e.target.value }))}
                                        >
                                            <option value="1">1 Cheque (Full Payment)</option>
                                            <option value="2">2 Cheques (Semi-Annual)</option>
                                            <option value="4">4 Cheques (Quarterly)</option>
                                            <option value="6">6 Cheques (Bi-Monthly)</option>
                                            <option value="12">12 Cheques (Monthly)</option>
                                        </select>
                                    </div>
                                    <div className="ll-form__field">
                                        <label>Security Deposit (AED)</label>
                                        <input
                                            type="number"
                                            value={llLeaseForm.securityDeposit}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, securityDeposit: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="ll-form__row">
                                    <div className="ll-form__field">
                                        <label>Late Payment Penalty (%)</label>
                                        <input
                                            type="number"
                                            value={llLeaseForm.latePenalty}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, latePenalty: e.target.value }))}
                                        />
                                    </div>
                                    <div className="ll-form__field">
                                        <label>Notice Period (days)</label>
                                        <input
                                            type="number"
                                            value={llLeaseForm.noticePeriod}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, noticePeriod: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="ll-form__section-title">
                                    <Shield size={16} /> Responsibilities
                                </div>

                                <div className="ll-form__row ll-form__row--thirds">
                                    <div className="ll-form__field">
                                        <label>DEWA Bills</label>
                                        <select
                                            value={llLeaseForm.dewaResponsibility}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, dewaResponsibility: e.target.value }))}
                                        >
                                            <option value="tenant">Tenant</option>
                                            <option value="landlord">Landlord</option>
                                        </select>
                                    </div>
                                    <div className="ll-form__field">
                                        <label>Chiller/AC</label>
                                        <select
                                            value={llLeaseForm.chillerResponsibility}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, chillerResponsibility: e.target.value }))}
                                        >
                                            <option value="tenant">Tenant</option>
                                            <option value="landlord">Landlord</option>
                                        </select>
                                    </div>
                                    <div className="ll-form__field">
                                        <label>Ejari Fee</label>
                                        <select
                                            value={llLeaseForm.ejariResponsibility}
                                            onChange={(e) => setLlLeaseForm(prev => ({ ...prev, ejariResponsibility: e.target.value }))}
                                        >
                                            <option value="tenant">Tenant</option>
                                            <option value="landlord">Landlord</option>
                                            <option value="shared">Shared</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="ll-form__field ll-form__field--full">
                                    <label>Special Terms & Conditions (Optional)</label>
                                    <textarea
                                        placeholder="Add any additional terms or conditions..."
                                        rows={4}
                                        value={llLeaseForm.specialTerms}
                                        onChange={(e) => setLlLeaseForm(prev => ({ ...prev, specialTerms: e.target.value }))}
                                    />
                                </div>


                                <div className="ll-form__preview">
                                    <h4>Payment Preview</h4>
                                    <div className="ll-form__preview-grid">
                                        <div className="ll-form__preview-item">
                                            <span>Annual Rent</span>
                                            <strong>AED {llFormatPrice(llSelectedApplication.property.price)}</strong>
                                        </div>
                                        <div className="ll-form__preview-item">
                                            <span>Per Payment ({llLeaseForm.paymentSchedule} cheques)</span>
                                            <strong>AED {llFormatPrice(llSelectedApplication.property.price / parseInt(llLeaseForm.paymentSchedule))}</strong>
                                        </div>
                                        <div className="ll-form__preview-item">
                                            <span>Security Deposit</span>
                                            <strong>AED {llFormatPrice(llLeaseForm.securityDeposit)}</strong>
                                        </div>
                                        <div className="ll-form__preview-item ll-form__preview-item--total">
                                            <span>Total Due at Signing</span>
                                            <strong>AED {llFormatPrice(
                                                (llSelectedApplication.property.price / parseInt(llLeaseForm.paymentSchedule)) +
                                                parseInt(llLeaseForm.securityDeposit || 0)
                                            )}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ll-modal__footer">
                            <button
                                className="ll-modal__btn ll-modal__btn--cancel"
                                onClick={() => setLlShowCreateModal(false)}
                            >
                                Cancel
                            </button>
                            <button className="ll-modal__btn ll-modal__btn--preview">
                                <Eye size={18} /> Preview Lease
                            </button>
                            <button
                                className="ll-modal__btn ll-modal__btn--create"
                                onClick={llHandleCreateLease}
                            >
                                <Plus size={18} /> Create Draft Lease
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandlordLeases;