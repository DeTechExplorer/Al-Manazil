import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home, Plus, Users, MessageSquare, CreditCard, Star,
    BarChart3, User, Settings, LogOut, Bell, Search,
    MapPin, Bed, Bath, Square, Eye, Edit, Trash2,
    ChevronDown, Image, AlertCircle, Building
} from 'lucide-react';
import AddPropertyModal from '../components/AddPropertyModal';
import '../css/MyProperties.css';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';



export default function MyProperties() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('listings');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [properties, setProperties] = useState([]);
    const [filteredProperties, setFilteredProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterEmirate, setFilterEmirate] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const { user } = useAuth();

    const navItems = [
        { id: 'dashboard', icon: BarChart3, label: 'Dashboard', path: '/landlord/dashboard' },
        { id: 'listings', icon: Home, label: 'My Properties', path: '/landlord/properties' },
        { id: 'applicants', icon: Users, label: 'Applicants', path: '/landlord/applicants' },
        { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/landlord/complaints' },
        { id: 'payments', icon: CreditCard, label: 'Payments', path: '/landlord/payments' },
        { id: 'reviews', icon: Star, label: 'Reviews', path: '/landlord/reviews' }
    ];

    const emirates = [
        { value: 'all', label: 'All Emirates' },
        { value: 'Dubai', label: 'Dubai' },
        { value: 'Abu Dhabi', label: 'Abu Dhabi' },
        { value: 'Sharjah', label: 'Sharjah' },
        { value: 'Ajman', label: 'Ajman' },
        { value: 'Ras Al Khaimah', label: 'Ras Al Khaimah' },
        { value: 'Fujairah', label: 'Fujairah' },
        { value: 'Umm Al Quwain', label: 'Umm Al Quwain' }
    ];

    const statuses = [
        { value: 'all', label: 'All Status' },
        { value: 'occupied', label: 'Occupied' },
        { value: 'vacant', label: 'Vacant' }
    ];

    useEffect(() => {
        fetchProperties();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [properties, searchQuery, filterEmirate, filterStatus]);

    const fetchProperties = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/properties/landlord/my-properties');
            const mapped = response.data.properties.map(p => ({
                id: p.property_id,
                title: p.title,
                type: p.property_type || 'Apartment',
                emirate: p.emirate,
                address: p.location,
                bedrooms: p.bedrooms,
                bathrooms: p.bathrooms,
                area: p.area_sqft,
                rent: p.yearly_rate || (p.monthly_rate * 12) || 0,
                status: p.property_status === 'occupied' ? 'occupied' : 'vacant',
                views: p.view_count || 0,
                images: p.primary_image_url ? [{ preview: p.primary_image_url }] : [],
                amenities: Array.isArray(p.amenities) ? p.amenities : [],
                featured: p.featured || false,
                property_id: p.property_id
            }));
            setProperties(mapped);
            setFilteredProperties(mapped);
        } catch (error) {
            console.error('Error fetching properties:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...properties];

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(property =>
                property.title.toLowerCase().includes(query) ||
                property.address.toLowerCase().includes(query) ||
                property.type.toLowerCase().includes(query)
            );
        }

        if (filterEmirate !== 'all') {
            filtered = filtered.filter(property => property.emirate === filterEmirate);
        }

        if (filterStatus !== 'all') {
            filtered = filtered.filter(property => property.status === filterStatus);
        }

        setFilteredProperties(filtered);
    };

    const handleAddProperty = async (propertyData) => {
        try {
            const response = await api.post('/properties', {
                title: propertyData.title,
                description: propertyData.description || '',
                location: propertyData.address,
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
                payment_terms: [1, 2, 4],
                amenities: propertyData.amenities || [],
                parking: propertyData.parking || null,
            });
            if (response.data.property_id) {
                await fetchProperties();
                setIsAddModalOpen(false);
            }
        } catch (error) {
            console.error('Error adding property:', error);
        }
    };

    const handleEditProperty = (propertyData) => {
        setProperties(prev =>
            prev.map(p => p.id === selectedProperty.id ? { ...p, ...propertyData } : p)
        );
        setIsEditModalOpen(false);
        setSelectedProperty(null);
    };

    const handleDeleteProperty = async () => {
        try {
            await api.delete(`/properties/${selectedProperty.property_id || selectedProperty.id}`);
            setProperties(prev => prev.filter(p => p.id !== selectedProperty.id));
            setIsDeleteModalOpen(false);
            setSelectedProperty(null);
        } catch (error) {
            console.error('Error deleting property:', error);
        }
    };

    const openEditModal = (property) => {
        setSelectedProperty(property);
        setIsEditModalOpen(true);
    };

    const openDeleteModal = (property) => {
        setSelectedProperty(property);
        setIsDeleteModalOpen(true);
    };

    const stats = {
        total: properties.length,
        occupied: properties.filter(p => p.status === 'occupied').length,
        vacant: properties.filter(p => p.status === 'vacant').length,
        totalViews: properties.reduce((acc, p) => acc + (p.views || 0), 0)
    };

    const hasProperties = properties.length > 0;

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
                                <span className="user-name">{user?.full_name || 'Landlord'}</span>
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
                        <h1>My Properties</h1>
                        <p>Manage your property listings</p>
                    </div>
                    <div className="header-right">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search properties..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="notification-btn">
                            <Bell size={20} />
                        </button>
                        <button
                            className="add-property-btn"
                            onClick={() => setIsAddModalOpen(true)}
                        >
                            <Plus size={18} />
                            <span>Add Property</span>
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
                                <span className="stat-value">{stats.total}</span>
                                <span className="stat-label">Total Properties</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-green">
                                <Users size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.occupied}</span>
                                <span className="stat-label">Occupied</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon icon-amber">
                                <Home size={22} />
                            </div>
                            <div className="stat-info">
                                <span className="stat-value">{stats.vacant}</span>
                                <span className="stat-label">Vacant</span>
                            </div>
                        </div>

                    </div>

                    <div className="properties-section">
                        {hasProperties && (
                            <div className="section-header">
                                <h3>Property Listings</h3>
                                <div className="filter-controls">
                                    <div className="filter-group">
                                        <label>Status</label>
                                        <div className="custom-select">
                                            <select
                                                value={filterStatus}
                                                onChange={(e) => setFilterStatus(e.target.value)}
                                            >
                                                {statuses.map(status => (
                                                    <option key={status.value} value={status.value}>
                                                        {status.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} />
                                        </div>
                                    </div>

                                    <div className="filter-group">
                                        <label>Emirate</label>
                                        <div className="custom-select">
                                            <select
                                                value={filterEmirate}
                                                onChange={(e) => setFilterEmirate(e.target.value)}
                                            >
                                                {emirates.map(emirate => (
                                                    <option key={emirate.value} value={emirate.value}>
                                                        {emirate.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {isLoading ? (
                            <div className="loading-state">
                                <div className="spinner-large"></div>
                                <p>Loading properties...</p>
                            </div>
                        ) : !hasProperties ? (
                            <div className="empty-state">
                                <div className="empty-illustration">
                                    <div className="empty-icon-wrapper">
                                        <Building size={48} />
                                    </div>
                                </div>
                                <h3>No Properties Yet</h3>
                                <p>Start building your portfolio by adding your first property listing to Manazil.</p>
                                <button
                                    className="btn-add-first"
                                    onClick={() => setIsAddModalOpen(true)}
                                >
                                    <Plus size={20} />
                                    Add Your First Property
                                </button>
                            </div>
                        ) : filteredProperties.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon-wrapper search-empty">
                                    <Search size={48} />
                                </div>
                                <h3>No Results Found</h3>
                                <p>No properties match your current filters. Try adjusting your search criteria.</p>
                                <button
                                    className="btn-clear-filters"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setFilterEmirate('all');
                                        setFilterStatus('all');
                                    }}
                                >
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <div className="properties-table">
                                <div className="table-header">
                                    <span className="col-property">Property</span>
                                    <span className="col-location">Location</span>
                                    <span className="col-details">Details</span>
                                    <span className="col-rent">Rent</span>
                                    <span className="col-status">Status</span>
                                    <span className="col-views">Views</span>
                                    <span className="col-actions">Actions</span>
                                </div>

                                <div className="table-body">
                                    {filteredProperties.map((property) => (
                                        <div key={property.id} className="table-row">
                                            <div className="col-property">
                                                <div className="property-info">
                                                    <div className="property-image">
                                                        {property.images && property.images.length > 0 ? (
                                                            <img src={property.images[0].preview} alt={property.title} />
                                                        ) : (
                                                            <Image size={20} />
                                                        )}
                                                    </div>
                                                    <div className="property-text">
                                                        <span className="property-title">{property.title}</span>
                                                        <span className="property-type">{property.type}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="col-location">
                                                <div className="location-info">
                                                    <span className="location-emirate">{property.emirate}</span>
                                                    <span className="location-address">{property.address}</span>
                                                </div>
                                            </div>

                                            <div className="col-details">
                                                <div className="details-grid">
                          <span className="detail-item">
                            <Bed size={14} />
                              {property.bedrooms || 'Studio'}
                          </span>
                                                    <span className="detail-item">
                            <Bath size={14} />
                                                        {property.bathrooms}
                          </span>
                                                    <span className="detail-item">
                            <Square size={14} />
                                                        {property.area} ft²
                          </span>
                                                </div>
                                            </div>

                                            <div className="col-rent">
                                                <span className="rent-amount">AED {Number(property.rent).toLocaleString()}</span>
                                                <span className="rent-period">/year</span>
                                            </div>

                                            <div className="col-status">
                        <span className={`status-badge status-${property.status}`}>
                          {property.status}
                        </span>
                                            </div>

                                            <div className="col-views">
                                                <Eye size={14} />
                                                <span>{property.views || 0}</span>
                                            </div>

                                            <div className="col-actions">
                                                <button
                                                    className="action-icon-btn edit"
                                                    onClick={() => openEditModal(property)}
                                                    title="Edit Property"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    className="action-icon-btn delete"
                                                    onClick={() => openDeleteModal(property)}
                                                    title="Delete Property"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <AddPropertyModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddProperty}
            />

            <AddPropertyModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedProperty(null);
                }}
                onSave={handleEditProperty}
                editData={selectedProperty}
            />

            {isDeleteModalOpen && (
                <div className="modal-overlay" onClick={() => setIsDeleteModalOpen(false)}>
                    <div className="delete-modal" onClick={e => e.stopPropagation()}>
                        <div className="delete-modal-icon">
                            <AlertCircle size={32} />
                        </div>
                        <h3>Delete Property</h3>
                        <p>Are you sure you want to delete "{selectedProperty?.title}"? This action cannot be undone.</p>
                        <div className="delete-modal-actions">
                            <button
                                className="btn-cancel"
                                onClick={() => setIsDeleteModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-delete"
                                onClick={handleDeleteProperty}
                            >
                                <Trash2 size={16} />
                                Delete Property
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}