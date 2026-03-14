import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Heart, Bed, Bath, Square, Star,
  ChevronDown, User, Bell, Filter, X, Home,
  FileText, Calendar, CreditCard, MessageSquare,FileSignature,
  Settings, LogOut, Building, Sliders, ChevronRight, Building2
} from 'lucide-react';
import '../css/TenantBrowsing.css';
import { useAuth } from '../context/AuthContext';

export default function TenantSearch() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('search');
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();




  const [filters, setFilters] = useState({
    location: '',
    emirate: '',
    propertyType: 'all',
    minPrice: '',
    maxPrice: '',
    bedrooms: 'all',
    bathrooms: 'all',
    furnished: 'all',
    minArea: '',
    maxArea: ''
  });

  const [savedProperties, setSavedProperties] = useState([]);

  const navItems = [
    { id: 'search', icon: Search, label: 'Search', path: '/tenant/search' },
    { id: 'saved', icon: Heart, label: 'Saved', path: '/tenant/saved', requiresAuth: true  },
    { id: 'applications', icon: FileText, label: 'My Applications', path: '/tenant/applications', requiresAuth: true  },
    { id: 'Properties', icon: Building2, label: 'Property Listings', path: '/tenant/properties' },
    { id: 'lease', icon: FileSignature, label: 'My Lease', path: '/tenant/lease', requiresAuth: true, requiresLease: true },
    { id: 'payments', icon: CreditCard, label: 'Payments', path: '/tenant/payments', requiresAuth: true, requiresLease: true },
    { id: 'complaints', icon: MessageSquare, label: 'Complaints', path: '/tenant/complaints', requiresLease: true, requiresAuth: true, }
  ];


  const properties = [
    {
      id: 1,
      title: 'Luxury Marina Apartment with Sea View',
      location: 'Dubai Marina',
      emirate: 'Dubai',
      price: 95000,
      priceType: 'year',
      type: 'Apartment',
      bedrooms: 2,
      bathrooms: 2,
      area: 1200,
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
      amenities: ['Pool', 'Gym', 'Parking', 'Security', 'Balcony'],
      landlord: 'Ahmed Properties',
      rating: 4.8,
      featured: true,
      available: true,
      postedDate: '2025-01-10'
    },
    {
      id: 2,
      title: 'Modern Business Bay Studio',
      location: 'Business Bay',
      emirate: 'Dubai',
      price: 55000,
      priceType: 'year',
      type: 'Studio',
      bedrooms: 0,
      bathrooms: 1,
      area: 650,
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      amenities: ['Gym', 'Parking', 'Metro Access', 'Furnished'],
      landlord: 'Marina Properties',
      rating: 4.5,
      featured: false,
      available: true,
      postedDate: '2025-01-08'
    },
    {
      id: 3,
      title: 'Spacious Family Villa in Jumeirah',
      location: 'Jumeirah',
      emirate: 'Dubai',
      price: 280000,
      priceType: 'year',
      type: 'Villa',
      bedrooms: 4,
      bathrooms: 5,
      area: 3500,
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
      amenities: ['Private Garden', 'Pool', 'Maid Room', 'Parking', 'Security'],
      landlord: 'Al-Mansouri Properties',
      rating: 4.9,
      featured: true,
      available: true,
      postedDate: '2025-01-12'
    },
    {
      id: 4,
      title: 'Cozy 1BR in Al Majaz',
      location: 'Al Majaz',
      emirate: 'Sharjah',
      price: 32000,
      priceType: 'year',
      type: 'Apartment',
      bedrooms: 1,
      bathrooms: 1,
      area: 800,
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
      amenities: ['Parking', 'Gym', 'Lake View'],
      landlord: 'Sharjah Homes',
      rating: 4.3,
      featured: false,
      available: true,
      postedDate: '2025-01-05'
    },
    {
      id: 5,
      title: 'JBR Beachfront Apartment',
      location: 'JBR',
      emirate: 'Dubai',
      price: 120000,
      priceType: 'year',
      type: 'Apartment',
      bedrooms: 2,
      bathrooms: 2,
      area: 1400,
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      amenities: ['Beach Access', 'Pool', 'Gym', 'Concierge', 'Parking'],
      landlord: 'JBR Living',
      rating: 4.7,
      featured: true,
      available: true,
      postedDate: '2025-01-11'
    },
    {
      id: 6,
      title: 'Downtown Dubai 3BR with Burj View',
      location: 'Downtown Dubai',
      emirate: 'Dubai',
      price: 180000,
      priceType: 'year',
      type: 'Apartment',
      bedrooms: 3,
      bathrooms: 3,
      area: 1800,
      image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
      amenities: ['Burj Khalifa View', 'Pool', 'Gym', 'Concierge', 'Parking'],
      landlord: 'Downtown Properties',
      rating: 4.8,
      featured: false,
      available: true,
      postedDate: '2025-01-09'
    }
  ];

  const emirates = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

  const toggleSaveProperty = (propertyId) => {
    if (!isAuthenticated) {
      navigate('/tenant/login');
      return;
    }
    setSavedProperties(prev =>
        prev.includes(propertyId)
            ? prev.filter(id => id !== propertyId)
            : [...prev, propertyId]
    );
  };

  const handleViewProperty = (propertyId) => {
    navigate(`/tenant/properties?property=${propertyId}`);
  };

  const handleSearch = () => {
    console.log('Searching with filters:', filters);
  };

  const formatPrice = (price) => {
    return price.toLocaleString();
  };

  const filteredProperties = properties.filter(property => {
    if (filters.emirate && property.emirate !== filters.emirate) return false;
    if (filters.propertyType !== 'all' && property.type.toLowerCase() !== filters.propertyType) return false;
    if (filters.bedrooms !== 'all') {
      const beds = parseInt(filters.bedrooms);
      if (beds === 4 && property.bedrooms < 4) return false;
      if (beds !== 4 && property.bedrooms !== beds) return false;
    }
    if (filters.minPrice && property.price < parseInt(filters.minPrice)) return false;
    if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return false;
    return true;
  });

  const featuredProperties = filteredProperties.filter(p => p.featured);
  const regularProperties = filteredProperties.filter(p => !p.featured);

  const hasActiveLease = user?.hasActiveLease || false;

  return (
      <div className="tenant-layout">
        {sidebarOpen && (
            <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
        )}
        <aside className={`tenant-sidebarSection ${sidebarOpen ? 'sidebar--open' : ''}`}>
          <div className="sidebarSection-inner">
            <Link to="/" className="sidebarSection-logo">
              <div className="logo-icon">
                <span>م</span>
              </div>
              <div className="logo-text">
                <span className="logo-title">Manazil</span>
                <span className="logo-subtitle">Find Your Home</span>
              </div>
            </Link>

            <nav className="sidebarSection-nav">

              <div className="nav-group">
                <span className="nav-group-label">Main Menu</span>
                {navItems.filter(item => !item.requiresAuth).map((item) => (
                    <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          navigate(item.path);
                          setSidebarOpen(false);
                        }}
                        className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    >
                      <item.icon size={20} />
                      <span>{item.label}</span>
                    </button>
                ))}
              </div>

              {isAuthenticated && (
                  <div className="nav-group">
                    <span className="nav-group-label">My Rentals</span>
                    {navItems.filter(item => item.requiresAuth && !item.requiresLease).map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                              setActiveTab(item.id);
                              navigate(item.path);
                              setSidebarOpen(false);
                            }}
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                        >
                          <item.icon size={20} />
                          <span>{item.label}</span>
                          {item.id === 'saved' && savedProperties.length > 0 && (
                              <span className="nav-badge">{savedProperties.length}</span>
                          )}
                        </button>
                    ))}

                    {hasActiveLease && navItems.filter(item => item.requiresLease).map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                              setActiveTab(item.id);
                              navigate(item.path);
                              setSidebarOpen(false);
                            }}
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                        >
                          <item.icon size={20} />
                          <span>{item.label}</span>
                        </button>
                    ))}
                  </div>
              )}
            </nav>


            {isAuthenticated ? (
                <div className="sidebar-user">
                  <div className="user-info">
                    <div className="user-avatar">
                      <User size={18} />
                    </div>
                    <div className="user-details">
                      <span className="user-name">{user?.full_name || 'User'}</span>
                      <span className="user-role">Tenant</span>
                    </div>
                  </div>
                  <div className="user-actions">
                    <button className="action-btn" title="Settings" onClick={() => navigate('/tenant/settings')}>
                      <Settings size={18} />
                    </button>
                    <button className="action-btn" title="Logout" onClick={logout}>
                      <LogOut size={18} />
                    </button>
                  </div>
                </div>
            ) : (
                <div className="sidebar-auth">
                  <button className="sidebar-login-btn" onClick={() => navigate('/tenant/login')}>
                    Sign In
                  </button>
                  <button className="sidebar-signup-btn" onClick={() => navigate('/tenant/register')}>
                    Create Account
                  </button>
                </div>
            )}
          </div>
        </aside>


        <main className="tenant-main">

          <header className="tenant-header">
            <div className="header-left">
              <button className="header-menu-btn" onClick={() => setSidebarOpen(true)}>
                <span></span>
                <span></span>
                <span></span>
              </button>
              <div>
              <h1>Find Your Perfect Home</h1>
              <p>Browse verified rental properties across the UAE</p>
            </div>
            </div>
            <div className="header-right">
              {isAuthenticated ? (
                  <button className="notification-btn">
                    <Bell size={20} />
                    <span className="notif-badge">3</span>
                  </button>
              ) : (
                <div className="header-auth">
                <button className="btn-header-signin" onClick={() => navigate('/tenant/login')}>
              Sign In
            </button>
              <button className="btn-header-register" onClick={() => navigate('/tenant/register')}>
                Sign Up
              </button>
            </div>
            )}
      </div>
