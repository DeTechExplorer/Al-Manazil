import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Heart, Bed, Bath, Square, Star,
  ChevronDown,  Bell, Home,
 Building, Sliders, ChevronRight
} from 'lucide-react';
import '../../css/TenantCSS/TenantBrowsing.css';
import { useAuth } from '../../context/AuthContext.jsx';
import { loginRedirect } from '../../api/session.js';
import api from '../../api/axiosClient.js';
import { getAllListings } from '../../api/propertyApi.js';
import TenantSidebar from './TenantSidebar.jsx';

export default function TenantSearch() {
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const { user, isTenant, isLandlord, logout } = useAuth();


  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const listings = await getAllListings();
        const mapped = listings.map(p => ({
          id: p.property_id,
          title: p.title,
          location: p.location,
          emirate: p.emirate,
          price: p.yearly_rate || p.monthly_rate * 12 || 0,
          priceType: 'year',
          type: p.property_type || 'Apartment',
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          area: p.area_sqft,
          image: p.primary_image_url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
          amenities: p.amenities || [],
          landlord: p.landlord_display_name || 'Landlord',
          rating: 4.5,
          featured: false,
          available: true
        }));
        setProperties(mapped);
        if (isTenant) {
          const savedRes = await api.get('/tenants/saved/ids');
          if (savedRes.data.success) {
            setSavedProperties(savedRes.data.savedIds);
          }
        }
      } catch (err) {
        console.error('Failed to fetch properties:', err);
      } finally {
        setIsPageLoading(false);
      }
    };
    fetchProperties();
  }, []);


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

  const [properties, setProperties] = useState([]);
  const [isPageLoading, setIsPageLoading] = useState(true);

  const emirates = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];

  const toggleSaveProperty = async (propertyId) => {
    if (!isTenant) {
      navigate(loginRedirect());
      return;
    }
    const isSaved = savedProperties.includes(propertyId);
    try {
      if (isSaved) {
        await api.delete(`/tenants/saved/${propertyId}`);
        setSavedProperties(prev => prev.filter(id => id !== propertyId));
      } else {
        await api.post(`/tenants/saved/${propertyId}`);
        setSavedProperties(prev => [...prev, propertyId]);
      }
    } catch (err) {
      console.error('toggleSave error:', err);
    }
  };

  const handleViewProperty = (propertyId) => {
    navigate(`/tenant/properties?property=${propertyId}`);
  };

  const handleSearch = () => {
    console.log('Searching with filters:', filters);
  };

  const formatPrice = (price) => {
    if (!price) return '0';
    return price.toLocaleString();
  };

  const filteredProperties = properties.filter(property => {
    if (filters.location) {
      const query = filters.location.toLowerCase();
      const matchesSearch =
          property.title.toLowerCase().includes(query) ||
          property.location.toLowerCase().includes(query) ||
          property.emirate.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }
    if (filters.emirate && property.emirate !== filters.emirate) return false;
    if (filters.propertyType !== 'all' && property.type.toLowerCase() !== filters.propertyType) return false;
    if (filters.bedrooms !== 'all') {
      const beds = parseInt(filters.bedrooms);
      if (beds === 4 && property.bedrooms < 4) return false;
      if (beds !== 4 && property.bedrooms !== beds) return false;
    }
    if (filters.bathrooms !== 'all') {
      if (property.bathrooms < parseInt(filters.bathrooms)) return false;
    }
    if (filters.minPrice && property.price < parseInt(filters.minPrice)) return false;
    if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return false;
    if (filters.minArea && property.area < parseInt(filters.minArea)) return false;
    if (filters.maxArea && property.area > parseInt(filters.maxArea)) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'size') return (b.area || 0) - (a.area || 0);
    return 0;
  });


  const featuredProperties = filteredProperties.filter(p => p.featured);
  const regularProperties = filteredProperties.filter(p => !p.featured);


  if (isPageLoading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh'}}>Loading properties...</div>;
  return (
      <div className="tenant-layout">
        <TenantSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
      />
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
              {isTenant ? (
                  <button className="notification-btn">
                  </button>
              ) : isLandlord ? (
                <div className="header-auth">
                  <button className="btn-header-register" onClick={() => navigate('/landlord/dashboard')}>
                    Landlord Dashboard
                  </button>
                </div>
              ) : (
                <div className="header-auth">
                <button className="btn-header-register" onClick={() => navigate('/tenant/login')}>
              Login
            </button>
              <button className="btn-header-register" onClick={() => navigate('/tenant/register')}>
                Create an Account
              </button>
            </div>
            )}
      </div>
</header>

          <div className="search-section">
            <div className="search-card">
              <div className="search-grid">
                <div className="search-field">
                  <label>Search</label>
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

                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="size">Size: Largest</option>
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
                          <div className="pl-card__image">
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
                      <div className="pl-card__image">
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