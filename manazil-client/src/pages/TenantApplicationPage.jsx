import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Search, Heart, FileText, CreditCard, MessageSquare,
    Settings, HelpCircle, User, LogOut, Bell, MapPin, Bed, Bath,
    Square, Calendar, Clock, CheckCircle, XCircle, AlertCircle,
    ChevronRight, X, Upload, Briefcase, DollarSign,
    Send, Unlock, ChevronDown
} from 'lucide-react';
import '../css/TenantApplicationPage.css';

const TenantApplications = () => {
    const navigate = useNavigate();
    const [taActiveTab, setTaActiveTab] = useState('applications');
    const [taFilterStatus, setTaFilterStatus] = useState('all');
    const [taSearchQuery, setTaSearchQuery] = useState('');
    const [taSelectedApplication, setTaSelectedApplication] = useState(null);
    const [taShowApplicationModal, setTaShowApplicationModal] = useState(false);
    const [taSelectedProperty, setTaSelectedProperty] = useState(null);
    const [taSidebarOpen, setTaSidebarOpen] = useState(false);

    const [taApplicationForm, setTaApplicationForm] = useState({
        rentalType: 'yearly',
        moveInDate: '',
        leaseDuration: '12',
        employmentStatus: '',
        employer: '',
        position: '',
        monthlyIncome: '',
        residents: 1,
        message: '',
        documents: []
    });

    const taNavItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
        { id: 'properties', icon: Home, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'saved', icon: Heart, label: 'Saved Properties', path: '/tenant/saved' },
        { id: 'applications', icon: FileText, label: 'Applications', path: '/tenant/applications' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments' },
        { id: 'messages', icon: MessageSquare, label: 'Messages', path: '/tenant/messages' },
        { id: 'settings', icon: Settings, label: 'Settings', path: '/tenant/settings' },
        { id: 'help', icon: HelpCircle, label: 'Help Center', path: '/tenant/help' }
    ];


    const taUnlockedProperties = [
        {
            id: 1,
            viewingId: 4,
            property: {
                id: 5,
                title: 'Premium 3BR Penthouse in JBR',
                location: 'JBR, Sadaf Tower, Penthouse Level',
                image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
                price: 350000,
                bedrooms: 3,
                bathrooms: 4,
                area: 4200,
                rentalTypes: ['yearly', 'monthly']
            },
            landlord: {
                id: 101,
                name: 'Ahmed Al Maktoum',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
                responseRate: 98,
                verified: true
            },
            viewingDate: '2026-02-01',
            unlockedAt: '2026-02-01T11:00:00',
            expiresAt: '2026-04-15T11:00:00'
        },
        {
            id: 2,
            viewingId: 8,
            property: {
                id: 2,
                title: 'Modern Studio in Business Bay',
                location: 'Business Bay, Executive Tower K, Floor 18',
                image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                price: 45000,
                bedrooms: 0,
                bathrooms: 1,
                area: 520,
                rentalTypes: ['yearly']
            },
            landlord: {
                id: 102,
                name: 'Fatima Al Zahra',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
                responseRate: 95,
                verified: true
            },
            viewingDate: '2026-02-05',
            unlockedAt: '2026-02-05T15:00:00',
            expiresAt: '2026-04-19T15:00:00'
        }
    ];


    const [taApplications, setTaApplications] = useState([
        {
            id: 1,
            property: {
                id: 1,
                title: 'Luxury Marina Apartment with Stunning Sea View',
                location: 'Dubai Marina, Tower 5, Floor 32',
                image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                price: 95000,
                bedrooms: 2,
                bathrooms: 2,
                area: 1450
            },
            landlord: {
                id: 103,
                name: 'Mohammed Al Rashid',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                verified: true
            },
            rentalType: 'yearly',
            moveInDate: '2026-03-01',
            leaseDuration: '12 months',
            residents: 2,
            status: 'under_review',
            appliedAt: '2026-02-03T10:30:00',
            lastUpdated: '2026-02-03T10:30:00',
            documents: [
                { name: 'Emirates ID', uploaded: true },
                { name: 'Passport Copy', uploaded: true },
                { name: 'Salary Certificate', uploaded: true },
                { name: 'Bank Statement', uploaded: true }
            ]
        },
        {
            id: 2,
            property: {
                id: 3,
                title: 'Spacious Villa with Private Pool',
                location: 'Arabian Ranches 2, Palma Residence',
                image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
                price: 220000,
                bedrooms: 4,
                bathrooms: 5,
                area: 3800
            },
            landlord: {
                id: 104,
                name: 'Sara Al Mahmoud',
                avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
                verified: true
            },
            rentalType: 'yearly',
            moveInDate: '2026-04-01',
            leaseDuration: '24 months',
            residents: 4,
            status: 'approved',
            appliedAt: '2026-01-20T14:00:00',
            lastUpdated: '2026-01-25T09:00:00',
            approvedAt: '2026-01-25T09:00:00',
            documents: [
                { name: 'Emirates ID', uploaded: true },
                { name: 'Passport Copy', uploaded: true },
                { name: 'Salary Certificate', uploaded: true },
                { name: 'Bank Statement', uploaded: true }
            ],
            nextStep: 'Sign lease agreement'
        },
        {
            id: 3,
            property: {
                id: 6,
                title: 'Cozy 1BR in Al Barsha',
                location: 'Al Barsha 1, Near Mall of Emirates',
                image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
                price: 55000,
                bedrooms: 1,
                bathrooms: 1,
                area: 750
            },
            landlord: {
                id: 105,
                name: 'Khalid Ibrahim',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
                verified: false
            },
            rentalType: 'yearly',
            moveInDate: '2026-02-15',
            leaseDuration: '12 months',
            residents: 1,
            status: 'rejected',
            appliedAt: '2026-01-15T11:00:00',
            lastUpdated: '2026-01-18T16:00:00',
            rejectedAt: '2026-01-18T16:00:00',
            rejectionReason: 'Another applicant was selected for this property.'
        },
        {
            id: 4,
            property: {
                id: 7,
                title: 'Downtown Studio with Burj View',
                location: 'Downtown Dubai, Boulevard Point',
                image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
                price: 75000,
                bedrooms: 0,
                bathrooms: 1,
                area: 480
            },
            landlord: {
                id: 106,
                name: 'Layla Hassan',
                avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
                verified: true
            },
            rentalType: 'yearly',
            moveInDate: '2026-03-15',
            leaseDuration: '12 months',
            residents: 1,
            status: 'more_info',
            appliedAt: '2026-02-01T09:00:00',
            lastUpdated: '2026-02-02T14:00:00',
            infoRequested: 'Please provide your latest 3 months bank statements and updated salary certificate.',
            documents: [
                { name: 'Emirates ID', uploaded: true },
                { name: 'Passport Copy', uploaded: true },
                { name: 'Salary Certificate', uploaded: false },
                { name: 'Bank Statement', uploaded: false }
            ]
        }
    ]);


    const taFormatPrice = (price) => {
        if (!price) return '0';
        return new Intl.NumberFormat('en-AE').format(price);
    };

    const taFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const taTimeAgo = (dateStr) => {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'Yesterday';
        return `${diffDays} days ago`;
    };

    const taDaysRemaining = (expiresAt) => {
        if (!expiresAt) return 0;
        const now = new Date();
        const expires = new Date(expiresAt);
        const diffDays = Math.ceil((expires - now) / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    const taGetStatusClass = (status) => {
        const classes = {
            'submitted': 'ta-status--submitted',
            'under_review': 'ta-status--review',
            'approved': 'ta-status--approved',
            'rejected': 'ta-status--rejected',
            'more_info': 'ta-status--info'
        };
        return classes[status] || '';
    };

    const taGetStatusLabel = (status) => {
        const labels = {
            'submitted': 'Submitted',
            'under_review': 'Under Review',
            'approved': 'Approved',
            'rejected': 'Rejected',
            'more_info': 'Info Requested'
        };
        return labels[status] || status;
    };

    const taGetStatusIcon = (status) => {
        const icons = {
            'submitted': <Send size={14} />,
            'under_review': <Clock size={14} />,
            'approved': <CheckCircle size={14} />,
            'rejected': <XCircle size={14} />,
            'more_info': <AlertCircle size={14} />
        };
        return icons[status] || null;
    };


    const taFilteredApplications = taApplications.filter(app => {
        if (!app) return false;
        if (taFilterStatus !== 'all' && app.status !== taFilterStatus) return false;
        if (taSearchQuery && app.property) {
            const query = taSearchQuery.toLowerCase();
            return (
                (app.property.title || '').toLowerCase().includes(query) ||
                (app.property.location || '').toLowerCase().includes(query)
            );
        }
        return true;
    });


    const taStats = {
        readyToApply: taUnlockedProperties.length,
        underReview: taApplications.filter(a => a && (a.status === 'under_review' || a.status === 'submitted')).length,
        approved: taApplications.filter(a => a && a.status === 'approved').length,
        total: taApplications.length
    };


    const taOpenApplicationForm = (item) => {
        if (!item) return;
        setTaSelectedProperty(item);
        setTaApplicationForm({
            rentalType: item.property?.rentalTypes?.[0] || 'yearly',
            moveInDate: '',
            leaseDuration: '12',
            employmentStatus: '',
            employer: '',
            position: '',
            monthlyIncome: '',
            residents: 1,
            message: '',
            documents: []
        });
        setTaShowApplicationModal(true);
    };


    const taHandleSubmitApplication = () => {
        if (!taSelectedProperty) {
            setTaShowApplicationModal(false);
            return;
        }

        const newApplication = {
            id: Date.now(),
            property: taSelectedProperty.property || {},
            landlord: taSelectedProperty.landlord || { id: 0, name: 'Unknown', avatar: '', verified: false },
            rentalType: taApplicationForm.rentalType,
            moveInDate: taApplicationForm.moveInDate || new Date().toISOString(),
            leaseDuration: `${taApplicationForm.leaseDuration} months`,
            residents: taApplicationForm.residents || 1,
            status: 'submitted',
            appliedAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
            documents: [
                { name: 'Emirates ID', uploaded: true },
                { name: 'Passport Copy', uploaded: true },
                { name: 'Salary Certificate', uploaded: true },
                { name: 'Bank Statement', uploaded: true }
            ]
        };

        setTaApplications(prev => [newApplication, ...prev]);
        setTaShowApplicationModal(false);
        setTaSelectedProperty(null);
    };

    const taOpenApplicationDetail = (application) => {
        if (application) {
            setTaSelectedApplication(application);
        }
    };

    const taCloseApplicationDetail = () => {
        setTaSelectedApplication(null);
    };

    return (
        <div className="ta-page">
            {taSidebarOpen && (
                <div className="ta-sidebar-overlay" onClick={() => setTaSidebarOpen(false)} />
            )}

            <aside className={`ta-sidebar ${taSidebarOpen ? 'ta-sidebar--open' : ''}`}>
                <div className="ta-sidebar__inner">
                    <Link to="/" className="ta-sidebar__logo">
                        <div className="ta-sidebar__logo-icon"><span>م</span></div>
                        <div className="ta-sidebar__logo-text">
                            <span className="ta-sidebar__logo-title">Manazil</span>
                            <span className="ta-sidebar__logo-subtitle">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="ta-sidebar__nav">
                        <div className="ta-sidebar__nav-group">
                            <span className="ta-sidebar__nav-label">Main Menu</span>
                            {taNavItems.slice(0, 3).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTaActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`ta-sidebar__link ${taActiveTab === item.id ? 'ta-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="ta-sidebar__nav-group">
                            <span className="ta-sidebar__nav-label">My Rentals</span>
                            <button
                                onClick={() => {
                                    setTaActiveTab('applications');
                                    navigate('/tenant/applications');
                                }}
                                className={`ta-sidebar__link ${taActiveTab === 'applications' ? 'ta-sidebar__link--active' : ''}`}
                            >
                                <FileText size={20} />
                                <span>Applications</span>
                                {taStats.readyToApply > 0 && (
                                    <span className="ta-sidebar__badge ta-sidebar__badge--green">{taStats.readyToApply}</span>
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    setTaActiveTab('payments');
                                    navigate('/tenant/payments');
                                }}
                                className={`ta-sidebar__link ${taActiveTab === 'payments' ? 'ta-sidebar__link--active' : ''}`}
                            >
                                <CreditCard size={20} />
                                <span>Payments</span>
                            </button>
                        </div>

                        <div className="ta-sidebar__nav-group">
                            <span className="ta-sidebar__nav-label">Account</span>
                            {taNavItems.slice(5).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTaActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`ta-sidebar__link ${taActiveTab === item.id ? 'ta-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </nav>

                    <div className="ta-sidebar__user">
                        <div className="ta-sidebar__user-avatar"><User size={20} /></div>
                        <div className="ta-sidebar__user-info">
                            <span className="ta-sidebar__user-name">Aysha Al Awbathani</span>
                            <span className="ta-sidebar__user-role">Tenant</span>
                        </div>
                        <div className="ta-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="ta-main">
                <header className="ta-header">
                    <div className="ta-header__left">
                        <button className="ta-header__menu" onClick={() => setTaSidebarOpen(true)}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                        <div>
                            <h1 className="ta-header__title">My Applications</h1>
                            <p className="ta-header__subtitle">Track your rental applications</p>
                        </div>
                    </div>
                    <div className="ta-header__right">
                        <div className="ta-header__search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search applications..."
                                value={taSearchQuery}
                                onChange={(e) => setTaSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="ta-header__bell">
                            <Bell size={20} />
                            {taStats.readyToApply > 0 && (
                                <span className="ta-header__notif">{taStats.readyToApply}</span>
                            )}
                        </button>
                    </div>
                </header>

                <div className="ta-stats">
                    <div className="ta-stats__card ta-stats__card--unlock">
                        <div className="ta-stats__icon"><Unlock size={24} /></div>
                        <div className="ta-stats__info">
                            <span className="ta-stats__value">{taStats.readyToApply}</span>
                            <span className="ta-stats__label">Ready to Apply</span>
                        </div>
                    </div>

                    <div className="ta-stats__card ta-stats__card--approved">
                        <div className="ta-stats__icon"><CheckCircle size={24} /></div>
                        <div className="ta-stats__info">
                            <span className="ta-stats__value">{taStats.approved}</span>
                            <span className="ta-stats__label">Approved</span>
                        </div>
                    </div>
                    <div className="ta-stats__card ta-stats__card--total">
                        <div className="ta-stats__icon"><FileText size={24} /></div>
                        <div className="ta-stats__info">
                            <span className="ta-stats__value">{taStats.total}</span>
                            <span className="ta-stats__label">Total Applications</span>
                        </div>
                    </div>
                </div>

                {taUnlockedProperties.length > 0 && (
                    <section className="ta-section">
                        <div className="ta-section__header">
                            <div className="ta-section__title">
                                <Unlock size={20} />
                                <h2>Ready to Apply</h2>
                                <span className="ta-section__count">{taUnlockedProperties.length}</span>
                            </div>
                            <p className="ta-section__subtitle">Properties where the landlord has unlocked your application</p>
                        </div>

                        <div className="ta-unlocked-grid">
                            {taUnlockedProperties.map(item => (
                                <div key={item.id} className="ta-unlocked-card">
                                    <div className="ta-unlocked-card__image">
                                        <img src={item.property?.image || ''} alt={item.property?.title || 'Property'} />
                                        <div className="ta-unlocked-card__expires">
                                            <Clock size={14} />
                                            <span>{taDaysRemaining(item.expiresAt)} days left to apply</span>
                                        </div>
                                    </div>

                                    <div className="ta-unlocked-card__content">
                                        <h3 className="ta-unlocked-card__title">{item.property?.title || 'Property'}</h3>
                                        <p className="ta-unlocked-card__location">
                                            <MapPin size={14} /> {item.property?.location || 'Location'}
                                        </p>

                                        <div className="ta-unlocked-card__specs">
                                            <span><Bed size={14} /> {item.property?.bedrooms === 0 ? 'Studio' : `${item.property?.bedrooms || 0} Beds`}</span>
                                            <span><Bath size={14} /> {item.property?.bathrooms || 0} Bath</span>
                                            <span><Square size={14} /> {taFormatPrice(item.property?.area)} sqft</span>
                                        </div>

                                        <div className="ta-unlocked-card__price">
                                            AED {taFormatPrice(item.property?.price)}<span>/year</span>
                                        </div>

                                        {item.landlord && (
                                            <div className="ta-unlocked-card__landlord">
                                                <img src={item.landlord.avatar || ''} alt={item.landlord.name || 'Landlord'} />
                                                <div className="ta-unlocked-card__landlord-info">
                                                    <span className="ta-unlocked-card__landlord-name">
                                                        {item.landlord.name || 'Landlord'}
                                                        {item.landlord.verified && <CheckCircle size={12} />}
                                                    </span>
                                                    <span className="ta-unlocked-card__viewing-date">
                                                        Viewing completed {taFormatDate(item.viewingDate)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        <button
                                            className="ta-unlocked-card__btn"
                                            onClick={() => taOpenApplicationForm(item)}
                                        >
                                            <FileText size={18} />
                                            Apply Now
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <section className="ta-section">
                    <div className="ta-section__header">
                        <div className="ta-section__title">
                            <FileText size={20} />
                            <h2>My Applications</h2>
                            <span className="ta-section__count">{taApplications.length}</span>
                        </div>
                        <div className="ta-section__filters">
                            <div className="ta-filter-select">
                                <select
                                    value={taFilterStatus}
                                    onChange={(e) => setTaFilterStatus(e.target.value)}
                                >
                                    <option value="all">All Status</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                    <option value="more_info">Info Requested</option>
                                </select>
                                <ChevronDown size={16} />
                            </div>
                        </div>
                    </div>

                    {taFilteredApplications.length === 0 ? (
                        <div className="ta-empty">
                            <FileText size={48} />
                            <h3>No Applications Found</h3>
                            <p>
                                {taFilterStatus !== 'all'
                                    ? 'No applications match the selected filter.'
                                    : 'You haven\'t submitted any applications yet.'}
                            </p>
                        </div>
                    ) : (
                        <div className="ta-applications-list">
                            {taFilteredApplications.map(app => (
                                <div
                                    key={app.id}
                                    className={`ta-app-card ${taSelectedApplication?.id === app.id ? 'ta-app-card--selected' : ''}`}
                                    onClick={() => taOpenApplicationDetail(app)}
                                >
                                    <div className="ta-app-card__image">
                                        <img src={app.property?.image || ''} alt={app.property?.title || 'Property'} />
                                    </div>

                                    <div className="ta-app-card__content">
                                        <div className="ta-app-card__header">
                                            <h3 className="ta-app-card__title">{app.property?.title || 'Property'}</h3>
                                            <span className={`ta-app-card__status ${taGetStatusClass(app.status)}`}>
                                                {taGetStatusIcon(app.status)}
                                                {taGetStatusLabel(app.status)}
                                            </span>
                                        </div>

                                        <p className="ta-app-card__location">
                                            <MapPin size={14} /> {app.property?.location || 'Location'}
                                        </p>

                                        <div className="ta-app-card__details">
                                            <span><DollarSign size={14} /> AED {taFormatPrice(app.property?.price)}/yr</span>
                                            <span><Calendar size={14} /> Move-in: {taFormatDate(app.moveInDate)}</span>
                                            <span><Clock size={14} /> Applied {taTimeAgo(app.appliedAt)}</span>
                                        </div>

                                        {app.status === 'more_info' && (
                                            <div className="ta-app-card__alert">
                                                <AlertCircle size={14} />
                                                <span>Action required: Additional information requested</span>
                                            </div>
                                        )}

                                        {app.status === 'approved' && app.nextStep && (
                                            <div className="ta-app-card__next-step">
                                                <CheckCircle size={14} />
                                                <span>Next step: {app.nextStep}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="ta-app-card__arrow">
                                        <ChevronRight size={20} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {taSelectedApplication && (
                <div className="ta-modal-overlay" onClick={taCloseApplicationDetail}>
                    <div className="ta-modal ta-modal--detail" onClick={(e) => e.stopPropagation()}>
                        <div className="ta-modal__header">
                            <h2>Application Details</h2>
                            <button className="ta-modal__close" onClick={taCloseApplicationDetail}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="ta-modal__body">
                            <div className="ta-modal__property">
                                <img src={taSelectedApplication.property?.image || ''} alt={taSelectedApplication.property?.title || 'Property'} />
                                <div className="ta-modal__property-info">
                                    <h3>{taSelectedApplication.property?.title || 'Property'}</h3>
                                    <p><MapPin size={14} /> {taSelectedApplication.property?.location || 'Location'}</p>
                                    <div className="ta-modal__property-specs">
                                        <span><Bed size={14} /> {taSelectedApplication.property?.bedrooms === 0 ? 'Studio' : `${taSelectedApplication.property?.bedrooms || 0} Beds`}</span>
                                        <span><Bath size={14} /> {taSelectedApplication.property?.bathrooms || 0} Bath</span>
                                        <span><Square size={14} /> {taFormatPrice(taSelectedApplication.property?.area)} sqft</span>
                                    </div>
                                    <span className="ta-modal__property-price">AED {taFormatPrice(taSelectedApplication.property?.price)}/year</span>
                                </div>
                            </div>

                            <div className="ta-modal__section">
                                <h4>Application Status</h4>
                                <div className="ta-modal__status-card">
                                    <span className={`ta-modal__status-badge ${taGetStatusClass(taSelectedApplication.status)}`}>
                                        {taGetStatusIcon(taSelectedApplication.status)}
                                        {taGetStatusLabel(taSelectedApplication.status)}
                                    </span>
                                    <span className="ta-modal__status-date">
                                        Last updated {taTimeAgo(taSelectedApplication.lastUpdated)}
                                    </span>
                                </div>
                            </div>

                            {taSelectedApplication.status === 'more_info' && taSelectedApplication.infoRequested && (
                                <div className="ta-modal__section ta-modal__section--alert">
                                    <h4><AlertCircle size={16} /> Information Requested</h4>
                                    <p className="ta-modal__alert-text">{taSelectedApplication.infoRequested}</p>
                                    <button className="ta-modal__btn ta-modal__btn--upload">
                                        <Upload size={16} /> Upload Documents
                                    </button>
                                </div>
                            )}

                            {taSelectedApplication.status === 'rejected' && taSelectedApplication.rejectionReason && (
                                <div className="ta-modal__section ta-modal__section--rejected">
                                    <h4><XCircle size={16} /> Rejection Reason</h4>
                                    <p>{taSelectedApplication.rejectionReason}</p>
                                </div>
                            )}

                            {taSelectedApplication.status === 'approved' && (
                                <div className="ta-modal__section ta-modal__section--approved">
                                    <h4><CheckCircle size={16} /> Congratulations!</h4>
                                    <p>Your application has been approved. The landlord will contact you to proceed with the lease agreement.</p>
                                    {taSelectedApplication.nextStep && (
                                        <div className="ta-modal__next-step">
                                            <strong>Next Step:</strong> {taSelectedApplication.nextStep}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="ta-modal__section">
                                <h4><Calendar size={16} /> Application Details</h4>
                                <div className="ta-modal__details-grid">
                                    <div className="ta-modal__detail-item">
                                        <span className="ta-modal__detail-label">Rental Type</span>
                                        <span className="ta-modal__detail-value">{taSelectedApplication.rentalType || 'N/A'}</span>
                                    </div>
                                    <div className="ta-modal__detail-item">
                                        <span className="ta-modal__detail-label">Move-in Date</span>
                                        <span className="ta-modal__detail-value">{taFormatDate(taSelectedApplication.moveInDate)}</span>
                                    </div>
                                    <div className="ta-modal__detail-item">
                                        <span className="ta-modal__detail-label">Lease Duration</span>
                                        <span className="ta-modal__detail-value">{taSelectedApplication.leaseDuration || 'N/A'}</span>
                                    </div>
                                    <div className="ta-modal__detail-item">
                                        <span className="ta-modal__detail-label">Residents</span>
                                        <span className="ta-modal__detail-value">{taSelectedApplication.residents || 1} {(taSelectedApplication.residents || 1) === 1 ? 'person' : 'people'}</span>
                                    </div>
                                    <div className="ta-modal__detail-item">
                                        <span className="ta-modal__detail-label">Applied On</span>
                                        <span className="ta-modal__detail-value">{taFormatDate(taSelectedApplication.appliedAt)}</span>
                                    </div>
                                </div>
                            </div>

                            {taSelectedApplication.documents && taSelectedApplication.documents.length > 0 && (
                                <div className="ta-modal__section">
                                    <h4><FileText size={16} /> Submitted Documents</h4>
                                    <div className="ta-modal__documents">
                                        {taSelectedApplication.documents.map((doc, index) => (
                                            <div key={index} className={`ta-modal__doc ${doc.uploaded ? 'ta-modal__doc--uploaded' : 'ta-modal__doc--missing'}`}>
                                                <FileText size={16} />
                                                <span>{doc.name}</span>
                                                {doc.uploaded ? (
                                                    <CheckCircle size={14} className="ta-modal__doc-status" />
                                                ) : (
                                                    <span className="ta-modal__doc-missing">Missing</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {taSelectedApplication.landlord && (
                                <div className="ta-modal__section">
                                    <h4><User size={16} /> Landlord</h4>
                                    <div className="ta-modal__landlord">
                                        <img src={taSelectedApplication.landlord.avatar || ''} alt={taSelectedApplication.landlord.name || 'Landlord'} />
                                        <div className="ta-modal__landlord-info">
                                            <span className="ta-modal__landlord-name">
                                                {taSelectedApplication.landlord.name || 'Landlord'}
                                                {taSelectedApplication.landlord.verified && <CheckCircle size={12} />}
                                            </span>
                                        </div>
                                        <button className="ta-modal__btn ta-modal__btn--message">
                                            <MessageSquare size={16} /> Message
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {taShowApplicationModal && taSelectedProperty && (
                <div className="ta-modal-overlay" onClick={() => setTaShowApplicationModal(false)}>
                    <div className="ta-modal ta-modal--form" onClick={(e) => e.stopPropagation()}>
                        <div className="ta-modal__header">
                            <h2>Submit Application</h2>
                            <button className="ta-modal__close" onClick={() => setTaShowApplicationModal(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="ta-modal__body">
                            <div className="ta-modal__property ta-modal__property--compact">
                                <img src={taSelectedProperty.property?.image || ''} alt={taSelectedProperty.property?.title || 'Property'} />
                                <div className="ta-modal__property-info">
                                    <h3>{taSelectedProperty.property?.title || 'Property'}</h3>
                                    <p><MapPin size={14} /> {taSelectedProperty.property?.location || 'Location'}</p>
                                    <span className="ta-modal__property-price">AED {taFormatPrice(taSelectedProperty.property?.price)}/year</span>
                                </div>
                            </div>

                            <div className="ta-form">
                                <div className="ta-form__row">
                                    <div className="ta-form__field">
                                        <label>Rental Type</label>
                                        <select
                                            value={taApplicationForm.rentalType}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, rentalType: e.target.value }))}
                                        >
                                            {(taSelectedProperty.property?.rentalTypes || ['yearly']).map(type => (
                                                <option key={type} value={type}>
                                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="ta-form__field">
                                        <label>Lease Duration</label>
                                        <select
                                            value={taApplicationForm.leaseDuration}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, leaseDuration: e.target.value }))}
                                        >
                                            <option value="6">6 months</option>
                                            <option value="12">12 months</option>
                                            <option value="24">24 months</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="ta-form__row">
                                    <div className="ta-form__field">
                                        <label>Preferred Move-in Date</label>
                                        <input
                                            type="date"
                                            value={taApplicationForm.moveInDate}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, moveInDate: e.target.value }))}
                                        />
                                    </div>
                                    <div className="ta-form__field">
                                        <label>Number of Residents</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={taApplicationForm.residents}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, residents: parseInt(e.target.value) || 1 }))}
                                        />
                                    </div>
                                </div>

                                <div className="ta-form__section-title">
                                    <Briefcase size={16} /> Employment Information
                                </div>

                                <div className="ta-form__row">
                                    <div className="ta-form__field">
                                        <label>Employment Status</label>
                                        <select
                                            value={taApplicationForm.employmentStatus}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, employmentStatus: e.target.value }))}
                                        >
                                            <option value="">Select status</option>
                                            <option value="employed">Employed</option>
                                            <option value="self-employed">Self-Employed</option>
                                            <option value="business-owner">Business Owner</option>
                                            <option value="retired">Retired</option>
                                            <option value="student">Student</option>
                                        </select>
                                    </div>
                                    <div className="ta-form__field">
                                        <label>Monthly Income (AED)</label>
                                        <input
                                            type="number"
                                            placeholder="Enter amount"
                                            value={taApplicationForm.monthlyIncome}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, monthlyIncome: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="ta-form__row">
                                    <div className="ta-form__field">
                                        <label>Employer / Company Name</label>
                                        <input
                                            type="text"
                                            placeholder="Enter employer name"
                                            value={taApplicationForm.employer}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, employer: e.target.value }))}
                                        />
                                    </div>
                                    <div className="ta-form__field">
                                        <label>Position / Title</label>
                                        <input
                                            type="text"
                                            placeholder="Enter your position"
                                            value={taApplicationForm.position}
                                            onChange={(e) => setTaApplicationForm(prev => ({ ...prev, position: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="ta-form__section-title">
                                    <Upload size={16} /> Required Documents
                                </div>

                                <div className="ta-form__documents">
                                    <div className="ta-form__doc-item">
                                        <FileText size={16} />
                                        <span>Emirates ID Copy</span>
                                        <button type="button" className="ta-form__upload-btn"><Upload size={14} /> Upload</button>
                                    </div>
                                    <div className="ta-form__doc-item">
                                        <FileText size={16} />
                                        <span>Passport Copy</span>
                                        <button type="button" className="ta-form__upload-btn"><Upload size={14} /> Upload</button>
                                    </div>
                                    <div className="ta-form__doc-item">
                                        <FileText size={16} />
                                        <span>Salary Certificate</span>
                                        <button type="button" className="ta-form__upload-btn"><Upload size={14} /> Upload</button>
                                    </div>
                                    <div className="ta-form__doc-item">
                                        <FileText size={16} />
                                        <span>Bank Statement (3 months)</span>
                                        <button type="button" className="ta-form__upload-btn"><Upload size={14} /> Upload</button>
                                    </div>
                                </div>

                                <div className="ta-form__field ta-form__field--full">
                                    <label>Message to Landlord (Optional)</label>
                                    <textarea
                                        placeholder="Introduce yourself and explain why you're interested in this property..."
                                        rows={4}
                                        value={taApplicationForm.message}
                                        onChange={(e) => setTaApplicationForm(prev => ({ ...prev, message: e.target.value }))}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="ta-modal__footer">
                            <button
                                type="button"
                                className="ta-modal__btn ta-modal__btn--cancel"
                                onClick={() => setTaShowApplicationModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="ta-modal__btn ta-modal__btn--submit"
                                onClick={taHandleSubmitApplication}
                            >
                                <Send size={18} /> Submit Application
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantApplications;