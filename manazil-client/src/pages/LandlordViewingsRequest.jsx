import React, {useEffect, useState} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Users, MessageSquare, CreditCard, Star, BarChart3,
    User, Settings, LogOut, Bell, Search, Calendar, ChevronRight,
    Eye, Clock, CheckCircle, XCircle, MapPin, Bed, Bath, Square,
    Filter, ChevronDown, X, MessageCircle, Phone, Mail, Building2
} from 'lucide-react';
import '../css/LandlordViewingsRequest.css';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext';

const LandlordViewingRequests = () => {
    const navigate = useNavigate();
    const [vrActiveTab, setVrActiveTab] = useState('viewings');
    const [vrFilterStatus, setVrFilterStatus] = useState('all');
    const [vrSearchQuery, setVrSearchQuery] = useState('');
    const [vrSelectedRequest, setVrSelectedRequest] = useState(null);
    const [vrShowDetailModal, setVrShowDetailModal] = useState(false);
    const [vrLandlordResponse, setVrLandlordResponse] = useState('');
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(true);


    const vrStats = {
        totalProperties: 12,
        pendingViewings: 5,
        pendingApplications: 8,
        activeComplaints: 3
    };


    const [vrViewingRequests, setVrViewingRequests] = useState([]);

    useEffect(() => {
        const fetchViewings = async () => {
            setIsLoading(true);
            try {
                const response = await api.get('/landlords/viewings');
                if (response.data.success) {
                    setVrViewingRequests(response.data.viewings.map(v => ({
                        id: v.viewing_id,
                        tenant: {
                            id: v.tenant_user_id,
                            name: v.tenant_name || 'Tenant',
                            email: v.tenant_email || '',
                            phone: v.tenant_phone || '',
                            avatar: '',
                            verified: true
                        },
                        property: {
                            id: v.property_id,
                            title: v.property_title,
                            location: v.property_location,
                            image: v.property_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                            price: v.yearly_rate || 0,
                            bedrooms: v.bedrooms,
                            bathrooms: v.bathrooms,
                            area: v.area_sqft
                        },
                        preferredDate: v.scheduled_date?.split('T')[0],
                        preferredTime: 'Morning (9AM-12PM)',
                        message: '',
                        status: v.status === 'scheduled' ? 'pending' : v.status,
                        requestedAt: v.created_at,
                        applicationUnlocked: false
                    })));
                }
            } catch (err) {
                console.error('fetchViewings error:', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchViewings();
    }, []);

    const vrNavItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'viewings', icon: Calendar, label: 'Viewing Requests', path: '/landlord/viewings' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
    ];


    const vrFilteredRequests = vrViewingRequests.filter(request => {
        if (vrFilterStatus !== 'all' && request.status !== vrFilterStatus) return false;
        if (vrSearchQuery) {
            const query = vrSearchQuery.toLowerCase();
            return (
                request.tenant.name.toLowerCase().includes(query) ||
                request.property.title.toLowerCase().includes(query) ||
                request.property.location.toLowerCase().includes(query)
            );
        }
        return true;
    });


    const vrFormatPrice = (price) => new Intl.NumberFormat('en-AE').format(price);


    const vrFormatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-AE', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };


    const vrTimeAgo = (dateStr) => {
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


    const vrGetStatusClass = (status) => {
        switch (status) {
            case 'pending': return 'vr-status--pending';
            case 'confirmed': return 'vr-status--confirmed';
            case 'completed': return 'vr-status--completed';
            case 'cancelled': return 'vr-status--cancelled';
            default: return '';
        }
    };


    const vrOpenDetail = (request) => {
        setVrSelectedRequest(request);
        setVrLandlordResponse('');
        setVrShowDetailModal(true);
    };


    const vrCloseDetail = () => {
        setVrSelectedRequest(null);
        setVrLandlordResponse('');
        setVrShowDetailModal(false);
    };


    const vrHandleApprove = async (requestId) => {
        try {
            await api.put(`/landlords/viewings/${requestId}`, { status: 'confirmed' });
            setVrViewingRequests(prev => prev.map(req =>
                req.id === requestId
                    ? { ...req, status: 'confirmed', confirmedAt: new Date().toISOString() }
                    : req
            ));
            vrCloseDetail();
        } catch (err) {
            console.error('approveViewing error:', err);
        }
    };


    const vrHandleReject = async (requestId) => {
        try {
            await api.put(`/landlords/viewings/${requestId}`, { status: 'cancelled' });
            setVrViewingRequests(prev => prev.map(req =>
                req.id === requestId
                    ? { ...req, status: 'cancelled', cancelledAt: new Date().toISOString() }
                    : req
            ));
            vrCloseDetail();
        } catch (err) {
            console.error('rejectViewing error:', err);
        }
    };


    const vrHandleComplete = async (requestId) => {
        try {
            await api.put(`/landlords/viewings/${requestId}`, { status: 'completed' });
            setVrViewingRequests(prev => prev.map(req =>
                req.id === requestId
                    ? { ...req, status: 'completed', completedAt: new Date().toISOString() }
                    : req
            ));
            vrCloseDetail();
        } catch (err) {
            console.error('completeViewing error:', err);
        }
    };

    const vrHandleUnlockApplication= async (requestId) => {
        try {
            await api.put(`/landlords/viewings/${requestId}/unlock`);
        setVrViewingRequests(prev => prev.map(req =>
            req.id === requestId
                ? { ...req, applicationUnlocked: true, unlockedAt: new Date().toISOString() }
                : req
            ));
        vrCloseDetail(); //closrs modal after unlocking
        } catch (err) {
            console.error('unlockApplication error:', err);
        }
    };


    const vrCountByStatus = (status) => vrViewingRequests.filter(r => r.status === status).length;

    return (
        <div className="vr-page">
            <aside className="vr-sidebar">
                <div className="vr-sidebar__inner">
                    <Link to="/" className="vr-sidebar__logo">
                        <div className="vr-sidebar__logo-icon"><span>م</span></div>
                        <div className="vr-sidebar__logo-text">
                            <span className="vr-sidebar__logo-title">Manazil</span>
                            <span className="vr-sidebar__logo-subtitle">Landlord Portal</span>
                        </div>
                    </Link>

                    <nav className="vr-sidebar__nav">
                        {vrNavItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setVrActiveTab(item.id);
                                    navigate(item.path);
                                }}
                                className={`vr-sidebar__link ${vrActiveTab === item.id ? 'vr-sidebar__link--active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                                {item.id === 'viewings' && vrStats.pendingViewings > 0 && (
                                    <span className="vr-sidebar__badge vr-sidebar__badge--green">{vrStats.pendingViewings}</span>
                                )}
                                {item.id === 'applicants' && vrStats.pendingApplications > 0 && (
                                    <span className="vr-sidebar__badge vr-sidebar__badge--amber">{vrStats.pendingApplications}</span>
                                )}
                                {item.id === 'complaints' && vrStats.activeComplaints > 0 && (
                                    <span className="vr-sidebar__badge vr-sidebar__badge--red">{vrStats.activeComplaints}</span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="vr-sidebar__user">
                        <div className="vr-sidebar__user-avatar"><User size={20} /></div>
                        <div className="vr-sidebar__user-info">
                            <span className="vr-sidebar__user-name">{user?.full_name || 'Landlord'}</span>
                            <span className="vr-sidebar__user-role">Landlord</span>
                        </div>
                        <div className="vr-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>


            <main className="vr-main">
                <header className="vr-header">
                    <div className="vr-header__left">
                        <h1 className="vr-header__title">Viewing Requests</h1>
                        <p className="vr-header__subtitle">Manage property viewing appointments</p>
                    </div>
                    <div className="vr-header__right">
                        <div className="vr-header__search">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search requests..."
                                value={vrSearchQuery}
                                onChange={(e) => setVrSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="vr-header__bell">
                            <Bell size={20} />
                            {vrStats.pendingViewings > 0 && (
                                <span className="vr-header__notif">{vrStats.pendingViewings}</span>
                            )}
                        </button>
                    </div>
                </header>


                <div className="vr-stats">
                    <div className="vr-stats__card vr-stats__card--pending" onClick={() => setVrFilterStatus('pending')}>
                        <div className="vr-stats__icon"><Clock size={24} /></div>
                        <div className="vr-stats__info">
                            <span className="vr-stats__value">{vrCountByStatus('pending')}</span>
                            <span className="vr-stats__label">Pending</span>
                        </div>
                    </div>
                    <div className="vr-stats__card vr-stats__card--confirmed" onClick={() => setVrFilterStatus('confirmed')}>
                        <div className="vr-stats__icon"><CheckCircle size={24} /></div>
                        <div className="vr-stats__info">
                            <span className="vr-stats__value">{vrCountByStatus('confirmed')}</span>
                            <span className="vr-stats__label">Confirmed</span>
                        </div>
                    </div>
                    <div className="vr-stats__card vr-stats__card--completed" onClick={() => setVrFilterStatus('completed')}>
                        <div className="vr-stats__icon"><Eye size={24} /></div>
                        <div className="vr-stats__info">
                            <span className="vr-stats__value">{vrCountByStatus('completed')}</span>
                            <span className="vr-stats__label">Completed</span>
                        </div>
                    </div>
                    <div className="vr-stats__card vr-stats__card--cancelled" onClick={() => setVrFilterStatus('cancelled')}>
                        <div className="vr-stats__icon"><XCircle size={24} /></div>
                        <div className="vr-stats__info">
                            <span className="vr-stats__value">{vrCountByStatus('cancelled')}</span>
                            <span className="vr-stats__label">Cancelled</span>
                        </div>
                    </div>
                </div>

                <div className="vr-filters">
                    <div className="vr-filters__tabs">
                        <button
                            className={`vr-filters__tab ${vrFilterStatus === 'all' ? 'vr-filters__tab--active' : ''}`}
                            onClick={() => setVrFilterStatus('all')}
                        >
                            All Requests ({vrViewingRequests.length})
                        </button>
                        <button
                            className={`vr-filters__tab ${vrFilterStatus === 'pending' ? 'vr-filters__tab--active' : ''}`}
                            onClick={() => setVrFilterStatus('pending')}
                        >
                            Pending ({vrCountByStatus('pending')})
                        </button>
                        <button
                            className={`vr-filters__tab ${vrFilterStatus === 'confirmed' ? 'vr-filters__tab--active' : ''}`}
                            onClick={() => setVrFilterStatus('confirmed')}
                        >
                            Confirmed ({vrCountByStatus('confirmed')})
                        </button>
                        <button
                            className={`vr-filters__tab ${vrFilterStatus === 'completed' ? 'vr-filters__tab--active' : ''}`}
                            onClick={() => setVrFilterStatus('completed')}
                        >
                            Completed ({vrCountByStatus('completed')})
                        </button>
                    </div>
                </div>


                <div className="vr-content">
                    {vrFilteredRequests.length === 0 ? (
                        <div className="vr-empty">
                            <Calendar size={48} />
                            <h3>No Viewing Requests</h3>
                            <p>
                                {vrFilterStatus === 'all'
                                    ? 'You have no viewing requests yet.'
                                    : `No ${vrFilterStatus} viewing requests.`}
                            </p>
                        </div>
                    ) : (
                        <div className="vr-list">
                            {vrFilteredRequests.map(request => (
                                <div key={request.id} className="vr-card" onClick={() => vrOpenDetail(request)}>
                                    <div className="vr-card__property">
                                        <img src={request.property.image} alt={request.property.title} />
                                        <div className="vr-card__property-info">
                                            <h3>{request.property.title}</h3>
                                            <p><MapPin size={14} /> {request.property.location}</p>
                                            <div className="vr-card__specs">
                                                <span><Bed size={14} /> {request.property.bedrooms === 0 ? 'Studio' : `${request.property.bedrooms} Beds`}</span>
                                                <span><Bath size={14} /> {request.property.bathrooms} Bath</span>
                                                <span><Square size={14} /> {vrFormatPrice(request.property.area)} sqft</span>
                                            </div>
                                            <span className="vr-card__price">AED {vrFormatPrice(request.property.price)}/year</span>
                                        </div>
                                    </div>

                                    <div className="vr-card__divider"></div>

                                    <div className="vr-card__tenant">
                                        <img src={request.tenant.avatar} alt={request.tenant.name} />
                                        <div className="vr-card__tenant-info">
                                            <span className="vr-card__tenant-name">
                                                {request.tenant.name}
                                                {request.tenant.verified && <CheckCircle size={14} />}
                                            </span>
                                            <span className="vr-card__tenant-contact">{request.tenant.phone}</span>
                                        </div>
                                    </div>

                                    <div className="vr-card__schedule">
                                        <div className="vr-card__date">
                                            <Calendar size={16} />
                                            <span>{vrFormatDate(request.preferredDate)}</span>
                                        </div>
                                        <div className="vr-card__time">
                                            <Clock size={16} />
                                            <span>{request.preferredTime}</span>
                                        </div>
                                    </div>

                                    {request.message && (
                                        <div className="vr-card__message">
                                            <p>"{request.message.length > 100 ? request.message.substring(0, 100) + '...' : request.message}"</p>
                                        </div>
                                    )}

                                    <div className="vr-card__footer">
                                        <span className={`vr-card__status ${vrGetStatusClass(request.status)}`}>
                                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                        </span>
                                        <span className="vr-card__time-ago">{vrTimeAgo(request.requestedAt)}</span>
                                    </div>

                                    {request.status === 'pending' && (
                                        <div className="vr-card__actions">
                                            <button
                                                className="vr-card__btn vr-card__btn--approve"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    vrOpenDetail(request);
                                                }}
                                            >
                                                <CheckCircle size={16} /> Review & Approve
                                            </button>
                                        </div>
                                    )}

                                    {request.status === 'confirmed' && !request.applicationUnlocked && (
                                        <div className="vr-card__actions">
                                            <button
                                                className="vr-card__btn vr-card__btn--complete"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    vrHandleUnlockApplication(request.id);
                                                }}
                                            >
                                                <Users size={16} /> Unlock Application
                                            </button>
                                        </div>
                                    )}
                                    {request.status === 'completed' && request.applicationUnlocked && (
                                        <div className="vr-card__unlocked">
                                            <CheckCircle size={14} />
                                            <span>Application Unlocked</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>


            {vrShowDetailModal && vrSelectedRequest && (
                <div className="vr-modal-overlay" onClick={vrCloseDetail}>
                    <div className="vr-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="vr-modal__header">
                            <h2>Viewing Request Details</h2>
                            <button className="vr-modal__close" onClick={vrCloseDetail}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="vr-modal__body">

                            <div className="vr-modal__section">
                                <h3><Building2 size={18} /> Property</h3>
                                <div className="vr-modal__property">
                                    <img src={vrSelectedRequest.property.image} alt={vrSelectedRequest.property.title} />
                                    <div className="vr-modal__property-info">
                                        <h4>{vrSelectedRequest.property.title}</h4>
                                        <p><MapPin size={14} /> {vrSelectedRequest.property.location}</p>
                                        <div className="vr-modal__property-specs">
                                            <span><Bed size={14} /> {vrSelectedRequest.property.bedrooms === 0 ? 'Studio' : `${vrSelectedRequest.property.bedrooms} Beds`}</span>
                                            <span><Bath size={14} /> {vrSelectedRequest.property.bathrooms} Bath</span>
                                            <span><Square size={14} /> {vrFormatPrice(vrSelectedRequest.property.area)} sqft</span>
                                        </div>
                                        <span className="vr-modal__property-price">AED {vrFormatPrice(vrSelectedRequest.property.price)}/year</span>
                                    </div>
                                </div>
                            </div>


                            <div className="vr-modal__section">
                                <h3><User size={18} /> Tenant Information</h3>
                                <div className="vr-modal__tenant">
                                    <img src={vrSelectedRequest.tenant.avatar} alt={vrSelectedRequest.tenant.name} />
                                    <div className="vr-modal__tenant-info">
                                        <span className="vr-modal__tenant-name">
                                            {vrSelectedRequest.tenant.name}
                                            {vrSelectedRequest.tenant.verified && (
                                                <span className="vr-modal__verified"><CheckCircle size={14} /> Verified</span>
                                            )}
                                        </span>
                                        <div className="vr-modal__tenant-contacts">
                                            <a href={`mailto:${vrSelectedRequest.tenant.email}`}>
                                                <Mail size={14} /> {vrSelectedRequest.tenant.email}
                                            </a>
                                            <a href={`tel:${vrSelectedRequest.tenant.phone}`}>
                                                <Phone size={14} /> {vrSelectedRequest.tenant.phone}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className="vr-modal__section">
                                <h3><Calendar size={18} /> Requested Schedule</h3>
                                <div className="vr-modal__schedule">
                                    <div className="vr-modal__schedule-item">
                                        <span className="vr-modal__schedule-label">Date</span>
                                        <span className="vr-modal__schedule-value">{vrFormatDate(vrSelectedRequest.preferredDate)}</span>
                                    </div>
                                    <div className="vr-modal__schedule-item">
                                        <span className="vr-modal__schedule-label">Time Slot</span>
                                        <span className="vr-modal__schedule-value">{vrSelectedRequest.preferredTime}</span>
                                    </div>
                                    <div className="vr-modal__schedule-item">
                                        <span className="vr-modal__schedule-label">Requested</span>
                                        <span className="vr-modal__schedule-value">{vrTimeAgo(vrSelectedRequest.requestedAt)}</span>
                                    </div>
                                    <div className="vr-modal__schedule-item">
                                        <span className="vr-modal__schedule-label">Status</span>
                                        <span className={`vr-modal__status ${vrGetStatusClass(vrSelectedRequest.status)}`}>
                                            {vrSelectedRequest.status.charAt(0).toUpperCase() + vrSelectedRequest.status.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            </div>


                            {vrSelectedRequest.message && (
                                <div className="vr-modal__section">
                                    <h3><MessageCircle size={18} /> Message from Tenant</h3>
                                    <div className="vr-modal__message">
                                        <p>{vrSelectedRequest.message}</p>
                                    </div>
                                </div>
                            )}


                            {vrSelectedRequest.landlordResponse && vrSelectedRequest.status !== 'pending' && (
                                <div className="vr-modal__section">
                                    <h3><MessageCircle size={18} /> Your Response</h3>
                                    <div className="vr-modal__response">
                                        <p>{vrSelectedRequest.landlordResponse}</p>
                                    </div>
                                </div>
                            )}


                            {vrSelectedRequest.status === 'pending' && (
                                <div className="vr-modal__section">
                                    <h3><MessageCircle size={18} /> Your Response (Optional)</h3>
                                    <textarea
                                        className="vr-modal__textarea"
                                        placeholder="Add a message for the tenant (e.g., meeting point, what to bring, etc.)..."
                                        value={vrLandlordResponse}
                                        onChange={(e) => setVrLandlordResponse(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            )}
                        </div>


                        {vrSelectedRequest.status === 'pending' && (
                            <div className="vr-modal__actions">
                                <button
                                    className="vr-modal__btn vr-modal__btn--reject"
                                    onClick={() => vrHandleReject(vrSelectedRequest.id)}
                                >
                                    <XCircle size={18} /> Decline Request
                                </button>
                                <button
                                    className="vr-modal__btn vr-modal__btn--approve"
                                    onClick={() => vrHandleApprove(vrSelectedRequest.id)}
                                >
                                    <CheckCircle size={18} /> Approve Viewing
                                </button>
                            </div>
                        )}

                        {vrSelectedRequest.status === 'confirmed' && (
                            <div className="vr-modal__actions">
                                <button
                                    className="vr-modal__btn vr-modal__btn--message"
                                    onClick={() => navigate(`/landlord/messages/${vrSelectedRequest.tenant.id}`)}
                                >
                                    <MessageCircle size={18} /> Message Tenant
                                </button>
                                <button
                                    className="vr-modal__btn vr-modal__btn--complete"
                                    onClick={() => {
                                        vrHandleComplete(vrSelectedRequest.id);
                                        vrCloseDetail();
                                    }}
                                >
                                    <CheckCircle size={18} /> Mark as Completed
                                </button>
                            </div>
                        )}

                        {vrSelectedRequest.status === 'completed' && !vrSelectedRequest.applicationUnlocked && (
                            <div className="vr-modal__actions">
                                <button
                                    className="vr-modal__btn vr-modal__btn--unlock"
                                    onClick={() => vrHandleUnlockApplication(vrSelectedRequest.id)}
                                >
                                    <Users size={18} /> Unlock Application for Tenant
                                </button>
                            </div>
                        )}

                        {vrSelectedRequest.status === 'completed' && vrSelectedRequest.applicationUnlocked && (
                            <div className="vr-modal__actions">
                                <div className="vr-modal__unlocked-badge">
                                    <CheckCircle size={18} />
                                    <span>Application Unlocked - Tenant can now apply</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandlordViewingRequests;
