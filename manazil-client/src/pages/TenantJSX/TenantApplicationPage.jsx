import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Search, Heart, FileText, CreditCard, MessageSquare,
    Settings, HelpCircle, User, LogOut, Bell, MapPin, Bed, Bath,
    Square, Calendar, Clock, CheckCircle, XCircle, AlertCircle,
    ChevronRight, X, Upload, Briefcase, DollarSign,
    Send, Unlock, ChevronDown
} from 'lucide-react';
import '../../css/TenantCSS/TenantApplicationPage.css';
import api from '../../api/axiosClient.js';
import Avatar from '../../components/Avatar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { loginRedirect } from '../../api/session.js';
import TenantSidebar from './TenantSidebar.jsx';


const taMapViewing = (v) => ({
    id: v.viewing_id,
    status: v.status,
    date: v.scheduled_date,
    landlordName: v.landlord_name,
    property: {
        id: v.property_id,
        title: v.property_title,
        location: v.property_location,
        image: v.property_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'
    }
});

const TA_VIEWING_STATUS = {
    scheduled: { label: 'Requested', className: 'ta-status--submitted', note: 'Waiting for the landlord to confirm' },
    confirmed: { label: 'Confirmed', className: 'ta-status--approved', note: 'The landlord has confirmed this viewing' },
    completed: { label: 'Viewed', className: 'ta-status--info', note: 'Waiting for the landlord to open your application' },
    cancelled: { label: 'Cancelled', className: 'ta-status--rejected', note: 'This viewing was cancelled' }
};

const TenantApplications = () => {
    const navigate = useNavigate();
    const [taFilterStatus, setTaFilterStatus] = useState('all');
    const [taSearchQuery, setTaSearchQuery] = useState('');
    const [taSelectedApplication, setTaSelectedApplication] = useState(null);
    const [taShowApplicationModal, setTaShowApplicationModal] = useState(false);
    const [taSelectedProperty, setTaSelectedProperty] = useState(null);
    const [taSidebarOpen, setTaSidebarOpen] = useState(false);
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [taApplications, setTaApplications] = useState([]);
    const [fetchError, setFetchError] = useState('');
    const [taUnlockedProperties, setTaUnlockedProperties] = useState([]);
    const [taViewings, setTaViewings] = useState([]);
    const [taCancelViewingId, setTaCancelViewingId] = useState(null);
    const [taViewingError, setTaViewingError] = useState('');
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

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate(loginRedirect());
            return;
        }


        const fetchApplications = async () => {
            try {
                const [unlockedResult, appsResult, viewingsResult] = await Promise.allSettled([
                    api.get('/tenants/unlocked-viewings'),
                    api.get('/tenants/applications'),
                    api.get('/tenants/viewings')
                ]);

                if (viewingsResult.status === 'fulfilled' && viewingsResult.value.data.success) {
                    setTaViewings(viewingsResult.value.data.viewings.map(taMapViewing));
                }

                if (unlockedResult.status === 'fulfilled' && unlockedResult.value.data.success) {
                    setTaUnlockedProperties(unlockedResult.value.data.viewings.map(v => ({
                        id: v.viewing_id,
                        property: {
                            id: v.property_id,
                            title: v.property_title,
                            location: v.property_location,
                            image: v.property_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            price: v.yearly_rate || 0,
                            bedrooms: v.bedrooms,
                            bathrooms: v.bathrooms,
                            area: v.area_sqft,
                            rentalTypes: v.rental_types || ['yearly']
                        },
                        landlord: {
                            id: v.landlord_user_id,
                            name: v.landlord_name,
                            phone: v.landlord_phone,
                            verified: true
                        },
                        viewingDate: v.scheduled_date
                    })));
                }

                if (appsResult.status === 'fulfilled' && appsResult.value.data.success) {
                    setTaApplications((appsResult.value.data.applications || []).map(app => ({
                        id: app.application_id,
                        property: {
                            id: app.property_id,
                            title: app.property_title,
                            location: app.property_location,
                            image: app.primary_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            price: app.yearly_rate || app.monthly_rate * 12 || 0,
                            bedrooms: app.bedrooms,
                            bathrooms: app.bathrooms,
                            area: app.area_sqft
                        },
                        landlord: {
                            name: app.landlord_name,
                            phone: app.landlord_phone,
                            verified: true
                        },
                        rentalType: app.requested_rental_type,
                        moveInDate: app.requested_start_date,
                        status: app.status,
                        appliedAt: app.submitted_at,
                        lastUpdated: app.submitted_at
                    })));
                }
            } catch (err) {
                console.error('fetchApplications error:', err);
                setFetchError('Failed to load applications.');
            } finally {
                setIsPageLoading(false);
            }
        };
        fetchApplications();
    }, [isAuthenticated, authLoading, navigate]);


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


    const taHandleCancelViewing = async (viewingId) => {
        if (taCancelViewingId !== viewingId) {
            setTaCancelViewingId(viewingId);
            setTaViewingError('');
            return;
        }
        try {
            await api.put(`/tenants/viewings/${viewingId}/cancel`);
            setTaViewings(prev => prev.map(v => v.id === viewingId ? { ...v, status: 'cancelled' } : v));
        } catch (err) {
            setTaViewingError(err.response?.data?.message || 'Could not cancel the viewing. Please try again.');
        } finally {
            setTaCancelViewingId(null);
        }
    };

    const taLocalDate = (offsetDays = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const taViewingTime = (dateStr) => {
        const d = new Date(dateStr);
        return `${taFormatDate(dateStr)}, ${d.getHours() < 12 ? 'morning' : 'afternoon'}`;
    };

    const taStats = {
        upcomingViewings: taViewings.filter(v => v.status === 'scheduled' || v.status === 'confirmed').length,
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


    const taHandleSubmitApplication = async () => {
        if (!taSelectedProperty) return;
        if (!taApplicationForm.moveInDate) {
            alert('Please choose your preferred move-in date.');
            return;
        }

        const endDate = new Date(taApplicationForm.moveInDate);
        endDate.setUTCMonth(endDate.getUTCMonth() + (parseInt(taApplicationForm.leaseDuration) || 12));

        try {
            const response = await api.post('/tenants/applications', {
                property_id: taSelectedProperty.property?.id,
                landlord_user_id: taSelectedProperty.landlord?.id,
                requested_rental_type: taApplicationForm.rentalType,
                requested_start_date: taApplicationForm.moveInDate,
                requested_end_date: endDate.toISOString().split('T')[0],
                additional_comments: taApplicationForm.message,
                employment_status: taApplicationForm.employmentStatus,
                employer: taApplicationForm.employer,
                position: taApplicationForm.position,
                monthly_income: taApplicationForm.monthlyIncome,
                number_of_residents: taApplicationForm.residents
            });
            if (response.data.success) {
                setTaShowApplicationModal(false);
                setTaSelectedProperty(null);
                const [appsRes, unlockedRes] = await Promise.all([
                    api.get('/tenants/applications'),
                    api.get('/tenants/unlocked-viewings')
                ]);
                if (appsRes.data.success)
                    setTaApplications((appsRes.data.applications || []).map(app => ({
                        id: app.application_id,
                        property: {
                            id: app.property_id,
                            title: app.property_title,
                            location: app.property_location,
                            image: app.primary_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            price: app.yearly_rate || app.monthly_rate * 12 || 0,
                            bedrooms: app.bedrooms,
                            bathrooms: app.bathrooms,
                            area: app.area_sqft
                        },
                        landlord: { name: app.landlord_name, phone: app.landlord_phone, verified: true },
                        rentalType: app.requested_rental_type,
                        moveInDate: app.requested_start_date,
                        status: app.status,
                        appliedAt: app.submitted_at,
                        lastUpdated: app.submitted_at
                    })));
                if (unlockedRes.data.success)
                    setTaUnlockedProperties((unlockedRes.data.viewings || []).map(v => ({
                        id: v.viewing_id,
                        property: {
                            id: v.property_id,
                            title: v.property_title,
                            location: v.property_location,
                            image: v.property_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            price: v.yearly_rate || 0,
                            bedrooms: v.bedrooms,
                            bathrooms: v.bathrooms,
                            area: v.area_sqft,
                            rentalTypes: v.rental_types || ['yearly']
                        },
                        landlord: { id: v.landlord_user_id, name: v.landlord_name, phone: v.landlord_phone, verified: true },
                        viewingDate: v.scheduled_date
                    })));
            }
        } catch (err) {
            console.error('submitApplication error:', err);
            alert(err.response?.data?.message || 'Could not submit your application. Please try again.');
        }
    };


    const taOpenApplicationDetail = (application) => {
        if (application) {
            setTaSelectedApplication(application);
        }
    };

    const taCloseApplicationDetail = () => {
        setTaSelectedApplication(null);
    };


if (isPageLoading) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            Loading applications...
        </div>
    );
}
return (
        <div className="ta-page">
            <TenantSidebar
                isOpen={taSidebarOpen}
                onClose={() => setTaSidebarOpen(false)}
            />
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
                            <p className="ta-header__subtitle">Track your viewings and rental applications</p>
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

                    </div>
                </header>

                <div className="ta-stats">
                    <div className="ta-stats__card ta-stats__card--review">
                        <div className="ta-stats__icon"><Calendar size={24} /></div>
                        <div className="ta-stats__info">
                            <span className="ta-stats__value">{taStats.upcomingViewings}</span>
                            <span className="ta-stats__label">Upcoming Viewings</span>
                        </div>
                    </div>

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

                {taViewings.length > 0 && (
                    <section className="ta-section">
                        <div className="ta-section__header">
                            <div className="ta-section__title">
                                <Calendar size={20} />
                                <h2>Viewing Requests</h2>
                                <span className="ta-section__count">{taViewings.length}</span>
                            </div>
                            <p className="ta-section__subtitle">Viewings you've asked for and where they stand</p>
                        </div>
                        {taViewingError && <div className="ta-viewing-error">{taViewingError}</div>}
                        <div className="ta-applications-list">
                            {taViewings.map(viewing => {
                                const info = TA_VIEWING_STATUS[viewing.status] || TA_VIEWING_STATUS.scheduled;
                                const canCancel = viewing.status === 'scheduled' || viewing.status === 'confirmed';
                                return (
                                    <div key={viewing.id} className="ta-app-card ta-app-card--static">
                                        <div className="ta-app-card__image">
                                            <img src={viewing.property.image} alt={viewing.property.title} />
                                        </div>
                                        <div className="ta-app-card__content">
                                            <div className="ta-app-card__header">
                                                <h3 className="ta-app-card__title">{viewing.property.title}</h3>
                                                <span className={`ta-app-card__status ${info.className}`}>{info.label}</span>
                                            </div>
                                            <p className="ta-app-card__location">
                                                <MapPin size={14} /> {viewing.property.location}
                                            </p>
                                            <div className="ta-app-card__details">
                                                <span><Calendar size={14} /> {taViewingTime(viewing.date)}</span>
                                                <span><Clock size={14} /> {info.note}</span>
                                            </div>
                                        </div>
                                        {canCancel && (
                                            <div className="ta-viewing-actions">
                                                {taCancelViewingId === viewing.id && (
                                                    <button className="ta-viewing-btn" onClick={() => setTaCancelViewingId(null)}>Keep</button>
                                                )}
                                                <button
                                                    className="ta-viewing-btn ta-viewing-btn--danger"
                                                    onClick={() => taHandleCancelViewing(viewing.id)}
                                                >
                                                    {taCancelViewingId === viewing.id ? 'Confirm Cancel' : 'Cancel Viewing'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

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
                                                <Avatar src={item.landlord.avatar} name={item.landlord.name} size={36} />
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


                            {taSelectedApplication.landlord && (
                                <div className="ta-modal__section">
                                    <h4><User size={16} /> Landlord</h4>
                                    <div className="ta-modal__landlord">
                                        <Avatar src={taSelectedApplication.landlord.avatar} name={taSelectedApplication.landlord.name} size={40} />
                                        <div className="ta-modal__landlord-info">
                                            <span className="ta-modal__landlord-name">
                                                {taSelectedApplication.landlord.name || 'Landlord'}
                                                {taSelectedApplication.landlord.verified && <CheckCircle size={12} />}
                                            </span>
                                        </div>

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
                                            min={taLocalDate()}
                                            max={taLocalDate(365)}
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