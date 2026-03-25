import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home, Users, MessageSquare, CreditCard, Star,
  BarChart3, User, Settings, LogOut, Bell, Search,
  ChevronDown, Calendar, Clock, CheckCircle,
  AlertCircle, Send, X, Building,
  CalendarClock, AlertTriangle
} from 'lucide-react';
import '../css/Payments.css';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext';

export default function Payments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('payments');
  const [activeView, setActiveView] = useState('upcoming');
  const [filterProperty, setFilterProperty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [reminderSending, setReminderSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [payments, setPayments] = useState([]);

  const navItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
    { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
    { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
    { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
    { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
    { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
  ];

  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/landlords/payments');
      if (res.data.success) {
        setPayments(res.data.payments.map(p => ({
          id: p.payment_id,
          lease_id: p.lease_id,
          tenant: {
            id: p.tenant_user_id,
            full_name: p.tenant_name || 'Tenant',
            email: p.tenant_email || '',
            phone: p.tenant_phone || ''
          },
          property: {
            id: p.property_id,
            title: p.property_title,
            location: p.property_location
          },
          amount: parseFloat(p.amount),
          due_date: p.due_date,
          paid_date: p.paid_date,
          status: p.payment_status,
          payment_method: p.payment_notes || null,
          reminder_sent: false
        })));
      }
    } catch (err) {
      console.error('fetchPayments error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const properties = [...new Map(payments.map(p => [p.property.id, p.property])).values()];

  const getDaysStatus = (dueDate, status) => {
    if (status === 'paid') return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { type: 'overdue', days: Math.abs(diffDays) };
    if (diffDays === 0) return { type: 'today', days: 0 };
    if (diffDays <= 3) return { type: 'soon', days: diffDays };
    return { type: 'upcoming', days: diffDays };
  };

  const getFilteredPayments = () => {
    let filtered = [...payments];
    if (activeView === 'upcoming') {
      filtered = filtered.filter(p => {
        if (p.status === 'paid') return false;
        const days = getDaysStatus(p.due_date, p.status);
        return days && days.type !== 'overdue';
      });
    } else if (activeView === 'overdue') {
      filtered = filtered.filter(p => {
        if (p.status === 'paid') return false;
        const days = getDaysStatus(p.due_date, p.status);
        return days && days.type === 'overdue';
      });
    } else {
      filtered = filtered.filter(p => p.status === 'paid');
    }
    if (filterProperty !== 'all') {
      filtered = filtered.filter(p => p.property.id?.toString() === filterProperty);
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
          p.tenant.full_name.toLowerCase().includes(query) ||
          p.property.title.toLowerCase().includes(query)
      );
    }
    filtered.sort((a, b) =>
        activeView === 'paid'
            ? new Date(b.paid_date) - new Date(a.paid_date)
            : new Date(a.due_date) - new Date(b.due_date)
    );
    return filtered;
  };

  const filteredPayments = getFilteredPayments();

  const upcomingCount = payments.filter(p => {
    if (p.status === 'paid') return false;
    const d = getDaysStatus(p.due_date, p.status);
    return d && d.type !== 'overdue';
  }).length;

  const overdueCount = payments.filter(p => {
    if (p.status === 'paid') return false;
    const d = getDaysStatus(p.due_date, p.status);
    return d && d.type === 'overdue';
  }).length;

  const markAsPaid = async (paymentId, method) => {
    try {
      await api.put(`/landlords/payments/${paymentId}/paid`, { payment_method: method });
      await fetchPayments();
    } catch (err) {
      console.error('markAsPaid error:', err);
    }
  };

  const openReminderModal = (payment) => {
    setSelectedPayment(payment);
    setShowReminderModal(true);
  };

  const sendReminder = async () => {
    if (!selectedPayment || reminderSending) return;
    setReminderSending(true);
    try {
      await api.post(`/landlords/payments/${selectedPayment.id}/remind`);
      setPayments(prev => prev.map(p =>
          p.id === selectedPayment.id ? { ...p, reminder_sent: true } : p
      ));
      setShowReminderModal(false);
      setSelectedPayment(null);
      alert('Reminder email sent successfully!');
    } catch (err) {
      console.error('sendReminder error:', err);
      alert('Failed to send reminder. Please try again.');
    } finally {
      setReminderSending(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-AE', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const formatCurrency = (amount) => `AED ${Number(amount).toLocaleString()}`;

  return (
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="sidebar-inner">
            <Link to="/" className="sidebar-logo">
              <div className="logo-icon"><span>م</span></div>
              <div className="logo-text">
                <span className="logo-title">Manazil</span>
                <span className="logo-subtitle">Landlord Portal</span>
              </div>
            </Link>
            <nav className="sidebar-nav">
              {navItems.map((item) => (
                  <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); navigate(item.path); }}
                      className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
              ))}
            </nav>
            <div className="sidebar-user">
              <div className="user-info">
                <div className="user-avatar"><User size={18} /></div>
                <div className="user-details">
                  <span className="user-name">{user?.full_name || 'Landlord'}</span>
                  <span className="user-role">Landlord</span>
                </div>
              </div>
              <div className="user-actions">
                <button className="action-btn" title="Settings"><Settings size={18} /></button>
                <button className="action-btn" title="Logout"><LogOut size={18} /></button>
              </div>
            </div>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-header">
            <div className="header-left">
              <h1>Payments</h1>
              <p>Track rent payments and send reminders</p>
            </div>
            <div className="header-right">
              <div className="search-box">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search payments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="notification-btn"><Bell size={20} /></button>
            </div>
          </header>

          <div className="dashboard-content">
            <div className="view-toggle">
              <button className={`toggle-btn ${activeView === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveView('upcoming')}>
                <CalendarClock size={18} />
                Upcoming
                {upcomingCount > 0 && <span className="toggle-count">{upcomingCount}</span>}
              </button>
              <button className={`toggle-btn overdue ${activeView === 'overdue' ? 'active' : ''}`} onClick={() => setActiveView('overdue')}>
                <AlertCircle size={18} />
                Overdue
                {overdueCount > 0 && <span className="toggle-count red">{overdueCount}</span>}
              </button>
              <button className={`toggle-btn ${activeView === 'paid' ? 'active' : ''}`} onClick={() => setActiveView('paid')}>
                <CheckCircle size={18} />
                Paid
              </button>
            </div>

            <div className="payments-section">
              <div className="section-header">
                <h3>
                  {activeView === 'upcoming' && 'Upcoming Payments'}
                  {activeView === 'overdue' && 'Overdue Payments'}
                  {activeView === 'paid' && 'Payment History'}
                </h3>
                <div className="filter-controls">
                  <div className="custom-select">
                    <select value={filterProperty} onChange={(e) => setFilterProperty(e.target.value)}>
                      <option value="all">All Properties</option>
                      {properties.map(prop => (
                          <option key={prop.id} value={prop.id?.toString()}>{prop.title}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              {isLoading ? (
                  <div className="loading-state">
                    <div className="spinner-large"></div>
                    <p>Loading payments...</p>
                  </div>
              ) : filteredPayments.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon-wrapper">
                      {activeView === 'upcoming' && <CalendarClock size={48} />}
                      {activeView === 'overdue' && <AlertCircle size={48} />}
                      {activeView === 'paid' && <CheckCircle size={48} />}
                    </div>
                    <h3>
                      {activeView === 'upcoming' && 'No Upcoming Payments'}
                      {activeView === 'overdue' && 'No Overdue Payments'}
                      {activeView === 'paid' && 'No Payment History'}
                    </h3>
                    <p>
                      {activeView === 'upcoming' && 'No payments due soon.'}
                      {activeView === 'overdue' && 'No overdue payments.'}
                      {activeView === 'paid' && 'No completed payments yet.'}
                    </p>
                  </div>
              ) : (
                  <div className="payments-list">
                    {filteredPayments.map(payment => {
                      const daysStatus = getDaysStatus(payment.due_date, payment.status);
                      return (
                          <div key={payment.id} className={`payment-card ${payment.status}`}>
                            <div className="payment-left">
                              <div className="tenant-avatar">
                                {payment.tenant.full_name.charAt(0).toUpperCase()}
                              </div>
                              <div className="payment-info">
                                <h4 className="tenant-name">{payment.tenant.full_name}</h4>
                                <div className="property-row">
                                  <Building size={14} />
                                  <span>{payment.property.title}</span>
                                </div>
                                <div className="date-row">
                                  <Calendar size={14} />
                                  <span>
                                                            {payment.status === 'paid'
                                                                ? `Paid on ${formatDate(payment.paid_date)}`
                                                                : `Due ${formatDate(payment.due_date)}`}
                                                        </span>
                                </div>
                              </div>
                            </div>

                            <div className="payment-center">
                              <span className="payment-amount">{formatCurrency(payment.amount)}</span>
                              <span className="payment-type">Rent</span>
                              {payment.status === 'paid' && payment.payment_method && (
                                  <span className="payment-method">{payment.payment_method}</span>
                              )}
                            </div>

                            <div className="payment-right">
                              {payment.status === 'paid' && (
                                  <div className="status-badge status-paid">
                                    <CheckCircle size={14} /> Paid
                                  </div>
                              )}

                              {payment.status !== 'paid' && daysStatus?.type === 'overdue' && (
                                  <>
                                    <div className="status-badge status-overdue">
                                      <AlertCircle size={14} />
                                      {daysStatus.days} days overdue
                                    </div>
                                    <div className="payment-actions">
                                      <button className="btn-remind" onClick={() => openReminderModal(payment)}>
                                        <Send size={14} />
                                        {payment.reminder_sent ? 'Remind Again' : 'Send Reminder'}
                                      </button>
                                      <div className="mark-paid-dropdown">
                                        <button className="btn-mark-paid">
                                          <CheckCircle size={14} /> Mark Paid
                                        </button>
                                        <div className="dropdown-content">
                                          <button onClick={() => markAsPaid(payment.id, 'bank_transfer')}>Bank Transfer</button>
                                          <button onClick={() => markAsPaid(payment.id, 'cheque')}>Cheque</button>
                                          <button onClick={() => markAsPaid(payment.id, 'card')}>Card Payment</button>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                              )}

                              {payment.status !== 'paid' && daysStatus?.type !== 'overdue' && (
                                  <>
                                    <div className={`status-badge status-${daysStatus?.type}`}>
                                      {daysStatus?.type === 'today' && <><AlertTriangle size={14} /> Due Today</>}
                                      {daysStatus?.type === 'soon' && <><Clock size={14} /> Due in {daysStatus.days} days</>}
                                      {daysStatus?.type === 'upcoming' && <><CalendarClock size={14} /> In {daysStatus.days} days</>}
                                    </div>
                                    <div className="payment-actions">
                                      <button className="btn-remind" onClick={() => openReminderModal(payment)}>
                                        <Send size={14} /> Send Reminder
                                      </button>
                                      <div className="mark-paid-dropdown">
                                        <button className="btn-mark-paid">
                                          <CheckCircle size={14} /> Mark Paid
                                        </button>
                                        <div className="dropdown-content">
                                          <button onClick={() => markAsPaid(payment.id, 'bank_transfer')}>Bank Transfer</button>
                                          <button onClick={() => markAsPaid(payment.id, 'cheque')}>Cheque</button>
                                          <button onClick={() => markAsPaid(payment.id, 'card')}>Card Payment</button>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                              )}
                            </div>
                          </div>
                      );
                    })}
                  </div>
              )}
            </div>
          </div>
        </main>

        {showReminderModal && selectedPayment && (
            <div className="modal-overlay" onClick={() => setShowReminderModal(false)}>
              <div className="reminder-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Send Payment Reminder</h3>
                  <button className="close-btn" onClick={() => setShowReminderModal(false)}>
                    <X size={20} />
                  </button>
                </div>
                <div className="modal-body">
                  <div className="reminder-recipient">
                    <div className="recipient-avatar">
                      {selectedPayment.tenant.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="recipient-info">
                      <span className="recipient-name">{selectedPayment.tenant.full_name}</span>
                      <span className="recipient-property">{selectedPayment.property.title}</span>
                      <span className="recipient-amount">
                                        {formatCurrency(selectedPayment.amount)} due {formatDate(selectedPayment.due_date)}
                                    </span>
                    </div>
                  </div>
                  <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '16px', margin: '16px 0' }}>
                    <p style={{ margin: 0, color: '#374151', fontSize: '14px' }}>
                      <strong>An email reminder will be sent to:</strong><br />
                      {selectedPayment.tenant.email}
                    </p>
                    <p style={{ margin: '8px 0 0', color: '#6b7280', fontSize: '13px' }}>
                      The email will include the property name, amount due, and due date.
                    </p>
                  </div>
                </div>
                <div className="modal-actions">
                  <button className="btn-cancel" onClick={() => setShowReminderModal(false)}>
                    Cancel
                  </button>
                  <button className="btn-send" onClick={sendReminder} disabled={reminderSending}>
                    <Send size={16} />
                    {reminderSending ? 'Sending...' : 'Send Email Reminder'}
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}