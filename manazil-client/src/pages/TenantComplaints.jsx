import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search, Heart, Home, FileText, CreditCard, MessageSquare,
    Settings, LogOut, User, Bell, ChevronDown, X, Calendar,
    Phone, Mail, Clock, CheckCircle, Send, Plus,
    Building2, MapPin, AlertCircle, FileSignature,
    Camera, Upload, Trash2, Eye, CheckCheck, AlertTriangle
} from 'lucide-react';
import "../css/TenantComplaints.css";
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext';

const TenantComplaints = () => {
    const navigate = useNavigate();
    const [tcActiveTab, setTcActiveTab] = useState('complaints');
    const [tcFilterStatus, setTcFilterStatus] = useState('all');
    const [tcSearchQuery, setTcSearchQuery] = useState('');
    const [tcSelectedComplaint, setTcSelectedComplaint] = useState(null);
    const [tcShowCreateModal, setTcShowCreateModal] = useState(false);
    const [tcNewMessage, setTcNewMessage] = useState('');
    const [tcSidebarOpen, setTcSidebarOpen] = useState(false);
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [tcComplaints, setTcComplaints] = useState([]);
    const [tcActiveLease, setTcActiveLease] = useState(null);
    const [tcComplaintForm, setTcComplaintForm] = useState({
        propertyId: '',
        category: '',
        issue: '',
        description: '',
        images: []
    });


    const tcNavItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
        { id: 'properties', icon: Building2, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'saved', icon: Heart, label: 'Saved', path: '/tenant/saved' },
        { id: 'applications', icon: FileText, label: 'Applications', path: '/tenant/applications' },
        { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments' },
        { id: 'complaints', icon: MessageSquare, label: 'Report Issue', path: '/tenant/complaints' }
    ];


    const tcCategories = [
        { id: 'HVAC', label: 'HVAC / Air Conditioning' },
        { id: 'Plumbing', label: 'Plumbing' },
        { id: 'Electrical', label: 'Electrical' },
        { id: 'Appliance', label: 'Appliances' },
        { id: 'Doors/Windows', label: 'Doors/Windows' },
        { id: 'Flooring', label: 'Flooring' },
        { id: 'Painting', label: 'Painting' },
        { id: 'Security', label: 'Security' },
        { id: 'other', label: 'Other' }
    ];

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate('/tenant/login');
            return;
        }
        const fetchData = async () => {
            setIsPageLoading(true);
            try {
                const [complaintsRes, leaseRes] = await Promise.all([
                    api.get('/tenants/complaints'),
                    api.get('/tenants/lease')
                ]);

                if (complaintsRes.data.success) {
                    setTcComplaints(complaintsRes.data.complaints.map(c => ({
                        id: c.request_id,
                        category: c.category,
                        issue: c.title,
                        description: c.description,
                        status: c.status === 'in_progress' ? 'in-progress' : c.status,
                        priority: c.priority?.toLowerCase() || 'medium',
                        submittedOn: c.created_at,
                        submittedTime: new Date(c.created_at).toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
                        resolvedOn: c.status === 'resolved' ? c.updated_at : null,
                        images: [],
                        landlord: {
                            name: c.landlord_name || 'Landlord',
                            phone: c.landlord_phone || '',
                            email: c.landlord_email || ''
                        },
                        property: {
                            title: c.property_title,
                            location: c.property_location
                        },
                        notes: (c.messages || []).map(m => ({
                            id: m.message_id,
                            text: m.message_text,
                            date: new Date(m.created_at).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' }),
                            time: new Date(m.created_at).toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
                            by: m.sender_role,
                            byName: m.sender_name || (m.sender_role === 'tenant' ? 'You' : 'Landlord')
                        }))
                    })));
                }

                if (leaseRes.data.success && leaseRes.data.active?.length > 0) {
                    const lease = leaseRes.data.active[0];
                    setTcActiveLease({
                        id: lease.lease_id,
                        property_id: lease.property_id,
                        title: lease.property_title,
                        location: lease.property_location,
                        image: lease.property_image || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                        landlord_user_id: lease.landlord_user_id,
                        landlord: {
                            name: lease.landlord_name,
                            phone: lease.landlord_phone || '',
                            email: lease.landlord_email || ''
                        }
                    });
                }
            } catch (err) {
                console.error('fetchData error:', err);
            } finally {
                setIsPageLoading(false);
            }
        };
        fetchData();
    }, [isAuthenticated, authLoading, navigate]);


    const tcFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const tcGetStatusClass = (status) => {
        const classes = {
            'in-progress': 'tc-status--progress',
            'resolved': 'tc-status--resolved'
        };
        return classes[status] || '';
    };

    const tcGetStatusLabel = (status) => {
        const labels = {
            'in-progress':  'In Progress', 'resolved': 'Resolved' };
        return labels[status] || status;
    };

    const tcGetStatusIcon = (status) => {
        const icons = {
            'in-progress': <Clock size={14} />,
            'resolved': <CheckCircle size={14} />
        };
        return icons[status] || null;
    };


    const tcGetPriorityClass = (priority) => {
        const classes = {
            'high': 'tc-priority--high',
            'medium': 'tc-priority--medium',
            'low': 'tc-priority--low'
        };
        return classes[priority] || '';
    };

    const tcFilteredComplaints = tcComplaints.filter(complaint => {
        if (tcFilterStatus !== 'all' && complaint.status !== tcFilterStatus) return false;
        if (tcSearchQuery) {
            const query = tcSearchQuery.toLowerCase();
            return (
                complaint.issue.toLowerCase().includes(query) ||
                complaint.category.toLowerCase().includes(query) ||
                complaint.description.toLowerCase().includes(query)
            );
        }
        return true;
    });


    const tcStats = {
        total: tcComplaints.length,
        inProgress: tcComplaints.filter(c => c.status === 'in-progress').length,
        resolved: tcComplaints.filter(c => c.status === 'resolved').length
    };

    const tcHandleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        const newImages = files.map(file => URL.createObjectURL(file));
        setTcComplaintForm(prev => ({
            ...prev,
            images: [...prev.images, ...newImages].slice(0, 5)
        }));
    };

    const tcRemoveImage = (index) => {
        setTcComplaintForm(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const tcHandleSubmitComplaint = async () => {
        console.log('submitting:', {
            property_id: tcActiveLease.property_id,
            landlord_user_id: tcActiveLease.landlord_user_id,
            lease_id: tcActiveLease.id,
            category: tcComplaintForm.category,
            title: tcComplaintForm.issue,
            description: tcComplaintForm.description
        });

        if (!tcComplaintForm.category || !tcComplaintForm.issue || !tcComplaintForm.description) {
            alert('Please fill in all required fields');
            return;
        }
        if (!tcActiveLease) {
            alert('You need an active lease to report an issue.');
            return;
        }
        try {
            const response = await api.post('/tenants/complaints', {
                property_id: tcActiveLease.property_id,
                landlord_user_id: tcActiveLease.landlord_user_id,
                lease_id: tcActiveLease.id,
                category: tcComplaintForm.category,
                title: tcComplaintForm.issue,
                description: tcComplaintForm.description,
                priority: 'MEDIUM'
            });
            if (response.data.success) {
                setTcShowCreateModal(false);
                setTcComplaintForm({ propertyId: '', category: '', issue: '', description: '', images: [] });
                const refresh = await api.get('/tenants/complaints');
                if (refresh.data.success) {
                    setTcComplaints(refresh.data.complaints.map(c => ({
                        id: c.request_id,
                        category: c.category,
                        issue: c.title,
                        description: c.description,
                        status: c.status === 'in_progress' ? 'in-progress' : c.status,
                        priority: c.priority?.toLowerCase() || 'medium',
                        submittedOn: c.created_at,
                        submittedTime: new Date(c.created_at).toLocaleTimeString('en-AE', {
                            hour: '2-digit',
                            minute: '2-digit'
                        }),
                        resolvedOn: c.status === 'resolved' ? c.updated_at : null,
                        images: [],
                        landlord: {
                            name: c.landlord_name || 'Landlord',
                            phone: c.landlord_phone || '',
                            email: c.landlord_email || ''
                        },
                        property: {title: c.property_title, location: c.property_location},
                        notes: (c.messages || []).map(m => ({
                            id: m.message_id,
                            text: m.message_text,
                            date: new Date(m.created_at).toLocaleDateString('en-AE', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                            }),
                            time: new Date(m.created_at).toLocaleTimeString('en-AE', {
                                hour: '2-digit',
                                minute: '2-digit'
                            }),
                            by: m.sender_role,
                            byName: m.sender_name || (m.sender_role === 'tenant' ? 'You' : 'Landlord')
                        }))
                    })));
                }
            }
        } catch (err) {
            console.error('createComplaint error:', err);
        }
    };

    const tcHandleSendMessage = async () => {
        if (!tcNewMessage.trim() || !tcSelectedComplaint) return;
        try{
            const response = await api.post(`/tenants/complaints/${tcSelectedComplaint.id}/messages`, {
                message_text: tcNewMessage
            });
     if (response.data.success) {
        const newNote = {
            id: response.data.message.message_id,
            text: tcNewMessage,
            date: new Date().toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' }),
            time: new Date().toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
            by: 'tenant',
            byName: user?.full_name || 'You'
        };
        setTcComplaints(prev => prev.map(c =>
            c.id === tcSelectedComplaint.id
                ? { ...c, notes: [...c.notes, newNote] }
                : c
        ));
         setTcSelectedComplaint(prev => ({ ...prev, notes: [...prev.notes, newNote] }));
         setTcNewMessage('');
     }
        } catch (err) {
            console.error('sendMessage error:', err);
        }
    };


    if (isPageLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
                Loading...
            </div>
        );
    }

    return (
        <div className="tc-page">

            {tcSidebarOpen && (
                <div className="tc-sidebar-overlay" onClick={() => setTcSidebarOpen(false)} />
            )}

            <aside className={`tc-sidebar ${tcSidebarOpen ? 'tc-sidebar--open' : ''}`}>
                <div className="tc-sidebar__inner">
                    <Link to="/" className="tc-sidebar__logo">
                        <div className="tc-sidebar__logo-icon"><span>م</span></div>
                        <div className="tc-sidebar__logo-text">
                            <span className="tc-sidebar__logo-title">Manazil</span>
                            <span className="tc-sidebar__logo-subtitle">Find Your Home</span>
                        </div>
                    </Link>

                    <nav className="tc-sidebar__nav">
                        <div className="tc-sidebar__nav-group">
                            <span className="tc-sidebar__nav-label">Main Menu</span>
                            {tcNavItems.slice(0, 4).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTcActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`tc-sidebar__link ${tcActiveTab === item.id ? 'tc-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="tc-sidebar__nav-group">
                            <span className="tc-sidebar__nav-label">My Rentals</span>
                            {tcNavItems.slice(4).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setTcActiveTab(item.id);
                                        navigate(item.path);
                                    }}
                                    className={`tc-sidebar__link ${tcActiveTab === item.id ? 'tc-sidebar__link--active' : ''}`}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                    {item.id === 'complaints' && tcStats.inProgress > 0 && (
                                        <span className="tc-sidebar__badge tc-sidebar__badge--amber">{tcStats.inProgress}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </nav>

                    <div className="tc-sidebar__user">
                        <div className="tc-sidebar__user-avatar"><User size={20} /></div>
                        <div className="tc-sidebar__user-info">
                            <span className="tc-sidebar__user-name">{user?.full_name || 'Tenant'}</span>
                            <span className="tc-sidebar__user-role">Tenant</span>
                        </div>
                        <div className="tc-sidebar__user-actions">
                            <button title="Settings"><Settings size={18} /></button>
                            <button title="Logout"><LogOut size={18} /></button>
                        </div>
                    </div>
                </div>
            </aside>


            <main className="tc-main">

                <header className="tc-header">
                    <div className="tc-header__left">
                        <button className="tc-header__menu" onClick={() => setTcSidebarOpen(true)}>
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                        <div>
                            <h1 className="tc-header__title">Report an Issue</h1>
                            <p className="tc-header__subtitle">Submit and track maintenance requests</p>
                        </div>
                    </div>
                    <div className="tc-header__right">
                        {tcActiveLease && (
                        <button
                            className="tc-header__btn-new"
                            onClick={() => setTcShowCreateModal(true)}
                        >
                            <Plus size={18} />
                            <span>New Request</span>
                        </button>
                        )}
                        <button className="tc-header__bell">
                            <Bell size={20} />
                            {tcStats.inProgress > 0 && (
                                <span className="tc-header__notif">{tcStats.inProgress}</span>
                            )}
                        </button>
                    </div>
                </header>


                <div className="tc-stats">
                    <div className="tc-stats__card">
                        <div className="tc-stats__icon tc-stats__icon--total">
                            <MessageSquare size={22} />
                        </div>
                        <div className="tc-stats__info">
                            <span className="tc-stats__value">{tcStats.total}</span>
                            <span className="tc-stats__label">Total Issues</span>
                        </div>
                    </div>
                    <div className="tc-stats__card">
                        <div className="tc-stats__icon tc-stats__icon--progress">
                            <Clock size={22} />
                        </div>
                        <div className="tc-stats__info">
                            <span className="tc-stats__value">{tcStats.inProgress}</span>
                            <span className="tc-stats__label">In Progress</span>
                        </div>
                    </div>
                    <div className="tc-stats__card">
                        <div className="tc-stats__icon tc-stats__icon--resolved">
                            <CheckCircle size={22} />
                        </div>
                        <div className="tc-stats__info">
                            <span className="tc-stats__value">{tcStats.resolved}</span>
                            <span className="tc-stats__label">Resolved</span>
                        </div>
                    </div>
                </div>


                <div className="tc-container">
                    <div className={`tc-list ${tcSelectedComplaint ? 'tc-list--with-detail' : ''}`}>
                        <div className="tc-list__header">
                            <h3>My Requests</h3>
                            <div className="tc-list__filters">
                                <div className="tc-search">
                                    <Search size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search issues..."
                                        value={tcSearchQuery}
                                        onChange={(e) => setTcSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="tc-filter-select">
                                    <select
                                        value={tcFilterStatus}
                                        onChange={(e) => setTcFilterStatus(e.target.value)}
                                    >
                                        <option value="all">All Status</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="resolved">Resolved</option>
                                    </select>
                                    <ChevronDown size={16} />
                                </div>
                            </div>
                        </div>

                        {tcFilteredComplaints.length === 0 ? (
                        <div className="tc-empty">
                            <MessageSquare size={48} />
                            <h3>No Issues Found</h3>
                            <p>
                                {tcSearchQuery || tcFilterStatus !== 'all'
                                    ? 'Try adjusting your filters.'
                                    : 'You haven\'t reported any issues yet.'}
                            </p>
                            {tcActiveLease && (
                            <button
                                className="tc-empty__btn"
                                onClick={() => setTcShowCreateModal(true)}
                            >
                                <Plus size={18} />
                                Report an Issue
                            </button>
                            )}
                        </div>
                        ) : (
                        <div className="tc-cards">
                            {tcFilteredComplaints.map(complaint => (
                                <div
                                    key={complaint.id}
                                    className={`tc-card ${tcSelectedComplaint?.id === complaint.id ? 'tc-card--selected' : ''}`}
                                    onClick={() => {
                                        setTcSelectedComplaint(complaint);
                                        api.get('/tenants/complaints').then(res => {
                                            if (res.data.success) {
                                                const fresh = res.data.complaints.find(c => c.request_id === complaint.id);
                                                if (fresh) {
                                                    setTcSelectedComplaint(prev => ({
                                                        ...prev,
                                                        notes: (fresh.messages || []).map(m => ({
                                                            id: m.message_id,
                                                            text: m.message_text,
                                                            date: new Date(m.created_at).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' }),
                                                            time: new Date(m.created_at).toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
                                                            by: m.sender_role,
                                                            byName: m.sender_name || (m.sender_role === 'tenant' ? 'You' : 'Landlord')
                                                        }))
                                                    }));
                                                }
                                            }
                                        }).catch(console.error);
                                    }}
                                >
                                    <div className="tc-card__header">
                                        <span className="tc-card__category">{complaint.category}</span>
                                        <span className={`tc-card__status ${tcGetStatusClass(complaint.status)}`}>
                                            {tcGetStatusIcon(complaint.status)}
                                            {tcGetStatusLabel(complaint.status)}
                                        </span>
                                    </div>
                                    <h4 className="tc-card__title">{complaint.issue}</h4>
                                    <p className="tc-card__description">{complaint.description.length > 100
                                        ? `${complaint.description.substring(0, 100)}...`
                                        : complaint.description}
                                    </p>


                                    <div className="tc-card__meta">
                                        <div className="tc-card__meta-item">
                                            <Calendar size={14} />
                                            <span>{tcFormatDate(complaint.submittedOn)}</span>
                                        </div>
                                        <div className="tc-card__meta-item">
                                            <Camera size={14} />
                                            <span>{complaint.images.length}</span>
                                        </div>
                                        <div className="tc-card__meta-item">
                                            <MessageSquare size={14} />
                                            <span>{complaint.notes.length}</span>
                                        </div>
                                    </div>
                                    {complaint.notes.length > 0 && complaint.notes[complaint.notes.length - 1].by === 'landlord' && (
                                        <div className="tc-card__new-response">
                                            <AlertCircle size={12} />
                                            <span>New response from landlord</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        )}
                    </div>

                    {tcSelectedComplaint && (
                        <div className="tc-detail">
                            <div className="tc-detail__header">
                                <h3>Issue Details</h3>
                                <button
                                    className="tc-detail__close"
                                    onClick={() => setTcSelectedComplaint(null)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="tc-detail__content">

                                <div className={`tc-detail__status-banner ${tcGetStatusClass(tcSelectedComplaint.status)}`}>
                                    {tcGetStatusIcon(tcSelectedComplaint.status)}
                                    <span>{tcGetStatusLabel(tcSelectedComplaint.status)}</span>
                                    {tcSelectedComplaint.status === 'resolved' && tcSelectedComplaint.resolvedOn && (
                                        <span className="tc-detail__resolved-date">
                                            Resolved on {tcFormatDate(tcSelectedComplaint.resolvedOn)}
                                        </span>
                                    )}
                                </div>


                                <div className="tc-detail__section">
                                    <div className="tc-detail__issue-header">
                                    <span className="tc-detail__category">{tcSelectedComplaint.category}</span>
                                        <span className={`tc-detail__priority ${tcGetPriorityClass(tcSelectedComplaint.priority)}`}>
                                             {tcSelectedComplaint.priority} priority
                                        </span>
                                    </div>
                                    <h4 className="tc-detail__issue-title">{tcSelectedComplaint.issue}</h4>
                                    <p className="tc-detail__description">{tcSelectedComplaint.description}</p>
                                    <div className="tc-detail__submitted">
                                        <Calendar size={14} />
                                        <span>Submitted on {tcFormatDate(tcSelectedComplaint.submittedOn)} at {tcSelectedComplaint.submittedTime}
                                        </span>
                                    </div>
                                </div>

                                {tcSelectedComplaint.images.length > 0 && (
                                    <div className="tc-detail__section">
                                        <h5><Camera size={16} /> Attached Images ({tcSelectedComplaint.images.length})</h5>
                                        <div className="tc-detail__images">
                                            {tcSelectedComplaint.images.map((img, index) => (
                                                <div key={index} className="tc-detail__image">
                                                    <img src={img} alt={`Issue ${index + 1}`} />
                                                    <div className="tc-detail__image-overlay">
                                                        <Eye size={18} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}


                                <div className="tc-detail__section">
                                    <h5><User size={16} /> Landlord</h5>
                                    <div className="tc-detail__landlord">
                                        <div className="tc-detail__landlord-info">
                                        <span className="tc-detail__landlord-name">{tcSelectedComplaint.landlord.name}</span>
                                        <div className="tc-detail__landlord-contacts">
                                            <a href={`tel:${tcSelectedComplaint.landlord.phone}`}>
                                                <Phone size={14} /> {tcSelectedComplaint.landlord.phone}
                                            </a>
                                            <a href={`mailto:${tcSelectedComplaint.landlord.email}`}>
                                                <Mail size={14} /> {tcSelectedComplaint.landlord.email}
                                            </a>
                                        </div>
                                        </div>
                                    </div>
                                </div>


                                <div className="tc-detail__section tc-detail__section--messages">
                                    <h5><MessageSquare size={16} /> Conversation</h5>

                                    {tcSelectedComplaint.notes.length === 0 ? (
                                        <p className="tc-detail__no-messages">
                                            No messages yet. The landlord will respond to your request soon.
                                        </p>
                                    ) : (
                                    <div className="tc-detail__messages">
                                        {tcSelectedComplaint.notes.map(note => (
                                            <div
                                                key={note.id}
                                                className={`tc-detail__message ${note.by === 'tenant' ? 'tc-detail__message--tenant' : 'tc-detail__message--landlord'}`}
                                            >
                                                <div className="tc-detail__message-header">
                                                    <span className="tc-detail__message-by">{note.byName}</span>
                                                    <span className="tc-detail__message-time">{note.date} at {note.time}</span>
                                                </div>
                                                <p className="tc-detail__message-text">{note.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                    )}

                                    {tcSelectedComplaint.status  !== 'resolved' && (
                                        <div className="tc-detail__reply">
                                            <textarea
                                                placeholder="Write a message..."
                                                value={tcNewMessage}
                                                onChange={(e) => setTcNewMessage(e.target.value)}
                                                rows={3}
                                            />
                                            <button
                                                className="tc-detail__reply-btn"
                                                onClick={tcHandleSendMessage}
                                                disabled={!tcNewMessage.trim()}
                                            >
                                                <Send size={16} />
                                                Send
                                            </button>
                                        </div>
                                    )}

                                    {tcSelectedComplaint.status === 'resolved' && (
                                        <div className="tc-detail__resolved-banner">
                                            <CheckCheck size={18} />
                                            <span>This issue has been resolved</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {tcShowCreateModal && (
                <div className="tc-modal-overlay" onClick={() => setTcShowCreateModal(false)}>
                    <div className="tc-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="tc-modal__header">
                            <h2>Report an Issue</h2>
                            <button className="tc-modal__close" onClick={() => setTcShowCreateModal(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="tc-modal__body">
                            {tcActiveLease && (
                            <div className="tc-modal__property">
                                <img src={tcActiveLease.image} alt={tcActiveLease.title} />
                                <div className="tc-modal__property-info">
                                    <h4>{tcActiveLease.title}</h4>
                                    <p><MapPin size={14} /> {tcActiveLease.location}</p>
                                </div>
                            </div>
                            )}


                            <div className="tc-form">
                                <div className="tc-form__field">
                                    <label>Category *</label>
                                    <div className="tc-form__select">
                                        <select
                                            value={tcComplaintForm.category}
                                            onChange={(e) => setTcComplaintForm(prev => ({ ...prev, category: e.target.value }))}
                                        >
                                            <option value="">Select category</option>
                                            {tcCategories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} />
                                    </div>
                                </div>

                                <div className="tc-form__field">
                                    <label>Issue Summary *</label>
                                    <input
                                        type="text"
                                        placeholder="Brief description of the issue"
                                        value={tcComplaintForm.issue}
                                        onChange={(e) => setTcComplaintForm(prev => ({ ...prev, issue: e.target.value }))}
                                        maxLength={100}
                                    />
                                    <span className="tc-form__hint">{tcComplaintForm.issue.length}/100 characters</span>
                                </div>

                                <div className="tc-form__field">
                                    <label>Detailed Description *</label>
                                    <textarea
                                        placeholder="Provide as much detail as possible about the issue..."
                                        value={tcComplaintForm.description}
                                        onChange={(e) => setTcComplaintForm(prev => ({ ...prev, description: e.target.value }))}
                                        rows={4}
                                    />
                                </div>

                                <div className="tc-form__field">
                                    <label>Attach Photos (Optional)</label>
                                    <p className="tc-form__sublabel">Add up to 5 photos to help explain the issue</p>

                                    <div className="tc-form__images">
                                        {tcComplaintForm.images.map((img, index) => (
                                            <div key={index} className="tc-form__image-preview">
                                                <img src={img} alt={`Upload ${index + 1}`} />
                                                <button
                                                    className="tc-form__image-remove"
                                                    onClick={() => tcRemoveImage(index)}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}

                                        {tcComplaintForm.images.length < 5 && (
                                            <label className="tc-form__image-upload">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    multiple
                                                    onChange={tcHandleImageUpload}
                                                    hidden
                                                />
                                                <Upload size={24} />
                                                <span>Add Photo</span>
                                            </label>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="tc-modal__footer">
                            <button
                                className="tc-modal__btn tc-modal__btn--cancel"
                                onClick={() => setTcShowCreateModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="tc-modal__btn tc-modal__btn--submit"
                                onClick={tcHandleSubmitComplaint}
                            >
                                <Send size={18} />
                                Submit Request
                            </button>
                        </div>
                    </div>
                </div>
            )}
</div>
    );
};

export default TenantComplaints;