import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/LandLordDashboard.css';
import AddPropertyModal from '../components/AddPropertyModal';

import {
    Home, Plus, Users, MessageSquare, CreditCard, Star,
    BarChart3, TrendingUp, DollarSign, Building,
    User, Settings, LogOut, Bell, Search,
    Calendar, ChevronRight, Eye, AlertCircle,
    CheckCircle, Clock, ArrowUpRight, ArrowDownRight
} from 'lucide-react';


export default function LandlordDashboard() {
    const navigate = useNavigate();
    const { user, profile } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');

    const stats = {
        totalProperties: 12,
        occupiedProperties: 10,
        monthlyRevenue: 85000,
        pendingApplications: 8,
        activeComplaints: 3
    };

    const [isAddPropertyModalOpen, setIsAddPropertyModalOpen] = useState(false);
    const handleSaveProperty = (propertyData) => {
        console.log('New property saved:', propertyData);
    }

//simulatef dta to REMOVE!!!
    const recentApplications = [
        { id: 1, name: 'Ahmed Al-Rashid', property: 'Marina Tower Apt 1203', date: '2025-01-28', status: 'pending', avatar: 'A' },
        { id: 2, name: 'Sarah Johnson', property: 'Downtown Villa', date: '2025-01-27', status: 'approved', avatar: 'S' },
        { id: 3, name: 'Mohammed Hassan', property: 'Business Bay Studio', date: '2025-01-26', status: 'pending', avatar: 'M' },
    ];

    const activeIssues = [
        { id: 1, tenant: 'Ali Mahmoud', property: 'Marina Tower Apt 1203', issue: 'AC not working', priority: 'high', status: 'open' },
        { id: 2, tenant: 'Fatima Al-Zahra', property: 'Downtown Villa', issue: 'Water leakage in bathroom', priority: 'high', status: 'in-progress' },
    ];

    const upcomingPayments = [
        { id: 1, tenant: 'Ali Mahmoud', property: 'Marina Tower Apt 1203', amount: 8500, dueDate: '2025-02-01', status: 'upcoming' },
        { id: 2, tenant: 'John Smith', property: 'JBR Beachfront Apt', amount: 12000, dueDate: '2025-02-03', status: 'upcoming' },
        { id: 3, tenant: 'Fatima Al-Zahra', property: 'Downtown Villa', amount: 15000, dueDate: '2025-02-05', status: 'upcoming' },
    ];

    const navItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties' },
        { id: 'applicants', icon: Users, label: 'Applicants' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments' },
        { id: 'reviews', icon: Star, label: 'Reviews' }
    ];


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
                                onClick={() => setActiveTab(item.id)}
                                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                                {item.id === 'applicants' && stats.pendingApplications > 0 && (
                                    <span className="nav-badge badge-amber">{stats.pendingApplications}</span>
                                )}
                                {item.id === 'complaints' && stats.activeComplaints > 0 && (
                                    <span className="nav-badge badge-red">{stats.activeComplaints}</span>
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
    <span className="user-name">
        {profile?.full_name || 'Landlord'}
    </span>
                                <span className="user-role">
        {user?.role === 'landlord' ? 'Landlord' : 'User'}
    </span>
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
                        <button className="notification-btn">
                            <Bell size={20} />
                            {stats.activeComplaints > 0 && (
                                <span className="notif-badge">{stats.activeComplaints}</span>
                            )}
                        </button>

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
                            <div className="stat-trend trend-up">
                                <ArrowUpRight size={14} />
                                <span>+2</span>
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
                            <div className="stat-trend trend-up">
                                <ArrowUpRight size={14} />
                                <span>+8.9%</span>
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
                            <div className="stat-trend trend-warning">
                                <Clock size={14} />
                                <span>Action needed</span>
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

                            <button className="action-card action-green" onClick={() => setActiveTab('applicants')}>
                                <Users size={20} />
                                <span>View Applicants</span>
                            </button>
                            <button className="action-card action-amber" onClick={() => setActiveTab('complaints')}>
                                <MessageSquare size={20} />
                                <span>Check Issues</span>
                            </button>
                            <button className="action-card action-dark" onClick={() => setActiveTab('payments')}>
                                <CreditCard size={20} />
                                <span>Track Payments</span>
                            </button>
                        </div>
                    </div>


                    <div className="main-grid">

                        <div className="dashboard-card">
                            <div className="card-header">
                                <h3>Recent Applications</h3>
                                <button className="view-all-btn" onClick={() => setActiveTab('applicants')}>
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
                                <button className="view-all-btn" onClick={() => setActiveTab('complaints')}>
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
                            <button className="view-all-btn" onClick={() => setActiveTab('payments')}>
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


                    <div className="metrics-grid">
                        <div className="metric-card">
                            <div className="metric-icon icon-green">
                                <TrendingUp size={24} />
                            </div>
                            <div className="metric-value">98.5%</div>
                            <div className="metric-label">Collection Rate</div>
                        </div>
                        <div className="metric-card">
                            <div className="metric-icon icon-amber">
                                <Calendar size={24} />
                            </div>
                            <div className="metric-value">2.3 days</div>
                            <div className="metric-label">Avg. Time to Fill</div>
                        </div>
                        <div className="metric-card">
                            <div className="metric-icon icon-red">
                                <Star size={24} />
                            </div>
                            <div className="metric-value">4.8</div>
                            <div className="metric-label">Tenant Rating</div>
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