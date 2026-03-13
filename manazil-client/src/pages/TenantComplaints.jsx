import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Search, Heart, Home, FileText, CreditCard, MessageSquare,
    Settings, LogOut, User, Bell, ChevronDown, X, Calendar,
    Phone, Mail, Clock, CheckCircle, Send, Plus,
    Building2, MapPin, AlertCircle, FileSignature
} from 'lucide-react';


const TenantComplaints = () => {
    const navigate = useNavigate();
    const [tcActiveTab, setTcActiveTab] = useState('complaints');
    const [tcFilterStatus, setTcFilterStatus] = useState('all');
    const [tcSearchQuery, setTcSearchQuery] = useState('');
    const [tcSelectedComplaint, setTcSelectedComplaint] = useState(null);
    const [tcNewMessage, setTcNewMessage] = useState('');
    const [tcSidebarOpen, setTcSidebarOpen] = useState(false);


    const tcNavItems = [
        { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
        { id: 'properties', icon: Building2, label: 'Property Listings', path: '/tenant/properties' },
        { id: 'saved', icon: Heart, label: 'Saved', path: '/tenant/saved' },
        { id: 'applications', icon: FileText, label: 'Applications', path: '/tenant/applications' },
        { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments' },
        { id: 'complaints', icon: MessageSquare, label: 'Report Issue', path: '/tenant/complaints' }
    ];


    const [tcComplaints, setTcComplaints] = useState([
        {
            id: 1,
            category: 'HVAC',
            issue: 'Air conditioning making loud noise',
            description: 'The AC unit has been making a loud rattling noise for the past 3 days.',
            status: 'in-progress',
            priority: 'medium',
            submittedOn: '2026-03-08',
            submittedTime: '14:30',
            landlord: {
                name: 'Fatima Al Zahra',
                phone: '+971 55 333 4444',
                email: 'fatima.zahra@email.com'
            },
            notes: [
                {
                    id: 1,
                    text: 'Thank you for reporting this. I have contacted the AC technician.',
                    date: '2026-03-08',
                    time: '16:45',
                    by: 'landlord',
                    byName: 'Fatima Al Zahra'
                },
                {
                    id: 2,
                    text: 'Yes, I will be home. Thank you for the quick response.',
                    date: '2026-03-08',
                    time: '17:00',
                    by: 'tenant',
                    byName: 'Aysha Al Awbathani'
                }
            ]
        },
        {
            id: 2,
            category: 'Plumbing',
            issue: 'Kitchen sink draining slowly',
            description: 'The kitchen sink has been draining very slowly.',
            status: 'resolved',
            priority: 'low',
            submittedOn: '2026-02-20',
            submittedTime: '09:15',
            resolvedOn: '2026-02-22',
            landlord: {
                name: 'Fatima Al Zahra',
                phone: '+971 55 333 4444',
                email: 'fatima.zahra@email.com'
            },
            notes: [
                {
                    id: 1,
                    text: 'Plumber visited and cleared the blockage.',
                    date: '2026-02-22',
                    time: '16:00',
                    by: 'landlord',
                    byName: 'Fatima Al Zahra'
                }
            ]
        }
    ]);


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
            'in-progress': 'In Progress',
            'resolved': 'Resolved'
        };
        return labels[status] || status;
    };

    const tcGetStatusIcon = (status) => {
        const icons = {
            'in-progress': <Clock size={14} />,
            'resolved': <CheckCircle size={14} />
        };
        return icons[status] || null;
    };


    const tcFilteredComplaints = tcComplaints.filter(complaint => {
        if (tcFilterStatus !== 'all' && complaint.status !== tcFilterStatus) return false;
        if (tcSearchQuery) {
            const query = tcSearchQuery.toLowerCase();
            return (
                complaint.issue.toLowerCase().includes(query) ||
                complaint.category.toLowerCase().includes(query)
            );
        }
        return true;
    });


    const tcStats = {
        total: tcComplaints.length,
        inProgress: tcComplaints.filter(c => c.status === 'in-progress').length,
        resolved: tcComplaints.filter(c => c.status === 'resolved').length
    };


    const tcHandleSendMessage = () => {
        if (!tcNewMessage.trim() || !tcSelectedComplaint) return;

        const newNote = {
            id: Date.now(),
            text: tcNewMessage,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
            by: 'tenant',
            byName: 'Aysha Al Awbathani'
        };

        setTcComplaints(prev => prev.map(c =>
            c.id === tcSelectedComplaint.id
                ? { ...c, notes: [...c.notes, newNote] }
                : c
        ));

        setTcSelectedComplaint(prev => ({
            ...prev,
            notes: [...prev.notes, newNote]
        }));

        setTcNewMessage('');
    };


    const tcOpenComplaintDetail = (complaint) => {
        setTcSelectedComplaint(complaint);
    };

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
                            <span className="tc-sidebar__user-name">Aysha Al Awbathani</span>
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


                        <div className="tc-cards">
                            {tcFilteredComplaints.map(complaint => (
                                <div
                                    key={complaint.id}
                                    className={`tc-card ${tcSelectedComplaint?.id === complaint.id ? 'tc-card--selected' : ''}`}
                                    onClick={() => tcOpenComplaintDetail(complaint)}
                                >
                                    <div className="tc-card__header">
                                        <span className="tc-card__category">{complaint.category}</span>
                                        <span className={`tc-card__status ${tcGetStatusClass(complaint.status)}`}>
                                            {tcGetStatusIcon(complaint.status)}
                                            {tcGetStatusLabel(complaint.status)}
                                        </span>
                                    </div>
                                    <h4 className="tc-card__title">{complaint.issue}</h4>
                                    <p className="tc-card__description">{complaint.description}</p>
                                    <div className="tc-card__meta">
                                        <div className="tc-card__meta-item">
                                            <Calendar size={14} />
                                            <span>{tcFormatDate(complaint.submittedOn)}</span>
                                        </div>
                                        <div className="tc-card__meta-item">
                                            <MessageSquare size={14} />
                                            <span>{complaint.notes.length}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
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
                                </div>


                                <div className="tc-detail__section">
                                    <span className="tc-detail__category">{tcSelectedComplaint.category}</span>
                                    <h4 className="tc-detail__issue-title">{tcSelectedComplaint.issue}</h4>
                                    <p className="tc-detail__description">{tcSelectedComplaint.description}</p>
                                    <div className="tc-detail__submitted">
                                        <Calendar size={14} />
                                        <span>Submitted on {tcFormatDate(tcSelectedComplaint.submittedOn)}</span>
                                    </div>
                                </div>


                                <div className="tc-detail__section">
                                    <h5><User size={16} /> Landlord</h5>
                                    <div className="tc-detail__landlord">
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


                                <div className="tc-detail__section tc-detail__section--messages">
                                    <h5><MessageSquare size={16} /> Conversation</h5>
                                    <div className="tc-detail__messages">
                                        {tcSelectedComplaint.notes.map(note => (
                                            <div
                                                key={note.id}
                                                className={`tc-detail__message ${note.by === 'tenant' ? 'tc-detail__message--tenant' : 'tc-detail__message--landlord'}`}
                                            >
                                                <div className="tc-detail__message-header">
                                                    <span className="tc-detail__message-by">{note.byName}</span>
                                                    <span className="tc-detail__message-time">{note.date}</span>
                                                </div>
                                                <p className="tc-detail__message-text">{note.text}</p>
                                            </div>
                                        ))}
                                    </div>


                                    {tcSelectedComplaint.status === 'in-progress' && (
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
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>


        </div>
    );
};

export default TenantComplaints;