</header>

          <div className="search-section">
            <div className="search-card">
              <div className="search-grid">
                <div className="search-field">
                  <label>Location</label>
                  <div className="input-with-icon">
                    <MapPin size={18} />
                    <input
                        type="text"
                        placeholder="Area, community, building..."
                        value={filters.location}
                        onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="search-field">
                  <label>Emirate</label>
                  <div className="custom-select">
                    <select
                        value={filters.emirate}
                        onChange={(e) => setFilters(prev => ({ ...prev, emirate: e.target.value }))}
                    >
                      <option value="">All Emirates</option>
                      {emirates.map(emirate => (
                          <option key={emirate} value={emirate}>{emirate}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>

                <div className="search-field">
                  <label>Property Type</label>
                  <div className="custom-select">
                    <select
                        value={filters.propertyType}
                        onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
                    >
                      <option value="all">All Types</option>
                      <option value="apartment">Apartment</option>
                      <option value="villa">Villa</option>
                      <option value="studio">Studio</option>
                      <option value="townhouse">Townhouse</option>
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>

                <div className="search-field">
                  <label>Bedrooms</label>
                  <div className="custom-select">
                    <select
                        value={filters.bedrooms}
                        onChange={(e) => setFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
                    >
                      <option value="all">Any</option>
                      <option value="0">Studio</option>
                      <option value="1">1 Bedroom</option>
                      <option value="2">2 Bedrooms</option>
                      <option value="3">3 Bedrooms</option>
                      <option value="4">4+ Bedrooms</option>
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              <div className="search-actions">
                <button
                    className="btn-filters"
                    onClick={() => setShowFilters(!showFilters)}
                >
                  <Sliders size={18} />
                  {showFilters ? 'Hide Filters' : 'More Filters'}
                </button>
                <button className="btn-search" onClick={handleSearch}>
                  <Search size={18} />
                  Search Properties
                </button>
              </div>


              {showFilters && (
                  <div className="expanded-filters">
                    <div className="filter-row">
                      <div className="filter-group">
                        <label>Price Range (AED/Year)</label>
                        <div className="price-inputs">
                          <input
                              type="number"
                              placeholder="Min"
                              value={filters.minPrice}
                              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                          />
                          <span>to</span>
                          <input
                              type="number"
                              placeholder="Max"
                              value={filters.maxPrice}
                              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="filter-group">
                        <label>Bathrooms</label>
                        <div className="custom-select">
                          <select
                              value={filters.bathrooms}
                              onChange={(e) => setFilters(prev => ({ ...prev, bathrooms: e.target.value }))}
                          >
                            <option value="all">Any</option>
                            <option value="1">1+</option>
                            <option value="2">2+</option>
                            <option value="3">3+</option>
                            <option value="4">4+</option>
                          </select>
                          <ChevronDown size={16} />
                        </div>
                      </div>

                      <div className="filter-group">
                        <label>Furnishing</label>
                        <div className="custom-select">
                          <select
                              value={filters.furnished}
                              onChange={(e) => setFilters(prev => ({ ...prev, furnished: e.target.value }))}
                          >
                            <option value="all">Any</option>
                            <option value="furnished">Furnished</option>
                            <option value="unfurnished">Unfurnished</option>
                          </select>
                          <ChevronDown size={16} />
                        </div>
                      </div>

                      <div className="filter-group">
                        <label>Size (sq ft)</label>
                        <div className="price-inputs">
                          <input
                              type="number"
                              placeholder="Min"
                              value={filters.minArea}
                              onChange={(e) => setFilters(prev => ({ ...prev, minArea: e.target.value }))}
                          />
                          <span>to</span>
                          <input
                              type="number"
                              placeholder="Max"
                              value={filters.maxArea}
                              onChange={(e) => setFilters(prev => ({ ...prev, maxArea: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                        className="btn-clear-filters"
                        onClick={() => setFilters({
                          location: '',
                          emirate: '',
                          propertyType: 'all',
                          minPrice: '',
                          maxPrice: '',
                          bedrooms: 'all',
                          bathrooms: 'all',
                          furnished: 'all',
                          minArea: '',
                          maxArea: ''
                        })}
                    >
                      Clear All Filters
                    </button>
                  </div>
              )}
            </div>
          </div>


          <div className="results-section">
            <div className="results-header">
              <div className="results-count">
                <h2>{filteredProperties.length} Properties Found</h2>
                <p>in UAE</p>
              </div>
              <div className="results-sort">
                <label>Sort by:</label>
                <div className="custom-select">
                  <select>
                    <option>Newest First</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Size: Largest</option>
                  </select>
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>


            {featuredProperties.length > 0 && (
                <div className="properties-section">
                  <div className="section-title">
                    <Star size={20} className="star-icon" />
                    <h3>Featured Properties</h3>
                  </div>
                  <div className="properties-grid">
                    {featuredProperties.map(property => (
                        <div key={property.id} className="property-card featured">
                          <div className="property-image">
                            <img src={property.image} alt={property.title} />
                            <button
                                className={`save-btn ${savedProperties.includes(property.id) ? 'saved' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveProperty(property.id);
                                }}
                            >
                              <Heart size={18} fill={savedProperties.includes(property.id) ? 'currentColor' : 'none'} />
                            </button>
                            <div className="property-badges">
                              <span className="badge featured-badge">Featured</span>
                              {property.verified && <span className="badge verified-badge">Verified</span>}
                            </div>
                          </div>

                          <div className="property-content" onClick={() => handleViewProperty(property.id)}>
                            <div className="property-price">
                              <span className="price">AED {formatPrice(property.price)}</span>
                              <span className="price-period">/{property.priceType}</span>
                            </div>

                            <h4 className="property-title">{property.title}</h4>

                            <div className="property-location">
                              <MapPin size={14} />
                              <span>{property.location}, {property.emirate}</span>
                            </div>

                            <div className="property-specs">
                              <div className="spec">
                                <Bed size={16} />
                                <span>{property.bedrooms === 0 ? 'Studio' : property.bedrooms}</span>
                              </div>
                              <div className="spec">
                                <Bath size={16} />
                                <span>{property.bathrooms}</span>
                              </div>
                              <div className="spec">
                                <Square size={16} />
                                <span>{property.area} sqft</span>
                              </div>
                            </div>

                            <div className="property-amenities">
                              {property.amenities.slice(0, 3).map((amenity, idx) => (
                                  <span key={idx} className="amenity-tag">{amenity}</span>
                              ))}
                              {property.amenities.length > 3 && (
                                  <span className="amenity-more">+{property.amenities.length - 3}</span>
                              )}
                            </div>

                            <div className="property-footer">
                              <div className="landlord-info">
                                <span>By {property.landlord}</span>
                                <div className="rating">
                                  <Star size={14} />
                                  <span>{property.rating}</span>
                                </div>
                              </div>
                              <button className="btn-view-details">
                                View Details
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
            )}

            <div className="properties-section">
              <div className="section-title">
                <Building size={20} />
                <h3>All Properties</h3>
              </div>
              <div className="properties-grid">
                {regularProperties.map(property => (
                    <div key={property.id} className="property-card">
                      <div className="property-image">
                        <img src={property.image} alt={property.title} />
                        <button
                            className={`save-btn ${savedProperties.includes(property.id) ? 'saved' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveProperty(property.id);
                            }}
                        >
                          <Heart size={18} fill={savedProperties.includes(property.id) ? 'currentColor' : 'none'} />
                        </button>
                        {property.verified && (
                            <div className="property-badges">
                              <span className="badge verified-badge">Verified</span>
                            </div>
                        )}
                      </div>

                      <div className="property-content" onClick={() => handleViewProperty(property.id)}>
                        <div className="property-price">
                          <span className="price">AED {formatPrice(property.price)}</span>
                          <span className="price-period">/{property.priceType}</span>
                        </div>

                        <h4 className="property-title">{property.title}</h4>

                        <div className="property-location">
                          <MapPin size={14} />
                          <span>{property.location}, {property.emirate}</span>
                        </div>

                        <div className="property-specs">
                          <div className="spec">
                            <Bed size={16} />
                            <span>{property.bedrooms === 0 ? 'Studio' : property.bedrooms}</span>
                          </div>
                          <div className="spec">
                            <Bath size={16} />
                            <span>{property.bathrooms}</span>
                          </div>
                          <div className="spec">
                            <Square size={16} />
                            <span>{property.area} sqft</span>
                          </div>
                        </div>

                        <div className="property-amenities">
                          {property.amenities.slice(0, 3).map((amenity, idx) => (
                              <span key={idx} className="amenity-tag">{amenity}</span>
                          ))}
                          {property.amenities.length > 3 && (
                              <span className="amenity-more">+{property.amenities.length - 3}</span>
                          )}
                        </div>

                        <div className="property-footer">
                          <div className="landlord-info">
                            <span>By {property.landlord}</span>
                            <div className="rating">
                              <Star size={14} />
                              <span>{property.rating}</span>
                            </div>
                          </div>
                          <button className="btn-view-details">
                            View Details
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            </div>


            {filteredProperties.length === 0 && (
                <div className="no-results">
                  <div className="no-results-icon">
                    <Home size={48} />
                  </div>
                  <h3>No Properties Found</h3>
                  <p>Try adjusting your search filters to find more properties.</p>
                  <button
                      className="btn-clear-filters"
                      onClick={() => setFilters({
                        location: '',
                        emirate: '',
                        propertyType: 'all',
                        minPrice: '',
                        maxPrice: '',
                        bedrooms: 'all',
                        bathrooms: 'all',
                        furnished: 'all',
                        minArea: '',
                        maxArea: ''
                      })}
                  >
                    Clear All Filters
                  </button>
                </div>
            )}
          </div>
        </main>
      </div>
  );
}