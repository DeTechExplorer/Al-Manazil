import React, { useState } from 'react';
import {
    X, Calendar, Clock, User, Home, Check, XCircle,
    MessageSquare, ChevronDown, Phone, Mail, MapPin,
    Eye, CalendarCheck, CalendarX, RefreshCw
} from 'lucide-react';
import '../components/ViewingRequestsModal.css';

export default function ViewingRequestsModal({ isOpen, onClose }) {
    const [activeFilter, setActiveFilter] = useState('all');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [confirmDate, setConfirmDate] = useState('');
    const [confirmTime, setConfirmTime] = useState('');
    const [declineReason, setDeclineReason] = useState('');

    const [viewingRequests, setViewingRequests] = useState([
        {
            id: 1,
            tenant: {
                name: 'Ahmed Al-Rashid',
                email: 'ahmed.rashid@email.com',
                phone: '+971 50 123 4567',
                avatar: 'A'
            },
            property: {
                title: 'Marina Tower Apt 1203',
                location: 'Dubai Marina'
            },
            requestedDates: ['2025-01-15', '2025-01-16', '2025-01-17'],
            preferredTime: 'Morning (9AM - 12PM)',
            message: 'I am very interested in this property. Would love to schedule a viewing at your earliest convenience.',
            status: 'pending',
            requestedOn: '2025-01-10'
        },
        {
            id: 2,
            tenant: {
                name: 'Sarah Johnson',
                email: 'sarah.j@email.com',
                phone: '+971 55 987 6543',
                avatar: 'S'
            },
            property: {
                title: 'Downtown Villa',
                location: 'Downtown Dubai'
            },
            requestedDates: ['2025-01-18'],
            preferredTime: 'Afternoon (2PM - 5PM)',
            message: 'Looking for a family home. This villa looks perfect.',
            status: 'confirmed',
            confirmedDate: '2025-01-18',
            confirmedTime: '3:00 PM',
            requestedOn: '2025-01-08'
        },
        {
            id: 3,
            tenant: {
                name: 'Mohammed Hassan',
                email: 'm.hassan@email.com',
                phone: '+971 52 456 7890',
                avatar: 'M'
            },
            property: {
                title: 'Business Bay Studio',
                location: 'Business Bay'
            },
            requestedDates: ['2025-01-12'],
            preferredTime: 'Evening (5PM - 8PM)',
            message: 'Relocating for work, need a place close to office.',
            status: 'completed',
            confirmedDate: '2025-01-12',
            confirmedTime: '6:00 PM',
            requestedOn: '2025-01-05'
        },
        {
            id: 4,
            tenant: {
                name: 'Lisa Chen',
                email: 'lisa.chen@email.com',
                phone: '+971 54 321 0987',
                avatar: 'L'
            },
            property: {
                title: 'JBR Beachfront Apt',
                location: 'JBR'
            },
            requestedDates: ['2025-01-20', '2025-01-21'],
            preferredTime: 'Morning (9AM - 12PM)',
            message: '',
            status: 'declined',
            declineReason: 'Property is no longer available for viewing.',
            requestedOn: '2025-01-09'
        }
    ]);

    const filters = [
        { id: 'all', label: 'All', count: viewingRequests.length },
        { id: 'pending', label: 'Pending', count: viewingRequests.filter(r => r.status === 'pending').length },
        { id: 'confirmed', label: 'Confirmed', count: viewingRequests.filter(r => r.status === 'confirmed').length },
        { id: 'completed', label: 'Completed', count: viewingRequests.filter(r => r.status === 'completed').length },
        { id: 'declined', label: 'Declined', count: viewingRequests.filter(r => r.status === 'declined').length }
    ];

    const filteredRequests = activeFilter === 'all'
        ? viewingRequests
        : viewingRequests.filter(r => r.status === activeFilter);

    const handleConfirm = () => {
        if (!confirmDate || !confirmTime) return;

        setViewingRequests(prev => prev.map(req =>
            req.id === selectedRequest.id
                ? { ...req, status: 'confirmed', confirmedDate: confirmDate, confirmedTime: confirmTime }
                : req
        ));
        setShowConfirmModal(false);
        setSelectedRequest(null);
        setConfirmDate('');
        setConfirmTime('');
    };

    const handleDecline = () => {
        setViewingRequests(prev => prev.map(req =>
            req.id === selectedRequest.id
                ? { ...req, status: 'declined', declineReason: declineReason }
                : req
        ));
        setShowDeclineModal(false);
        setSelectedRequest(null);
        setDeclineReason('');
    };

    const handleMarkCompleted = (request) => {
        setViewingRequests(prev => prev.map(req =>
            req.id === request.id
                ? { ...req, status: 'completed' }
                : req
        ));
    };

    const openConfirmModal = (request) => {
        setSelectedRequest(request);
        setConfirmDate(request.requestedDates[0] || '');
        setShowConfirmModal(true);
    };

    const openDeclineModal = (request) => {
        setSelectedRequest(request);
        setShowDeclineModal(true);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'status-pending';
            case 'confirmed': return 'status-confirmed';
            case 'completed': return 'status-completed';
            case 'declined': return 'status-declined';
            default: return '';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="viewing-modal" onClick={e => e.stopPropagation()}>
                <div className="viewing-modal-header">
                    <div className="modal-title">
                        <div className="title-icon">
                            <Calendar size={20} />
                        </div>
                        <div>
                            <h2>Viewing Requests</h2>
                            <p>Manage property viewing schedules</p>
                        </div>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="viewing-modal-filters">
                    {filters.map(filter => (
                        <button
                            key={filter.id}
                            className={`filter-tab ${activeFilter === filter.id ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter.id)}
                        >
                            {filter.label}
                            <span className="filter-count">{filter.count}</span>
                        </button>
                    ))}
                </div>

                <div className="viewing-modal-body">
                    {filteredRequests.length === 0 ? (
                        <div className="empty-requests">
                            <Calendar size={48} />
                            <h3>No Viewing Requests</h3>
                            <p>You don't have any {activeFilter !== 'all' ? activeFilter : ''} viewing requests yet.</p>
                        </div>
                    ) : (
                        <div className="requests-list">
                            {filteredRequests.map(request => (
                                <div key={request.id} className={`request-card ${request.status}`}>
                                    <div className="request-header">
                                        <div className="tenant-info">
                                            <div className="tenant-avatar">{request.tenant.avatar}</div>
                                            <div className="tenant-details">
                                                <span className="tenant-name">{request.tenant.name}</span>
                                                <span className="request-date">Requested on {formatDate(request.requestedOn)}</span>
                                            </div>
                                        </div>
                                        <span className={`status-badge ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                                    </div>

                                    <div className="request-property">
                                        <Home size={16} />
                                        <div>
                                            <span className="property-title">{request.property.title}</span>
                                            <span className="property-location">{request.property.location}</span>
                                        </div>
                                    </div>

                                    <div className="request-details">
                                        <div className="detail-item">
                                            <Calendar size={14} />
                                            <span>
                        {request.status === 'confirmed' || request.status === 'completed'
                            ? formatDate(request.confirmedDate)
                            : request.requestedDates.map(d => formatDate(d)).join(', ')
                        }
                      </span>
                                        </div>
                                        <div className="detail-item">
                                            <Clock size={14} />
                                            <span>
                        {request.status === 'confirmed' || request.status === 'completed'
                            ? request.confirmedTime
                            : request.preferredTime
                        }
                      </span>
                                        </div>
                                    </div>

                                    {request.message && (
                                        <div className="request-message">
                                            <MessageSquare size={14} />
                                            <p>{request.message}</p>
                                        </div>
                                    )}

                                    {request.status === 'declined' && request.declineReason && (
                                        <div className="decline-reason">
                                            <XCircle size={14} />
                                            <p>{request.declineReason}</p>
                                        </div>
                                    )}

                                    <div className="request-actions">
                                        {request.status === 'pending' && (
                                            <>
                                                <button
                                                    className="btn-confirm"
                                                    onClick={() => openConfirmModal(request)}
                                                >
                                                    <Check size={16} />
                                                    Confirm
                                                </button>
                                                <button
                                                    className="btn-decline"
                                                    onClick={() => openDeclineModal(request)}
                                                >
                                                    <X size={16} />
                                                    Decline
                                                </button>
                                            </>
                                        )}
                                        {request.status === 'confirmed' && (
                                            <>
                                                <button
                                                    className="btn-complete"
                                                    onClick={() => handleMarkCompleted(request)}
                                                >
                                                    <CalendarCheck size={16} />
                                                    Mark Completed
                                                </button>
                                                <button className="btn-reschedule">
                                                    <RefreshCw size={16} />
                                                    Reschedule
                                                </button>
                                            </>
                                        )}
                                        {request.status === 'completed' && (
                                            <div className="completed-note">
                                                <CalendarCheck size={16} />
                                                <span>Tenant can now apply for this property</span>
                                            </div>
                                        )}
                                        <div className="contact-buttons">
                                            <button className="btn-contact" title="Call">
                                                <Phone size={16} />
                                            </button>
                                            <button className="btn-contact" title="Email">
                                                <Mail size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {showConfirmModal && (
                    <div className="sub-modal-overlay">
                        <div className="sub-modal">
                            <h3>Confirm Viewing</h3>
                            <p>Set the date and time for viewing with {selectedRequest?.tenant.name}</p>

                            <div className="confirm-form">
                                <div className="form-field">
                                    <label>Date</label>
                                    <input
                                        type="date"
                                        value={confirmDate}
                                        onChange={(e) => setConfirmDate(e.target.value)}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>Time</label>
                                    <input
                                        type="time"
                                        value={confirmTime}
                                        onChange={(e) => setConfirmTime(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="sub-modal-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => {
                                        setShowConfirmModal(false);
                                        setSelectedRequest(null);
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-save"
                                    onClick={handleConfirm}
                                    disabled={!confirmDate || !confirmTime}
                                >
                                    <Check size={16} />
                                    Confirm Viewing
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {showDeclineModal && (
                    <div className="sub-modal-overlay">
                        <div className="sub-modal">
                            <h3>Decline Viewing Request</h3>
                            <p>Let {selectedRequest?.tenant.name} know why the viewing cannot be scheduled.</p>

                            <div className="form-field">
                                <label>Reason (Optional)</label>
                                <textarea
                                    value={declineReason}
                                    onChange={(e) => setDeclineReason(e.target.value)}
                                    placeholder="e.g., Property is no longer available..."
                                    rows={3}
                                />
                            </div>

                            <div className="sub-modal-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => {
                                        setShowDeclineModal(false);
                                        setSelectedRequest(null);
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-decline-confirm"
                                    onClick={handleDecline}
                                >
                                    <X size={16} />
                                    Decline Request
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}