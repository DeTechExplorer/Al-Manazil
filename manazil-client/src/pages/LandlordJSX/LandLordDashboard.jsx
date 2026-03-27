import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../css/Landlord/LandLordDashboard.css';
import AddPropertyModal from '../../components/AddPropertyModal.jsx';
import LandlordSidebar from './LandlordSidebar.jsx';
import api from '../../api/axiosClient.js';

import {
    Home, Plus, Users, MessageSquare, CreditCard, Star,
    BarChart3, TrendingUp, DollarSign, Building,
    User, Settings, LogOut, Search,
    Calendar, ChevronRight, Eye, AlertCircle,FileSignature,
    CheckCircle, Clock, ArrowUpRight, ArrowDownRight
} from 'lucide-react';


export default function LandlordDashboard() {
    const navigate = useNavigate();
    const { user, profile } = useAuth();
    const [dasidebarOpen, dasetSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        totalProperties: 0,
        occupiedProperties: 0,
        monthlyRevenue: 0,
        pendingApplications: 0,
        activeComplaints: 0,
        pendingViewings: 0
    });
    const [recentApplications, setRecentApplications] = useState([]);
    const [activeIssues, setActiveIssues] = useState([]);
    const [upcomingPayments, setUpcomingPayments] = useState([]);

    const [isAddPropertyModalOpen, setIsAddPropertyModalOpen] = useState(false);
    const handleSaveProperty = async (propertyData) => {
        try {
            const response = await api.post('/properties', {
                title: propertyData.title,
                description: propertyData.description || '',
                location: propertyData.neighbourhood || propertyData.address,
                emirate: propertyData.emirate,
                bedrooms: parseInt(propertyData.bedrooms) || 0,
                bathrooms: parseInt(propertyData.bathrooms) || 0,
                area_sqft: parseInt(propertyData.area) || null,
                yearly_rate: parseFloat(propertyData.rent) || null,
                monthly_rate: propertyData.rent ? parseFloat(propertyData.rent) / 12 : null,
                rental_types: ['yearly', 'monthly'],
                property_type: propertyData.type?.toLowerCase() || 'apartment',
                furnishing_status: propertyData.furnished?.toLowerCase() || 'unfurnished',
                available_from: propertyData.availableFrom || null,
                amenities: propertyData.amenities || [],
                parking: propertyData.parking || null,
            });
            if (response.data.property_id) {
                setIsAddPropertyModalOpen(false);
            }
        } catch (error) {
            console.log('New property saved:', propertyData);
        }
    };


    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            const [propertiesRes, applicationsRes, complaintsRes, paymentsRes] = await Promise.all([
                api.get('/properties/landlord/my-properties'),
                api.get('/landlords/applications'),
                api.get('/landlords/complaints'),
                api.get('/landlords/payments'),
            ]);

            const properties = propertiesRes.data.properties || [];
            const applications = applicationsRes.data.applications || [];
            const complaints = complaintsRes.data.complaints || [];
            const payments = paymentsRes.data.payments || [];

            const occupied = properties.filter(p => p.property_status === 'occupied').length;
            const monthlyRevenue = properties
                .filter(p => p.property_status === 'occupied')
                .reduce((sum, p) => sum + (parseFloat(p.monthly_rate) || 0), 0);

            setStats({
                totalProperties: properties.length,
                occupiedProperties: occupied,
                monthlyRevenue: Math.round(monthlyRevenue),
                pendingApplications: applications.filter(a => a.status === 'submitted' || a.status === 'under_review').length,
                activeComplaints: complaints.filter(c => c.status !== 'resolved').length,
                pendingViewings: 0
            });

            setRecentApplications(
                applications.slice(0, 3).map(a => ({
                    id: a.application_id,
                    name: a.tenant_name || 'Tenant',
                    property: a.property_title,
                    date: new Date(a.submitted_at).toLocaleDateString('en-AE'),
                    status: a.status,
                    avatar: (a.tenant_name || 'T')[0].toUpperCase()
                }))
            );

            setActiveIssues(
                complaints.filter(c => c.status !== 'resolved').slice(0, 3).map(c => ({
                    id: c.request_id,
                    tenant: c.tenant_name || 'Tenant',
                    property: c.property_title,
                    issue: c.title,
                    status: c.status
                }))
            );

            setUpcomingPayments(
                payments.filter(p => p.payment_status === 'pending').slice(0, 3).map(p => ({
                    id: p.payment_id,
                    tenant: p.tenant_name || 'Tenant',
                    property: p.property_title,
                    amount: parseFloat(p.amount),
                    dueDate: new Date(p.due_date).toLocaleDateString('en-AE'),
                    status: p.payment_status
                }))
            );

        } catch (err) {
            console.error('fetchDashboardData error:', err);
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="dashboard-layout">
            <LandlordSidebar isOpen={dasidebarOpen} onClose={() => dasetSidebarOpen(false)} />

            <button
                onClick={() => dasetSidebarOpen(true)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '4px' }}
            >
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
                <span style={{ display: 'block', width: '20px', height: '2px', background: 'var(--gray-600)' }}></span>
            </button>
            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div className="header-left">
                        <h1>Dashboard</h1>
                        <p>
                        Welcome back, {profile?.full_name || 'Landlord'}! Here's your property overview.
                        </p>
                    </div>
                    <div className="header-right">
                        <div className="search-box">
                            <Search size={18} />
                            <input type="text" placeholder="Search..." />
                        </div>

                    </div>
                </header>


                <div className="dashboard-content">

                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon icon-red">
                                <Building size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.totalProperties}</span>
                                <span className="stat-label">Total Properties</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-green">
                                <Home size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.occupiedProperties}/{stats.totalProperties}</span>
                                <span className="stat-label">Occupied</span>
                            </div>
                            <div className="stat-trend trend-up">
                                <span>{Math.round((stats.occupiedProperties / stats.totalProperties) * 100)}%</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-amber">
                                <DollarSign size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">AED {stats.monthlyRevenue.toLocaleString()}</span>
                                <span className="stat-label">Monthly Revenue</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-dark">
                                <Users size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.pendingApplications}</span>
                                <span className="stat-label">Pending Applications</span>
                            </div>
                        </div>
                    </div>


                    <div className="quick-actions">
                        <h3>Quick Actions</h3>
                        <div className="actions-grid">
                            <button
                                className="action-card action-red"
                                onClick={() => setIsAddPropertyModalOpen(true)}
                            >
                                <Plus size={20} />
                                <span>Add Property</span>
                            </button>

                            <button className="action-card action-green" onClick={() => navigate('/landlord/applicants')}>
                                <Users size={20} />
                                <span>View Applicants</span>
                            </button>
                            <button className="action-card action-amber" onClick={() => navigate('/landlord/complaints')}>
                                <MessageSquare size={20} />
                                <span>Check Issues</span>
                            </button>
                            <button
                                className="action-card action-green"
                                onClick={() => navigate('/landlord/viewings')}
                            >
                                <Calendar size={20} />
                                <span>Viewing Requests</span>
                            </button>
                        </div>
                    </div>


                    <div className="main-grid">

                        <div className="dashboard-card">
                            <div className="card-header">
                                <h3>Recent Applications</h3>
                                <button className="view-all-btn" onClick={() => navigate('/landlord/applicants')}>
                                    View All <ChevronRight size={16} />
                                </button>
                            </div>
                            <div className="card-content">
                                {recentApplications.map((app) => (
                                    <div key={app.id} className="list-item">
                                        <div className="item-avatar">{app.avatar}</div>
                                        <div className="item-info">
                                            <span className="item-title">{app.name}</span>
                                            <span className="item-subtitle">{app.property}</span>
                                            <span className="item-date">{app.date}</span>
                                        </div>
                                        <span className={`status-badge status-${app.status}`}>
                      {app.status}
                    </span>
                                    </div>
                                ))}
                            </div>
                        </div>


                        <div className="dashboard-card">
                            <div className="card-header">
                                <h3>Active Issues</h3>
                                <button className="view-all-btn" onClick={() => setActiveTab('/landlord/complaints')}>
                                    View All <ChevronRight size={16} />
                                </button>
                            </div>
                            <div className="card-content">
                                {activeIssues.map((issue) => (
                                    <div key={issue.id} className="list-item">
                                        <div className={`item-priority priority-${issue.priority}`}>
                                            <AlertCircle size={18} />
                                        </div>
                                        <div className="item-info">
                                            <span className="item-title">{issue.issue}</span>
                                            <span className="item-subtitle">{issue.tenant}</span>
                                            <span className="item-date">{issue.property}</span>
                                        </div>
                                        <span className={`status-badge status-${issue.status}`}>
                      {issue.status === 'in-progress' ? 'In Progress' : issue.status}
                    </span>
                                    </div>
                                ))}
                                {activeIssues.length === 0 && (
                                    <div className="empty-state">
                                        <CheckCircle size={32} />
                                        <span>No active issues</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>


                    <div className="dashboard-card full-width">
                        <div className="card-header">
                            <h3>Upcoming Payments</h3>
                            <button className="view-all-btn" onClick={() => setActiveTab('/landlord/payments')}>
                                View All <ChevronRight size={16} />
                            </button>
                        </div>
                        <div className="payments-table">
                            <div className="table-header">
                                <span>Tenant</span>
                                <span>Property</span>
                                <span>Amount</span>
                                <span>Due Date</span>
                                <span>Status</span>
                            </div>
                            {upcomingPayments.map((payment) => (
                                <div key={payment.id} className="table-row">
                                    <span className="tenant-name">{payment.tenant}</span>
                                    <span className="property-name">{payment.property}</span>
                                    <span className="amount">AED {payment.amount.toLocaleString()}</span>
                                    <span className="due-date">{payment.dueDate}</span>
                                    <span className={`status-badge status-${payment.status}`}>
                    {payment.status}
                  </span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </main>

            <AddPropertyModal
                isOpen={isAddPropertyModalOpen}
                onClose={() => setIsAddPropertyModalOpen(false)}
                onSave={handleSaveProperty}
            />

        </div>
    );
}