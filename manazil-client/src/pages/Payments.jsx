import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home, Users, MessageSquare, CreditCard, Star,
  BarChart3, User, Settings, LogOut, Bell, Search,
  ChevronDown, Calendar, Clock, CheckCircle,
  AlertCircle, Send, X, Filter, Building,
  BanknoteIcon, CalendarClock, History, AlertTriangle
} from 'lucide-react';
import '../css/Payments.css';

export default function Payments() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('payments');
  const [activeView, setActiveView] = useState('upcoming');
  const [filterProperty, setFilterProperty] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [reminderType, setReminderType] = useState('email');
  const [reminderMessage, setReminderMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const navItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
    { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
    { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
    { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
    { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
    { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
  ];


  const [payments, setPayments] = useState([]);


  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const simulatedPayments = [
        {
          id: 1,
          lease_id: 1,
          tenant: {
            id: 1,
            full_name: 'Ali Mahmoud',
            email: 'ali.mahmoud@email.com',
            phone: '+971 50 123 4567'
          },
          property: {
            id: 1,
            title: 'Marina Tower Apt 1203',
            location: 'Dubai Marina'
          },
          amount: 8500,
          due_date: '2025-02-01',
          paid_date: null,
          payment_method: null,
          status: 'pending',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: null,
          created_at: '2025-01-01',
          reminder_sent: false,
          reminder_sent_at: null
        },
        {
          id: 2,
          lease_id: 2,
          tenant: {
            id: 2,
            full_name: 'Fatima Al-Zahra',
            email: 'fatima.zahra@email.com',
            phone: '+971 55 987 6543'
          },
          property: {
            id: 2,
            title: 'Downtown Villa',
            location: 'Downtown Dubai'
          },
          amount: 15000,
          due_date: '2025-02-05',
          paid_date: null,
          payment_method: null,
          status: 'pending',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: null,
          created_at: '2025-01-01',
          reminder_sent: false,
          reminder_sent_at: null
        },
        {
          id: 3,
          lease_id: 3,
          tenant: {
            id: 3,
            full_name: 'John Smith',
            email: 'john.smith@email.com',
            phone: '+971 52 456 7890'
          },
          property: {
            id: 3,
            title: 'Business Bay Studio',
            location: 'Business Bay'
          },
          amount: 5500,
          due_date: '2025-01-25',
          paid_date: null,
          payment_method: null,
          status: 'overdue',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: null,
          created_at: '2025-01-01',
          reminder_sent: true,
          reminder_sent_at: '2025-01-26'
        },
        {
          id: 4,
          lease_id: 4,
          tenant: {
            id: 4,
            full_name: 'Sarah Johnson',
            email: 'sarah.johnson@email.com',
            phone: '+971 56 789 0123'
          },
          property: {
            id: 2,
            title: 'Downtown Villa',
            location: 'Downtown Dubai'
          },
          amount: 15000,
          due_date: '2025-01-15',
          paid_date: '2025-01-14',
          payment_method: 'bank_transfer',
          status: 'paid',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: 'TRF-2025-0114-001',
          created_at: '2025-01-01',
          reminder_sent: false,
          reminder_sent_at: null
        },
        {
          id: 5,
          lease_id: 1,
          tenant: {
            id: 1,
            full_name: 'Ali Mahmoud',
            email: 'ali.mahmoud@email.com',
            phone: '+971 50 123 4567'
          },
          property: {
            id: 1,
            title: 'Marina Tower Apt 1203',
            location: 'Dubai Marina'
          },
          amount: 8500,
          due_date: '2025-01-01',
          paid_date: '2025-01-01',
          payment_method: 'cheque',
          status: 'paid',
          payment_type: 'rent',
          cheque_number: 'CHQ-001234',
          bank_reference: null,
          created_at: '2024-12-01',
          reminder_sent: false,
          reminder_sent_at: null
        },
        {
          id: 6,
          lease_id: 3,
          tenant: {
            id: 3,
            full_name: 'John Smith',
            email: 'john.smith@email.com',
            phone: '+971 52 456 7890'
          },
          property: {
            id: 3,
            title: 'Business Bay Studio',
            location: 'Business Bay'
          },
          amount: 5500,
          due_date: '2024-12-25',
          paid_date: '2024-12-24',
          payment_method: 'bank_transfer',
          status: 'paid',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: 'TRF-2024-1224-003',
          created_at: '2024-12-01',
          reminder_sent: false,
          reminder_sent_at: null
        },
        {
          id: 7,
          lease_id: 5,
          tenant: {
            id: 5,
            full_name: 'Omar Al-Rashid',
            email: 'omar.rashid@email.com',
            phone: '+971 50 111 2222'
          },
          property: {
            id: 4,
            title: 'JBR Beachfront Apt',
            location: 'JBR'
          },
          amount: 12000,
          due_date: '2025-02-10',
          paid_date: null,
          payment_method: null,
          status: 'pending',
          payment_type: 'rent',
          cheque_number: null,
          bank_reference: null,
          created_at: '2025-01-10',
          reminder_sent: false,
          reminder_sent_at: null
        }
      ];

      setPayments(simulatedPayments);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const properties = [...new Map(payments.map(p => [p.property.id, p.property])).values()];
  const getFilteredPayments = () => {
    let filtered = [...payments];

    if (activeView === 'upcoming') {
      filtered = filtered.filter(p => p.status === 'pending');
    } else if (activeView === 'overdue') {
      filtered = filtered.filter(p => p.status === 'overdue');
    } else {
      filtered = filtered.filter(p => p.status === 'paid');
    }


    if (filterProperty !== 'all') {
      filtered = filtered.filter(p => p.property.id.toString() === filterProperty);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
          p.tenant.full_name.toLowerCase().includes(query) ||
          p.property.title.toLowerCase().includes(query)
      );
    }


    if (activeView === 'paid') {
      filtered.sort((a, b) => new Date(b.paid_date) - new Date(a.paid_date));
    } else {
      filtered.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    }

    return filtered;
  };

  const filteredPayments = getFilteredPayments();


  const getDaysStatus = (dueDate, status) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (status === 'paid') return null;
    if (diffDays < 0) return { type: 'overdue', days: Math.abs(diffDays) };
    if (diffDays === 0) return { type: 'today', days: 0 };
    if (diffDays <= 3) return { type: 'soon', days: diffDays };
    return { type: 'upcoming', days: diffDays };
  };


  const openReminderModal = (payment) => {
    setSelectedPayment(payment);
    const daysStatus = getDaysStatus(payment.due_date, payment.status);


    if (daysStatus?.type === 'overdue') {
      setReminderMessage(
          `Dear ${payment.tenant.full_name},\n\nThis is a reminder that your rent payment of AED ${payment.amount.toLocaleString()} for ${payment.property.title} was due on ${formatDate(payment.due_date)} and is now ${daysStatus.days} day(s) overdue.\n\nPlease make the payment at your earliest convenience.\n\nBest regards,\nManazil Property Management`
      );
    } else {
      setReminderMessage(
          `Dear ${payment.tenant.full_name},\n\nThis is a friendly reminder that your rent payment of AED ${payment.amount.toLocaleString()} for ${payment.property.title} is due on ${formatDate(payment.due_date)}.\n\nPlease ensure timely payment.\n\nBest regards,\nManazil Property Management`
      );
    }
    setShowReminderModal(true);
  };

  const sendReminder = async () => {
    if (!selectedPayment) return;

    try {

      console.log('Sending reminder:', {
        payment_id: selectedPayment.id,
        type: reminderType,
        message: reminderMessage,
        tenant_email: selectedPayment.tenant.email,
        tenant_phone: selectedPayment.tenant.phone
      });


      setPayments(prev => prev.map(p =>
          p.id === selectedPayment.id
              ? { ...p, reminder_sent: true, reminder_sent_at: new Date().toISOString() }
              : p
      ));

      setShowReminderModal(false);
      setSelectedPayment(null);
      setReminderMessage('');


      alert(`Reminder sent successfully via ${reminderType}!`);
    } catch (error) {
      console.error('Error sending reminder:', error);
    }
  };


  const markAsPaid = async (paymentId, method) => {
    try {
      const today = new Date().toISOString().split('T')[0];

      setPayments(prev => prev.map(p =>
          p.id === paymentId
              ? {
                ...p,
                status: 'paid',
                paid_date: today,
                payment_method: method,
                bank_reference: method === 'bank_transfer' ? `TRF-${Date.now()}` : null,
                cheque_number: method === 'cheque' ? `CHQ-${Date.now()}` : null
              }
              : p
      ));
    } catch (error) {
      console.error('Error marking payment as paid:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return `AED ${amount.toLocaleString()}`;
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'bank_transfer': return 'Bank Transfer';
      case 'cheque': return 'Cheque';
      case 'card': return 'Card Payment';
      default: return method;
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
              <button className="notification-btn">
                <Bell size={20} />
              </button>
            </div>
          </header>

          <div className="dashboard-content">

            <div className="view-toggle">
              <button
                  className={`toggle-btn ${activeView === 'upcoming' ? 'active' : ''}`}
                  onClick={() => setActiveView('upcoming')}
              >
                <CalendarClock size={18} />
                Upcoming
                {payments.filter(p => p.status === 'pending').length > 0 && (
                    <span className="toggle-count">{payments.filter(p => p.status === 'pending').length}</span>
                )}
              </button>
              <button
                  className={`toggle-btn overdue ${activeView === 'overdue' ? 'active' : ''}`}
                  onClick={() => setActiveView('overdue')}
              >
                <AlertCircle size={18} />
                Overdue
                {payments.filter(p => p.status === 'overdue').length > 0 && (
                    <span className="toggle-count red">{payments.filter(p => p.status === 'overdue').length}</span>
                )}
              </button>
              <button
                  className={`toggle-btn ${activeView === 'paid' ? 'active' : ''}`}
                  onClick={() => setActiveView('paid')}
              >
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
                    <select
                        value={filterProperty}
                        onChange={(e) => setFilterProperty(e.target.value)}
                    >
                      <option value="all">All Properties</option>
                      {properties.map(prop => (
                          <option key={prop.id} value={prop.id.toString()}>{prop.title}</option>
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
                      {activeView === 'upcoming' && 'All caught up! No payments due soon.'}
                      {activeView === 'overdue' && 'Great! No overdue payments.'}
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
                                {payment.tenant.full_name.charAt(0)}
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
                              <span className="payment-type">{payment.payment_type}</span>
                              {payment.status === 'paid' && payment.payment_method && (
                                  <span className="payment-method">
                            {getPaymentMethodLabel(payment.payment_method)}
                          </span>
                              )}
                            </div>

                            <div className="payment-right">
                              {activeView === 'paid' && (
                                  <>
                                    <div className="status-badge status-paid">
                                      <CheckCircle size={14} />
                                      Paid
                                    </div>
                                    {payment.payment_method && (
                                        <span className="payment-method-tag">
                                {getPaymentMethodLabel(payment.payment_method)}
                              </span>
                                    )}
                                  </>
                              )}


                              {activeView === 'overdue' && (
                                  <>
                                    <div className="status-badge status-overdue">
                                      <AlertCircle size={14} />
                                      {daysStatus?.days} days overdue
                                    </div>
                                    <div className="payment-actions">
                                      <button
                                          className="btn-remind"
                                          onClick={() => openReminderModal(payment)}
                                      >
                                        <Send size={14} />
                                        {payment.reminder_sent ? 'Remind Again' : 'Send Reminder'}
                                      </button>
                                      <div className="mark-paid-dropdown">
                                        <button className="btn-mark-paid">
                                          <CheckCircle size={14} />
                                          Mark Paid
                                        </button>
                                        <div className="dropdown-content">
                                          <button onClick={() => markAsPaid(payment.id, 'bank_transfer')}>
                                            Bank Transfer
                                          </button>
                                          <button onClick={() => markAsPaid(payment.id, 'cheque')}>
                                            Cheque
                                          </button>
                                          <button onClick={() => markAsPaid(payment.id, 'card')}>
                                            Card Payment
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                    {payment.reminder_sent && (
                                        <span className="reminder-sent">
                                Last reminded {formatDate(payment.reminder_sent_at)}
                              </span>
                                    )}
                                  </>
                              )}


                              {activeView === 'upcoming' && (
                                  <>
                                    <div className={`status-badge status-${daysStatus?.type}`}>
                                      {daysStatus?.type === 'today' && (
                                          <><AlertTriangle size={14} /> Due Today</>
                                      )}
                                      {daysStatus?.type === 'soon' && (
                                          <><Clock size={14} /> Due in {daysStatus.days} days</>
                                      )}
                                      {daysStatus?.type === 'upcoming' && (
                                          <><CalendarClock size={14} /> In {daysStatus.days} days</>
                                      )}
                                    </div>
                                    <div className="payment-actions">
                                      <button
                                          className="btn-remind"
                                          onClick={() => openReminderModal(payment)}
                                      >
                                        <Send size={14} />
                                        Send Reminder
                                      </button>
                                      <div className="mark-paid-dropdown">
                                        <button className="btn-mark-paid">
                                          <CheckCircle size={14} />
                                          Mark Paid
                                        </button>
                                        <div className="dropdown-content">
                                          <button onClick={() => markAsPaid(payment.id, 'bank_transfer')}>
                                            Bank Transfer
                                          </button>
                                          <button onClick={() => markAsPaid(payment.id, 'cheque')}>
                                            Cheque
                                          </button>
                                          <button onClick={() => markAsPaid(payment.id, 'card')}>
                                            Card Payment
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                    {payment.reminder_sent && (
                                        <span className="reminder-sent">
                                Reminded {formatDate(payment.reminder_sent_at)}
                              </span>
                                    )}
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
                      {selectedPayment.tenant.full_name.charAt(0)}
                    </div>
                    <div className="recipient-info">
                      <span className="recipient-name">{selectedPayment.tenant.full_name}</span>
                      <span className="recipient-property">{selectedPayment.property.title}</span>
                      <span className="recipient-amount">
                    {formatCurrency(selectedPayment.amount)} due {formatDate(selectedPayment.due_date)}
                  </span>
                    </div>
                  </div>

                  <div className="reminder-type-selector">
                    <label>Send via:</label>
                    <div className="type-buttons">
                      <button
                          className={`type-btn ${reminderType === 'email' ? 'active' : ''}`}
                          onClick={() => setReminderType('email')}
                      >
                        Email
                      </button>
                      <button
                          className={`type-btn ${reminderType === 'sms' ? 'active' : ''}`}
                          onClick={() => setReminderType('sms')}
                      >
                        SMS
                      </button>
                      <button
                          className={`type-btn ${reminderType === 'both' ? 'active' : ''}`}
                          onClick={() => setReminderType('both')}
                      >
                        Both
                      </button>
                    </div>
                  </div>

                  <div className="reminder-contact">
                    {(reminderType === 'email' || reminderType === 'both') && (
                        <div className="contact-item">
                          <span className="contact-label">Email:</span>
                          <span className="contact-value">{selectedPayment.tenant.email}</span>
                        </div>
                    )}
                    {(reminderType === 'sms' || reminderType === 'both') && (
                        <div className="contact-item">
                          <span className="contact-label">Phone:</span>
                          <span className="contact-value">{selectedPayment.tenant.phone}</span>
                        </div>
                    )}
                  </div>

                  <div className="reminder-message-field">
                    <label>Message:</label>
                    <textarea
                        value={reminderMessage}
                        onChange={(e) => setReminderMessage(e.target.value)}
                        rows={6}
                    />
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                      className="btn-cancel"
                      onClick={() => setShowReminderModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                      className="btn-send"
                      onClick={sendReminder}
                      disabled={!reminderMessage.trim()}
                  >
                    <Send size={16} />
                    Send Reminder
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}