import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Users, MessageSquare, CreditCard, Star,
    BarChart3, User, Settings, LogOut, Bell, Search,
    ChevronDown, Eye, X, Calendar,
    Phone, Mail, Clock, CheckCircle,
    Camera, Send, CheckCheck
} from 'lucide-react';
import '../css/Complaints.css';

export default function Complaints() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('complaints');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterPriority, setFilterPriority] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [newNote, setNewNote] = useState('');
    const [showImageModal, setShowImageModal] = useState(false);
    const [modalImages, setModalImages] = useState([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const navItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
    ];

    const [complaints, setComplaints] = useState([
        {
            id: 1,
            tenant: {
                name: 'Ali Mahmoud',
                phone: '+971 50 123 4567',
                email: 'ali.mahmoud@email.com',
                avatar: 'A'
            },
            property: {
                title: 'Marina Tower Apt 1203',
                location: 'Dubai Marina'
            },
            category: 'HVAC',
            issue: 'Air conditioning not working in master bedroom',
            description: 'The AC unit in the master bedroom stopped working 2 days ago. The room is getting extremely hot and uncomfortable, especially during the day. We have tried resetting the unit but it does not turn on.',
            images: [
                '/api/placeholder/400/300',
                '/api/placeholder/400/300'
            ],
            status: 'in-progress',
            priority: 'high',
            submittedOn: '2025-01-28',
            submittedTime: '14:30',
            notes: []
        },
        {
            id: 2,
            tenant: {
                name: 'Fatima Al-Zahra',
                phone: '+971 55 987 6543',
                email: 'fatima.zahra@email.com',
                avatar: 'F'
            },
            property: {
                title: 'Downtown Villa',
                location: 'Downtown Dubai'
            },
            category: 'Plumbing',
            issue: 'Water leakage in guest bathroom ceiling',
            description: 'There is water dripping from the ceiling in the guest bathroom. It started yesterday after heavy rain. The water is getting worse and we are concerned about potential damage.',
            images: [
                '/api/placeholder/400/300',
                '/api/placeholder/400/300',
                '/api/placeholder/400/300'
            ],
            status: 'in-progress',
            priority: 'high',
            submittedOn: '2025-01-27',
            submittedTime: '09:15',
            notes: [
                { id: 1, text: 'Plumber has been contacted and will visit tomorrow morning.', date: '2025-01-27', time: '11:30', by: 'Landlord' },
                { id: 2, text: 'Please place a bucket under the leak temporarily.', date: '2025-01-27', time: '11:32', by: 'Landlord' }
            ]
        },
        {
            id: 3,
            tenant: {
                name: 'John Smith',
                phone: '+971 52 456 7890',
                email: 'john.smith@email.com',
                avatar: 'J'
            },
            property: {
                title: 'Business Bay Studio',
                location: 'Business Bay'
            },
            category: 'Electrical',
            issue: 'Power outlets not working in living room',
            description: 'Three power outlets in the living room stopped working suddenly. We cannot use the TV or charge our devices. The circuit breaker was checked but nothing seems tripped.',
            images: [
                '/api/placeholder/400/300'
            ],
            status: 'resolved',
            priority: 'medium',
            submittedOn: '2025-01-25',
            submittedTime: '16:45',
            resolvedOn: '2025-01-26',
            notes: [
                { id: 1, text: 'Electrician scheduled for tomorrow.', date: '2025-01-25', time: '17:00', by: 'Landlord' },
                { id: 2, text: 'Issue was a faulty GFCI outlet. Replaced and all working now.', date: '2025-01-26', time: '14:20', by: 'Landlord' }
            ]
        },
        {
            id: 4,
            tenant: {
                name: 'Sarah Johnson',
                phone: '+971 56 789 0123',
                email: 'sarah.johnson@email.com',
                avatar: 'S'
            },
            property: {
                title: 'Downtown Villa',
                location: 'Downtown Dubai'
            },
            category: 'Appliance',
            issue: 'Dishwasher not draining properly',
            description: 'The dishwasher is not draining water after the cycle completes. There is standing water at the bottom and dishes are not getting clean.',
            images: [
                '/api/placeholder/400/300',
                '/api/placeholder/400/300'
            ],
            status: 'in-progress',
            priority: 'medium',
            submittedOn: '2025-01-26',
            submittedTime: '11:20',
            notes: [
                { id: 1, text: 'Looking into this issue. Will arrange for appliance repair.', date: '2025-01-26', time: '15:00', by: 'Landlord' }
            ]
        },
        {
            id: 5,
            tenant: {
                name: 'Omar Al-Mahmoud',
                phone: '+971 50 567 8901',
                email: 'omar.mahmoud@email.com',
                avatar: 'O'
            },
            property: {
                title: 'Marina Tower Apt 1203',
                location: 'Dubai Marina'
            },
            category: 'Structural',
            issue: 'Crack appearing on bedroom wall',
            description: 'A small crack has appeared on the wall near the window in the second bedroom. It seems to be getting slightly bigger over the past week.',
            images: [],
            status: 'in-progress',
            priority: 'low',
            submittedOn: '2025-01-24',
            submittedTime: '08:30',
            notes: []
        }
    ]);

    const filteredComplaints = complaints.filter(complaint => {
        const matchesStatus = filterStatus === 'all' || complaint.status === filterStatus;
        const matchesPriority = filterPriority === 'all' || complaint.priority === filterPriority;
        const matchesSearch = !searchQuery ||
            complaint.tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            complaint.issue.toLowerCase().includes(searchQuery.toLowerCase()) ||
            complaint.property.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesPriority && matchesSearch;
    });

    const stats = {
        total: complaints.length,
        inProgress: complaints.filter(c => c.status === 'in-progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length
    };

    const updateStatus = (complaintId, newStatus) => {
        setComplaints(prev => prev.map(c =>
            c.id === complaintId
                ? {
                    ...c,
                    status: newStatus,
                    ...(newStatus === 'resolved' ? { resolvedOn: new Date().toISOString().split('T')[0] } : { resolvedOn: null })
                }
                : c
        ));
        if (selectedComplaint?.id === complaintId) {
            setSelectedComplaint(prev => ({
                ...prev,
                status: newStatus,
                ...(newStatus === 'resolved' ? { resolvedOn: new Date().toISOString().split('T')[0] } : { resolvedOn: null })
            }));
        }
    };

    const addNote = (complaintId) => {
        if (!newNote.trim()) return;

        const note = {
            id: Date.now(),
            text: newNote,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' }),
            by: 'Landlord'
        };

        setComplaints(prev => prev.map(c =>
            c.id === complaintId
                ? { ...c, notes: [...c.notes, note] }
                : c
        ));

        if (selectedComplaint?.id === complaintId) {
            setSelectedComplaint(prev => ({
                ...prev,
                notes: [...prev.notes, note]
            }));
        }

        setNewNote('');
    };

    const openImageModal = (images, startIndex = 0) => {
        setModalImages(images);
        setCurrentImageIndex(startIndex);
        setShowImageModal(true);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'in-progress': return Clock;
            case 'resolved': return CheckCircle;
            default: return Clock;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'in-progress': return 'In Progress';
            case 'resolved': return 'Resolved';
            default: return status;
        }
    };

    return (
        <div className="dashboard-layout">
            <aside className="dashboard-sidebar">
                <div className="sidebar-inner">
                    <Link to="/" className="sidebar-logo">
                        <div className="logo-icon">
                            <span>م</span>
                        </div>
                        <div className="logo-text">
                            <span className="logo-title">Manazil</span>
                            <span className="logo-subtitle">Landlord Portal</span>
                        </div>
                    </Link>

                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveTab(item.id);
                                    navigate(item.path);
                                }}
                                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                                {item.id === 'complaints' && stats.inProgress > 0 && (
                                    <span className="nav-badge badge-amber">{stats.inProgress}</span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="sidebar-user">
                        <div className="user-info">
                            <div className="user-avatar">
                                <User size={18} />
                            </div>
                            <div className="user-details">
                                <span className="user-name">Ahmed Al-Mansouri</span>
                                <span className="user-role">Landlord</span>
                            </div>
                        </div>
                        <div className="user-actions">
                            <button className="action-btn" title="Settings">
                                <Settings size={18} />
                            </button>
                            <button className="action-btn" title="Logout">
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div className="header-left">
                        <h1>Complaints</h1>
                        <p>Manage and resolve tenant issues</p>
                    </div>
                    <div className="header-right">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search complaints..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="notification-btn">
                            <Bell size={20} />
                            {stats.inProgress > 0 && <span className="notif-badge">{stats.inProgress}</span>}
                        </button>
                    </div>
                </header>

                <div className="dashboard-content">
                    <div className="stats-grid stats-grid-3">
                        <div className="stat-card">
                            <div className="stat-icon icon-dark">
                                <MessageSquare size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.total}</span>
                                <span className="stat-label">Total Issues</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-amber">
                                <Clock size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.inProgress}</span>
                                <span className="stat-label">In Progress</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-green">
                                <CheckCircle size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.resolved}</span>
                                <span className="stat-label">Resolved</span>
                            </div>
                        </div>
                    </div>

                    <div className="complaints-container">
                        <div className={`complaints-list ${selectedComplaint ? 'with-detail' : ''}`}>
                            <div className="list-header">
                                <h3>All Complaints</h3>
                                <div className="filter-controls">
                                    <div className="custom-select">
                                        <select
                                            value={filterStatus}
                                            onChange={(e) => setFilterStatus(e.target.value)}
                                        >
                                            <option value="all">All Status</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="resolved">Resolved</option>
                                        </select>
                                        <ChevronDown size={16} />
                                    </div>

                                    <div className="custom-select">
                                        <select
                                            value={filterPriority}
                                            onChange={(e) => setFilterPriority(e.target.value)}
                                        >
                                            <option value="all">All Priority</option>
                                            <option value="high">High</option>
                                            <option value="medium">Medium</option>
                                            <option value="low">Low</option>
                                        </select>
                                        <ChevronDown size={16} />
                                    </div>
                                </div>
                            </div>

                            {filteredComplaints.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon-wrapper">
                                        <MessageSquare size={48} />
                                    </div>
                                    <h3>No Complaints Found</h3>
                                    <p>
                                        {searchQuery || filterStatus !== 'all' || filterPriority !== 'all'
                                            ? 'Try adjusting your filters.'
                                            : 'No tenant complaints yet.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="complaints-cards">
                                    {filteredComplaints.map(complaint => {
                                        const StatusIcon = getStatusIcon(complaint.status);
                                        return (
                                            <div
                                                key={complaint.id}
                                                className={`complaint-card ${complaint.status} ${selectedComplaint?.id === complaint.id ? 'selected' : ''}`}
                                                onClick={() => setSelectedComplaint(complaint)}
                                            >
                                                <div className="card-top">
                                                    <div className="tenant-brief">
                                                        <div className="tenant-avatar">{complaint.tenant.avatar}</div>
                                                        <div>
                                                            <span className="tenant-name">{complaint.tenant.name}</span>
                                                            <span className="complaint-date">{formatDate(complaint.submittedOn)}</span>
                                                        </div>
                                                    </div>
                                                    <div className="card-badges">
                                                        <span className={`priority-badge priority-${complaint.priority}`}>
                                                            {complaint.priority}
                                                        </span>
                                                        <span className={`status-badge status-${complaint.status}`}>
                                                            <StatusIcon size={12} />
                                                            {getStatusLabel(complaint.status)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="card-property">
                                                    <Home size={14} />
                                                    <span>{complaint.property.title}</span>
                                                </div>

                                                <div className="card-issue">
                                                    <span className="category-tag">{complaint.category}</span>
                                                    <h4>{complaint.issue}</h4>
                                                </div>

                                                <div className="card-footer">
                                                    <div className="footer-item">
                                                        <Camera size={14} />
                                                        <span>{complaint.images.length} images</span>
                                                    </div>
                                                    <div className="footer-item">
                                                        <MessageSquare size={14} />
                                                        <span>{complaint.notes.length} notes</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {selectedComplaint && (
                            <div className="complaint-detail">
                                <div className="detail-header">
                                    <h3>Complaint Details</h3>
                                    <button
                                        className="close-detail"
                                        onClick={() => setSelectedComplaint(null)}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="detail-content">
                                    <div className="detail-section tenant-section">
                                        <div className="tenant-header">
                                            <div className="large-avatar">{selectedComplaint.tenant.avatar}</div>
                                            <div className="tenant-info-block">
                                                <h4>{selectedComplaint.tenant.name}</h4>
                                                <span className="tenant-property">{selectedComplaint.property.title}</span>
                                            </div>
                                            <span className={`status-badge status-${selectedComplaint.status}`}>
                                                {React.createElement(getStatusIcon(selectedComplaint.status), { size: 14 })}
                                                {getStatusLabel(selectedComplaint.status)}
                                            </span>
                                        </div>

                                        <div className="contact-buttons">
                                            <a href={`tel:${selectedComplaint.tenant.phone}`} className="contact-btn">
                                                <Phone size={16} />
                                                <span>{selectedComplaint.tenant.phone}</span>
                                            </a>
                                            <a href={`mailto:${selectedComplaint.tenant.email}`} className="contact-btn">
                                                <Mail size={16} />
                                                <span>{selectedComplaint.tenant.email}</span>
                                            </a>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <div className="issue-header">
                                            <span className={`priority-badge priority-${selectedComplaint.priority}`}>
                                                {selectedComplaint.priority} priority
                                            </span>
                                            <span className="category-tag">{selectedComplaint.category}</span>
                                            <span className="submit-time">
                                                <Calendar size={14} />
                                                {formatDate(selectedComplaint.submittedOn)} at {selectedComplaint.submittedTime}
                                            </span>
                                        </div>
                                        <h4 className="issue-title">{selectedComplaint.issue}</h4>
                                        <p className="issue-description">{selectedComplaint.description}</p>
                                    </div>

                                    {selectedComplaint.images.length > 0 && (
                                        <div className="detail-section">
                                            <h5><Camera size={16} /> Attached Images ({selectedComplaint.images.length})</h5>
                                            <div className="images-grid">
                                                {selectedComplaint.images.map((img, index) => (
                                                    <div
                                                        key={index}
                                                        className="image-thumb"
                                                        onClick={() => openImageModal(selectedComplaint.images, index)}
                                                    >
                                                        <img src={img} alt={`Issue ${index + 1}`} />
                                                        <div className="image-overlay">
                                                            <Eye size={20} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="detail-section notes-section">
                                        <h5><MessageSquare size={16} /> Notes & Responses</h5>

                                        {selectedComplaint.notes.length > 0 ? (
                                            <div className="notes-list">
                                                {selectedComplaint.notes.map(note => (
                                                    <div key={note.id} className="note-item">
                                                        <div className="note-header">
                                                            <span className="note-by">{note.by}</span>
                                                            <span className="note-time">{note.date} at {note.time}</span>
                                                        </div>
                                                        <p className="note-text">{note.text}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="no-notes">No notes yet. Add a response below.</p>
                                        )}

                                        <div className="add-note">
                                            <textarea
                                                placeholder="Write a note or response to tenant..."
                                                value={newNote}
                                                onChange={(e) => setNewNote(e.target.value)}
                                                rows={3}
                                            />
                                            <button
                                                className="btn-send-note"
                                                onClick={() => addNote(selectedComplaint.id)}
                                                disabled={!newNote.trim()}
                                            >
                                                <Send size={16} />
                                                Add Note
                                            </button>
                                        </div>
                                    </div>

                                    {selectedComplaint.status === 'resolved' && selectedComplaint.resolvedOn && (
                                        <div className="resolved-banner">
                                            <CheckCheck size={20} />
                                            <span>Resolved on {formatDate(selectedComplaint.resolvedOn)}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="detail-actions">
                                    {selectedComplaint.status === 'in-progress' && (
                                        <button
                                            className="btn-action btn-resolve"
                                            onClick={() => updateStatus(selectedComplaint.id, 'resolved')}
                                        >
                                            <CheckCircle size={16} />
                                            Mark as Resolved
                                        </button>
                                    )}

                                    {selectedComplaint.status === 'resolved' && (
                                        <button
                                            className="btn-action btn-reopen"
                                            onClick={() => updateStatus(selectedComplaint.id, 'in-progress')}
                                        >
                                            <Clock size={16} />
                                            Reopen as In Progress
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {showImageModal && (
                <div className="image-modal-overlay" onClick={() => setShowImageModal(false)}>
                    <div className="image-modal" onClick={e => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowImageModal(false)}>
                            <X size={24} />
                        </button>
                        <div className="modal-image-container">
                            <img src={modalImages[currentImageIndex]} alt="Complaint evidence" />
                        </div>
                        {modalImages.length > 1 && (
                            <div className="modal-nav">
                                <button
                                    className="nav-btn"
                                    onClick={() => setCurrentImageIndex(prev => prev === 0 ? modalImages.length - 1 : prev - 1)}
                                >
                                    ←
                                </button>
                                <span>{currentImageIndex + 1} / {modalImages.length}</span>
                                <button
                                    className="nav-btn"
                                    onClick={() => setCurrentImageIndex(prev => prev === modalImages.length - 1 ? 0 : prev + 1)}
                                >
                                    →
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}