import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Plus, Users, MessageSquare, CreditCard, Star,
    BarChart3, User, Settings, LogOut, Bell, Search,
    ChevronDown, Eye, Check, X, FileText, Calendar,
    Phone, Mail, Briefcase, Building, MapPin, Clock,
    DollarSign, AlertCircle, CheckCircle, XCircle,
    ChevronRight, Download, MessageCircle
} from 'lucide-react';
import '../../css/Landlord/Applicants.css';
import api from '../../api/axiosClient.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LandlordSidebar from './LandlordSidebar.jsx';


export default function Applicants() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('applicants');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterProperty, setFilterProperty] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [AppsidebarOpen, AppsetSidebarOpen] = useState(false);
    const [showTenantModal, setShowTenantModal] = useState(false);
    const { user } = useAuth();

    const navItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
    ];

    const [applications, setApplications] = useState([
        {
            id: 1,
            tenant: {
                name: 'Ahmed Al-Rashid',
                email: 'ahmed.rashid@email.com',
                phone: '+971 50 123 4567',
                emiratesId: '784-1990-1234567-1',
                avatar: 'A',
                nationality: 'UAE'
            },
            employment: {
                status: 'Employed',
                employer: 'Emirates NBD',
                position: 'Senior Manager'
            },
            bankDetails: {
                bankName: 'Emirates NBD',
                accountNumber: '1234567890123',
                iban: 'AE070331234567890123456'
            },
            residents: 2,
            property: {
                id: 1,
                title: 'Marina Tower Apt 1203',
                location: 'Dubai Marina',
                rent: 95000
            },
            moveInDate: '2025-02-15',
            leaseDuration: '12 months',
            message: 'I am very interested in this apartment. I have a stable job and excellent rental history. Looking forward to discussing further.',
            documents: [
                { name: 'Emirates ID Copy', type: 'pdf', uploaded: true },
                { name: 'Passport Copy', type: 'pdf', uploaded: true },
                { name: 'Salary Certificate', type: 'pdf', uploaded: true },
                { name: 'Bank Statement', type: 'pdf', uploaded: true }
            ],
            viewingCompleted: true,
            viewingDate: '2025-01-12',
            status: 'pending',
            appliedOn: '2025-01-14',
            lastUpdated: '2025-01-14'
        },
        {
            id: 2,
            tenant: {
                name: 'Sarah Johnson',
                email: 'sarah.j@email.com',
                phone: '+971 55 987 6543',
                emiratesId: '784-1988-7654321-2',
                avatar: 'S',
                nationality: 'UK'
            },
            employment: {
                status: 'Employed',
                employer: 'Google MENA',
                position: 'Product Manager'
            },
            bankDetails: {
                bankName: 'HSBC UAE',
                accountNumber: '9876543210987',
                iban: 'AE590840987654321098765'
            },
            residents: 4,
            property: {
                id: 2,
                title: 'Downtown Villa',
                location: 'Downtown Dubai',
                rent: 180000
            },
            moveInDate: '2025-03-01',
            leaseDuration: '24 months',
            message: 'Looking for a family home in Downtown. We have two children and would love the space this villa offers.',
            documents: [
                { name: 'Emirates ID Copy', type: 'pdf', uploaded: true },
                { name: 'Passport Copy', type: 'pdf', uploaded: true },
                { name: 'Salary Certificate', type: 'pdf', uploaded: true },
                { name: 'Bank Statement', type: 'pdf', uploaded: false }
            ],
            viewingCompleted: true,
            viewingDate: '2025-01-10',
            status: 'approved',
            appliedOn: '2025-01-11',
            lastUpdated: '2025-01-13',
            approvedOn: '2025-01-13'
        },
        {
            id: 3,
            tenant: {
                name: 'Mohammed Hassan',
                email: 'm.hassan@email.com',
                phone: '+971 52 456 7890',
                emiratesId: '784-1995-9876543-3',
                avatar: 'M',
                nationality: 'Egypt'
            },
            employment: {
                status: 'Employed',
                employer: 'Careem',
                position: 'Software Engineer'
            },
            bankDetails: {
                bankName: 'Mashreq Bank',
                accountNumber: '5678901234567',
                iban: 'AE340460567890123456789'
            },
            residents: 1,
            property: {
                id: 3,
                title: 'Business Bay Studio',
                location: 'Business Bay',
                rent: 55000
            },
            moveInDate: '2025-02-01',
            leaseDuration: '12 months',
            message: 'Relocating for work. Need a place close to my office in Business Bay.',
            documents: [
                { name: 'Emirates ID Copy', type: 'pdf', uploaded: true },
                { name: 'Passport Copy', type: 'pdf', uploaded: true },
                { name: 'Salary Certificate', type: 'pdf', uploaded: true },
                { name: 'Bank Statement', type: 'pdf', uploaded: true }
            ],
            viewingCompleted: true,
            viewingDate: '2025-01-08',
            status: 'pending',
            appliedOn: '2025-01-09',
            lastUpdated: '2025-01-09'
        },
        {
            id: 4,
            tenant: {
                name: 'Lisa Chen',
                email: 'lisa.chen@email.com',
                phone: '+971 54 321 0987',
                emiratesId: '784-1992-5432109-4',
                avatar: 'L',
                nationality: 'China'
            },
            employment: {
                status: 'Employed',
                employer: 'Huawei Technologies',
                position: 'Marketing Director'
            },
            bankDetails: {
                bankName: 'FAB',
                accountNumber: '1122334455667',
                iban: 'AE210350112233445566778'
            },
            residents: 1,
            property: {
                id: 4,
                title: 'JBR Beachfront Apt',
                location: 'JBR',
                rent: 120000
            },
            moveInDate: '2025-02-20',
            leaseDuration: '12 months',
            message: 'Love the beachfront location. Perfect for my lifestyle.',
            documents: [
                { name: 'Emirates ID Copy', type: 'pdf', uploaded: true },
                { name: 'Passport Copy', type: 'pdf', uploaded: true },
                { name: 'Salary Certificate', type: 'pdf', uploaded: false },
                { name: 'Bank Statement', type: 'pdf', uploaded: false }
            ],
            viewingCompleted: true,
            viewingDate: '2025-01-05',
            status: 'more_info',
            appliedOn: '2025-01-06',
            lastUpdated: '2025-01-08',
            infoRequested: 'Please provide your salary certificate and latest bank statement.'
        },
        {
            id: 5,
            tenant: {
                name: 'Omar Khalid',
                email: 'omar.k@email.com',
                phone: '+971 56 789 0123',
                emiratesId: '784-1985-1122334-5',
                avatar: 'O',
                nationality: 'Jordan'
            },
            employment: {
                status: 'Self-employed',
                employer: 'Own Business',
                position: 'Business Owner'
            },
            bankDetails: {
                bankName: 'Dubai Islamic Bank',
                accountNumber: '7788990011223',
                iban: 'AE680240778899001122334'
            },
            residents: 3,
            property: {
                id: 1,
                title: 'Marina Tower Apt 1203',
                location: 'Dubai Marina',
                rent: 95000
            },
            moveInDate: '2025-02-01',
            leaseDuration: '12 months',
            message: 'Looking for a premium apartment in Marina.',
            documents: [
                { name: 'Emirates ID Copy', type: 'pdf', uploaded: true },
                { name: 'Passport Copy', type: 'pdf', uploaded: true },
                { name: 'Trade License', type: 'pdf', uploaded: true },
                { name: 'Bank Statement', type: 'pdf', uploaded: true }
            ],
            viewingCompleted: true,
            viewingDate: '2025-01-03',
            status: 'rejected',
            appliedOn: '2025-01-04',
            lastUpdated: '2025-01-07',
            rejectedOn: '2025-01-07',
            rejectionReason: 'Another applicant was selected for this property.'
        }
    ]);

    useEffect(() => {
        const fetchApplications = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem('manazil_token');
                const res = await api.get('/landlords/applications', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success) {
                    setApplications(res.data.applications.map(app => ({
                        id: app.application_id,
                        tenant: {
                            name: app.tenant_name || 'Tenant',
                            email: app.tenant_email || '',
                            phone: app.tenant_phone || '',
                            emiratesId: app.emirates_id || 'N/A',
                            avatar: (app.tenant_name || 'T')[0].toUpperCase(),
                            nationality: app.nationality || 'UAE'
                        },
                        employment: {
                            status: app.employment_status || 'N/A',
                            employer: app.employer || 'N/A',
                            position: app.position || 'N/A'
                        },
                        bankDetails: { bankName: 'N/A', accountNumber: 'N/A', iban: 'N/A' },
                        residents: app.number_of_residents || 1,
                        property: {
                            id: app.property_id,
                            title: app.property_title,
                            location: app.property_location,
                            rent: app.yearly_rate || app.monthly_rate * 12 || 0
                        },
                        moveInDate: app.requested_start_date,
                        leaseDuration: app.requested_rental_type === 'yearly' ? '12 months' : 'Monthly',
                        message: app.additional_comments || '',
                        documents: [],
                        viewingCompleted: true,
                        viewingDate: app.viewing_date,
                        status: app.status === 'submitted' ? 'pending' : app.status,
                        appliedOn: app.submitted_at,
                        lastUpdated: app.submitted_at
                    })));
                }
            } catch (err) {
                console.error('fetchApplications error:', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchApplications();
    }, []);


    const properties = [...new Set(applications.map(app => app.property.title))];

    const filteredApplications = applications.filter(app => {
        const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
        const matchesProperty = filterProperty === 'all' || app.property.title === filterProperty;
        const matchesSearch = !searchQuery ||
            app.tenant.name.toLowerCase().includes(searchQuery.toLowerCaase()) ||
            app.property.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesProperty && matchesSearch;
    });

    const stats = {
        total: applications.length,
        pending: applications.filter(a => a.status === 'pending').length,
        approved: applications.filter(a => a.status === 'approved').length,
        rejected: applications.filter(a => a.status === 'rejected').length
    };

    const handleApprove = async (applicationId) => {
        try {
            await api.put(`/landlords/applications/${applicationId}`, { status: 'approved' });
            setApplications(prev => prev.map(app =>
                app.id === applicationId
                    ? { ...app, status: 'approved', approvedOn: new Date().toISOString().split('T')[0], lastUpdated: new Date().toISOString().split('T')[0] }
                    : app
            ));
            if (selectedApplication?.id === applicationId)
                setSelectedApplication(prev => ({ ...prev, status: 'approved' }));
        } catch (err) {
            console.error('handleApprove error:', err);
        }
    };
    const handleReject = async (applicationId, reason = '') => {
        try {
            await api.put(`/landlords/applications/${applicationId}`, { status: 'rejected' });
            setApplications(prev => prev.map(app =>
                app.id === applicationId
                    ? { ...app, status: 'rejected', rejectedOn: new Date().toISOString().split('T')[0], rejectionReason: reason, lastUpdated: new Date().toISOString().split('T')[0] }
                    : app
            ));
            if (selectedApplication?.id === applicationId)
                setSelectedApplication(prev => ({ ...prev, status: 'rejected' }));
        } catch (err) {
            console.error('handleReject error:', err);
        }
    };


    const handleRequestInfo = (applicationId, request = '') => {
        setApplications(prev => prev.map(app =>
            app.id === applicationId
                ? { ...app, status: 'more_info', infoRequested: request, lastUpdated: new Date().toISOString().split('T')[0] }
                : app
        ));
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending':
                return <span className="status-badge status-pending"><Clock size={12} /> Pending</span>;
            case 'approved':
                return <span className="status-badge status-approved"><CheckCircle size={12} /> Approved</span>;
            case 'rejected':
                return <span className="status-badge status-rejected"><XCircle size={12} /> Rejected</span>;
            default:
                return null;
        }
    };

    const getDocumentStatus = (documents) => {
        const total = documents.length;
        const uploaded = documents.filter(d => d.uploaded).length;
        return { total, uploaded, complete: total === uploaded };
    };

    return (
        <div className="dashboard-layout">
            <LandlordSidebar isOpen={AppsidebarOpen} onClose={() =>AppsetSidebarOpen(false)} />
            <button
                onClick={() => AppsetSidebarOpen(true)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '4px' }}
            >
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
            </button>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div className="header-left">
                        <h1>Applicants</h1>
                        <p>Review and manage tenant applications</p>
                    </div>
                    <div className="header-right">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search applicants..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon icon-dark">
                                <Users size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.total}</span>
                                <span className="stat-label">Total Applications</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-amber">
                                <Clock size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.pending}</span>
                                <span className="stat-label">Pending Review</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-green">
                                <CheckCircle size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.approved}</span>
                                <span className="stat-label">Approved</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-red">
                                <XCircle size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.rejected}</span>
                                <span className="stat-label">Rejected</span>
                            </div>
                        </div>
                    </div>

                    <div className="applicants-container">
                        <div className={`applicants-list ${selectedApplication ? 'with-detail' : ''}`}>
                            <div className="list-header">
                                <h3>Applications</h3>
                                <div className="filter-controls">
                                    <div className="custom-select">
                                        <select
                                            value={filterStatus}
                                            onChange={(e) => setFilterStatus(e.target.value)}
                                        >
                                            <option value="all">All Status</option>
                                            <option value="pending">Pending</option>
                                            <option value="approved">Approved</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                        <ChevronDown size={16} />
                                    </div>

                                    <div className="custom-select">
                                        <select
                                            value={filterProperty}
                                            onChange={(e) => setFilterProperty(e.target.value)}
                                        >
                                            <option value="all">All Properties</option>
                                            {properties.map(prop => (
                                                <option key={prop} value={prop}>{prop}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} />
                                    </div>
                                </div>
                            </div>

                            {isLoading ? (
                                <div className="loading-state">
                                    <div className="spinner-large"></div>
                                    <p>Loading applications...</p>
                                </div>
                            ) : filteredApplications.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon-wrapper">
                                        <Users size={48} />
                                    </div>
                                    <h3>No Applications Found</h3>
                                    <p>
                                        {searchQuery || filterStatus !== 'all' || filterProperty !== 'all'
                                            ? 'Try adjusting your filters or search query.'
                                            : 'You don\'t have any tenant applications yet.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="applications-cards">
                                    {filteredApplications.map(app => (
                                        <div
                                            key={app.id}
                                            className={`application-card ${app.status} ${selectedApplication?.id === app.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedApplication(app)}
                                        >
                                            <div className="card-header">
                                                <div className="tenant-brief">
                                                    <div className="tenant-avatar">{app.tenant.avatar}</div>
                                                    <div>
                                                        <span className="tenant-name">{app.tenant.name}</span>
                                                        <span className="applied-date">Applied {formatDate(app.appliedOn)}</span>
                                                    </div>
                                                </div>
                                                {getStatusBadge(app.status)}
                                            </div>

                                            <div className="card-property">
                                                <Home size={14} />
                                                <span>{app.property.title}</span>
                                            </div>

                                            <div className="card-details">
                                                <div className="detail">
                                                    <DollarSign size={14} />
                                                    <span>AED {app.property.rent.toLocaleString()}/yr</span>
                                                </div>
                                                <div className="detail">
                                                    <Calendar size={14} />
                                                    <span>{formatDate(app.moveInDate)}</span>
                                                </div>
                                            </div>

                                            <div className="card-footer">
                                                <div className="docs-status">
                                                    <FileText size={14} />
                                                    <span>
                            {getDocumentStatus(app.documents).uploaded}/{getDocumentStatus(app.documents).total} docs
                          </span>
                                                    {getDocumentStatus(app.documents).complete ? (
                                                        <CheckCircle size={12} className="doc-complete" />
                                                    ) : (
                                                        <AlertCircle size={12} className="doc-incomplete" />
                                                    )}
                                                </div>
                                                <ChevronRight size={16} className="view-arrow" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {selectedApplication && (
                            <div className="application-detail">
                                <div className="detail-header">
                                    <h3>Application Details</h3>
                                    <button
                                        className="close-detail"
                                        onClick={() => setSelectedApplication(null)}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="detail-content">
                                    <div className="detail-section tenant-profile">
                                        <div className="profile-header">
                                            <div className="large-avatar">{selectedApplication.tenant.avatar}</div>
                                            <div className="profile-info">
                                                <h4>{selectedApplication.tenant.name}</h4>
                                                <span className="nationality">{selectedApplication.tenant.nationality}</span>
                                                {getStatusBadge(selectedApplication.status)}
                                            </div>
                                        </div>

                                        <div className="contact-row">
                                            <a href={`tel:${selectedApplication.tenant.phone}`} className="contact-item">
                                                <Phone size={16} />
                                                <span>{selectedApplication.tenant.phone}</span>
                                            </a>
                                            <a href={`mailto:${selectedApplication.tenant.email}`} className="contact-item">
                                                <Mail size={16} />
                                                <span>{selectedApplication.tenant.email}</span>
                                            </a>
                                        </div>

                                        <div className="info-row">
                                            <span className="info-label">Emirates ID</span>
                                            <span className="info-value">{selectedApplication.tenant.emiratesId}</span>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h5><Briefcase size={16} /> Employment</h5>
                                        <div className="info-grid">
                                            <div className="info-item">
                                                <span className="info-label">Status</span>
                                                <span className="info-value">{selectedApplication.employment.status}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Employer</span>
                                                <span className="info-value">{selectedApplication.employment.employer}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Position</span>
                                                <span className="info-value">{selectedApplication.employment.position}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">No. of Residents</span>
                                                <span className="info-value">{selectedApplication.residents} {selectedApplication.residents === 1 ? 'person' : 'people'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <button
                                            className="btn-view-tenant-profile"
                                            onClick={() => setShowTenantModal(true)}
                                        >
                                            <User size={16} />
                                            View Tenant Profile
                                        </button>
                                    </div>

                                    <div className="detail-section">
                                        <h5><Building size={16} /> Property Applied</h5>
                                        <div className="property-card-mini">
                                            <div className="property-info-mini">
                                                <span className="property-title">{selectedApplication.property.title}</span>
                                                <span className="property-location">
                          <MapPin size={12} /> {selectedApplication.property.location}
                        </span>
                                            </div>
                                            <div className="property-rent">
                                                <span className="rent-amount">AED {selectedApplication.property.rent.toLocaleString()}</span>
                                                <span className="rent-period">/year</span>
                                            </div>
                                        </div>

                                        <div className="info-grid">
                                            <div className="info-item">
                                                <span className="info-label">Move-in Date</span>
                                                <span className="info-value">{formatDate(selectedApplication.moveInDate)}</span>
                                            </div>
                                            <div className="info-item">
                                                <span className="info-label">Lease Duration</span>
                                                <span className="info-value">{selectedApplication.leaseDuration}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedApplication.message && (
                                        <div className="detail-section">
                                            <h5><MessageCircle size={16} /> Message from Tenant</h5>
                                            <p className="tenant-message">{selectedApplication.message}</p>
                                        </div>
                                    )}

                                    <div className="detail-section">
                                        <h5><FileText size={16} /> Documents</h5>
                                        <div className="documents-list">
                                            {selectedApplication.documents.map((doc, index) => (
                                                <div key={index} className={`document-item ${doc.uploaded ? 'uploaded' : 'missing'}`}>
                                                    <div className="doc-info">
                                                        <FileText size={16} />
                                                        <span>{doc.name}</span>
                                                    </div>
                                                    {doc.uploaded ? (
                                                        <button className="btn-download">
                                                            <Download size={14} />
                                                        </button>
                                                    ) : (
                                                        <span className="missing-badge">Missing</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {selectedApplication.status === 'more_info' && selectedApplication.infoRequested && (
                                        <div className="detail-section info-requested">
                                            <h5><AlertCircle size={16} /> Information Requested</h5>
                                            <p>{selectedApplication.infoRequested}</p>
                                        </div>
                                    )}

                                    {selectedApplication.status === 'rejected' && selectedApplication.rejectionReason && (
                                        <div className="detail-section rejection-info">
                                            <h5><XCircle size={16} /> Rejection Reason</h5>
                                            <p>{selectedApplication.rejectionReason}</p>
                                        </div>
                                    )}
                                </div>

                                {selectedApplication.status === 'pending' && (
                                    <div className="detail-actions">
                                        <button
                                            className="btn-approve"
                                            onClick={() => handleApprove(selectedApplication.id)}
                                        >
                                            <Check size={18} />
                                            Approve
                                        </button>
                                        <button
                                            className="btn-reject"
                                            onClick={() => handleReject(selectedApplication.id, 'Application does not meet requirements.')}
                                        >
                                            <X size={18} />
                                            Reject
                                        </button>
                                    </div>
                                )}

                                {selectedApplication.status === 'approved' && (
                                    <div className="detail-actions approved-actions">
                                        <div className="approved-message">
                                            <CheckCircle size={20} />
                                            <span>Application approved on {formatDate(selectedApplication.approvedOn)}</span>
                                        </div>
                                        <button className="btn-start-lease"onClick={() => navigate('/landlord/leases', {
                                            state: { applicationId: selectedApplication.id }
                                        })}>
                                            Start Lease Process
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {showTenantModal && selectedApplication && (
                        <div className="pl-mini-overlay" onClick={() => setShowTenantModal(false)}>
                            <div className="pl-mini-modal" onClick={(e) => e.stopPropagation()}>
                                <div className="pl-mini-modal__header">
                                    <h3>Tenant Profile</h3>
                                    <button onClick={() => setShowTenantModal(false)}><X size={20} /></button>
                                </div>
                                <div className="pl-mini-modal__body">
                                    <div className="pl-mini-modal__avatar">
                                        {selectedApplication.tenant.avatar}
                                    </div>
                                    <div className="pl-mini-modal__name">
                                        {selectedApplication.tenant.name}
                                    </div>
                                    <div className="pl-mini-modal__rows">
                                        <div className="pl-mini-modal__row">
                                            <span>Nationality</span>
                                            <span>{selectedApplication.tenant.nationality}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Emirates ID</span>
                                            <span>{selectedApplication.tenant.emiratesId}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Phone</span>
                                            <a href={`tel:${selectedApplication.tenant.phone}`} className="pl-mini-modal__link">
                                                {selectedApplication.tenant.phone}
                                            </a>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Email</span>
                                            <a href={`mailto:${selectedApplication.tenant.email}`} className="pl-mini-modal__link">
                                                {selectedApplication.tenant.email}
                                            </a>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Employment</span>
                                            <span>{selectedApplication.employment.status}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Employer</span>
                                            <span>{selectedApplication.employment.employer}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Position</span>
                                            <span>{selectedApplication.employment.position}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Residents</span>
                                            <span>{selectedApplication.residents} {selectedApplication.residents === 1 ? 'person' : 'people'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}