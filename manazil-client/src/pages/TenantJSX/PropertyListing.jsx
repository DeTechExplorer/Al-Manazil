import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
    Search, Heart, Building2, MapPin, Bed, Bath, Square, Star,
    SlidersHorizontal, X, ChevronLeft, ChevronRight, User, Calendar,
    Car, Wifi, Dumbbell, Shield, Wind, Tv, Utensils, Trees,
    MessageCircle, Check, Clock, BadgeCheck, Eye,
    Grid3X3, List, ArrowUpDown, Sparkles, Waves, Building,
    Menu,
} from 'lucide-react';
import '../../css/TenantCSS/PropertyListing.css';
import TenantSidebar from './TenantSidebar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../../components/Avatar.jsx';
import { loginRedirect } from '../../api/session.js';
import api from "../../api/axiosClient.js";
import { getAllListings } from '../../api/propertyApi.js';

const PropertyListings = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isTenant } = useAuth();
    const [plLandlordProfile, setPlLandlordProfile] = useState(null);
    const [plLandlordLoading, setPlLandlordLoading] = useState(false);
    const [plSearchQuery, setPlSearchQuery] = useState('');
    const [plShowFilters, setPlShowFilters] = useState(false);
    const [plViewMode, setPlViewMode] = useState('grid');
    const [plSortBy, setPlSortBy] = useState('newest');
    const [plSavedProperties, setPlSavedProperties] = useState([]);
    const [plSelectedProperty, setPlSelectedProperty] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [plCurrentImageIndex, setPlCurrentImageIndex] = useState(0);
    const [plShowViewingModal, setPlShowViewingModal] = useState(false);
    const [plAllProperties, setPlAllProperties] = useState([]);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [plShowLandlordModal, setPlShowLandlordModal] = useState(false);
    const [plViewingForm, setPlViewingForm] = useState({
        preferredDate: '',
        preferredTime: ''
    });
    const [plViewingSubmitted, setPlViewingSubmitted] = useState(false);
    const [plViewingError, setPlViewingError] = useState('');
    const [plViewingStatus, setPlViewingStatus] = useState(null);
    const [plViewingBusy, setPlViewingBusy] = useState(false);

    const [plFilters, setPlFilters] = useState({
        emirate: 'all',
        propertyType: 'all',
        minPrice: '',
        maxPrice: '',
        bedrooms: 'all',
        furnished: 'all'
    });


    useEffect(() => {
        const fetchProperties = async () => {
            setIsPageLoading(true);
            try {
                const listings = await getAllListings();
                const mapped = listings.map(p => ({
                    id: p.property_id,
                    title: p.title,
                    description: p.description || '',
                    location: p.location,
                    emirate: p.emirate,
                    price: p.yearly_rate || (p.monthly_rate * 12) || 0,
                    paymentTerms: p.payment_terms ? `${p.payment_terms.length} cheques` : 'Contact landlord',
                    type: p.property_type ? (p.property_type.charAt(0).toUpperCase() + p.property_type.slice(1)) : 'Apartment',
                    bedrooms: p.bedrooms,
                    bathrooms: p.bathrooms,
                    area: p.area_sqft,
                    furnished: p.furnishing_status ? (p.furnishing_status.charAt(0).toUpperCase() + p.furnishing_status.slice(1)) : 'Unfurnished',
                    availableFrom: p.available_from || new Date().toISOString(),
                    images: Array.isArray(p.all_images) && p.all_images.length > 0
                        ? p.all_images
                        : [p.primary_image_url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'],
                    amenities: Array.isArray(p.amenities) ? p.amenities : [],
                    nearbyPlaces: [],
                    landlord: {
                        id: p.landlord_user_id,
                        name: p.landlord_display_name || 'Landlord',
                        avatar: '',
                        rating: 4.8,
                        reviewCount: 0,
                        responseTime: 'Within 24 hours',
                        memberSince: new Date(p.created_at).getFullYear().toString(),
                        verified: p.is_verified || false,
                        propertiesListed: 0
                    },
                    featured: p.featured || false,
                    verified: p.is_verified || false,
                    views: p.view_count || 0,
                    viewingAvailability: {
                        timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
                    }
                }));
                setPlAllProperties(mapped);
            } catch (err) {
                console.error('fetchProperties error:', err);
            } finally {
                setIsPageLoading(false);
            }
        };
        fetchProperties();
    }, []);


    useEffect(() => {
        if (!isTenant) return;
        const fetchSavedIds = async () => {
            try {
                const response = await api.get('/tenants/saved/ids');
                if (response.data.success) setPlSavedProperties(response.data.savedIds);
            } catch (err) {
                console.error('fetchSavedIds error:', err);
            }
        };
        fetchSavedIds();
    }, [isTenant]);

    useEffect(() => {
        if (plAllProperties.length === 0) return;
        const searchParams = new URLSearchParams(location.search);
        const propertyId = searchParams.get('property');
        if (propertyId) {
            const property = plAllProperties.find(p => String(p.id) === String(propertyId));
            if (property) {
                setPlSelectedProperty(property);
                setPlCurrentImageIndex(0);
                document.body.style.overflow = 'hidden';
            }
        }
    }, [location.search, plAllProperties]);


    const plFilteredProperties = plAllProperties.filter(property => {
        if (plSearchQuery) {
            const query = plSearchQuery.toLowerCase();
            const matchesSearch =
                property.title.toLowerCase().includes(query) ||
                property.location.toLowerCase().includes(query) ||
                property.emirate.toLowerCase().includes(query) ||
                property.type.toLowerCase().includes(query);
            if (!matchesSearch) return false;
        }
        if (plFilters.emirate !== 'all' && property.emirate !== plFilters.emirate) return false;
        if (plFilters.propertyType !== 'all' && property.type !== plFilters.propertyType) return false;
        if (plFilters.minPrice && property.price < parseInt(plFilters.minPrice)) return false;
        if (plFilters.maxPrice && property.price > parseInt(plFilters.maxPrice)) return false;
        if (plFilters.bedrooms !== 'all') {
            if (plFilters.bedrooms === '4+' && property.bedrooms < 4) return false;
            if (plFilters.bedrooms !== '4+' && property.bedrooms !== parseInt(plFilters.bedrooms)) return false;
        }
        if (plFilters.furnished !== 'all' && property.furnished !== plFilters.furnished) return false;
        return true;
    });



    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const propertyId = searchParams.get('property');
        if (propertyId) {
            const property = plAllProperties.find(p => p.id === parseInt(propertyId));
            if (property) {
                setPlSelectedProperty(property);
                setPlCurrentImageIndex(0);
                document.body.style.overflow = 'hidden';
            }
        }
    }, [location.search]);



    const plSortedProperties = [...plFilteredProperties].sort((a, b) => {
        switch (plSortBy) {
            case 'price-low': return a.price - b.price;
            case 'price-high': return b.price - a.price;
            case 'rating': return b.landlord.rating - a.landlord.rating;
            default: return new Date(b.availableFrom) - new Date(a.availableFrom);
        }
    });

    const plToggleSaveProperty = async (propertyId, e) => {
        e.stopPropagation();
        if (!isTenant) { navigate(loginRedirect()); return; }
        try {
            if (plSavedProperties.includes(propertyId)) {
                await api.delete(`/tenants/saved/${propertyId}`);
                setPlSavedProperties(prev => prev.filter(id => id !== propertyId));
            } else {
                await api.post(`/tenants/saved/${propertyId}`);
                setPlSavedProperties(prev => [...prev, propertyId]);
            }
        } catch (err) {
            console.error('toggleSave error:', err);
        }
    };


    const plOpenModal = (property) => {
        setPlSelectedProperty(property);
        setPlCurrentImageIndex(0);
        document.body.style.overflow = 'hidden';
    };

    const plCloseModal = () => {
        setPlSelectedProperty(null);
        document.body.style.overflow = 'auto';
        navigate('/tenant/properties', { replace: true });
    };

    const plNextImage = (e) => {
        e.stopPropagation();
        if (plSelectedProperty) {
            setPlCurrentImageIndex(prev => prev === plSelectedProperty.images.length - 1 ? 0 : prev + 1);
        }
    };

    const plPrevImage = (e) => {
        e.stopPropagation();
        if (plSelectedProperty) {
            setPlCurrentImageIndex(prev => prev === 0 ? plSelectedProperty.images.length - 1 : prev - 1);
        }
    };

    const plClearFilters = () => {
        setPlFilters({ emirate: 'all', propertyType: 'all', minPrice: '', maxPrice: '', bedrooms: 'all', furnished: 'all' });
        setPlSearchQuery('');
    };

    const plGetAmenityIcon = (amenity) => {
        const icons = {
            'Swimming Pool': Waves, 'Gym': Dumbbell, 'Parking': Car, 'Security': Shield,
            '24/7 Security': Shield, 'Balcony': Building, 'Central AC': Wind, 'WiFi': Wifi,
            'Private Pool': Waves, 'Garden': Trees, 'Private Terrace': Building,
            'Beach Access': Waves, 'Smart Home': Tv, 'Concierge': User, 'Maid Room': User,
            'Kids Play Area': Sparkles, 'Storage': Building
        };
        const IconComponent = icons[amenity] || Check;
        return <IconComponent size={16} />;
    };

    const plHandleApplyViewing = async (e) => {
        e.stopPropagation();
        if (!isTenant) { navigate(loginRedirect()); return; }
        setPlViewingForm({ preferredDate: '', preferredTime: '' });
        setPlViewingSubmitted(false);
        setPlViewingError('');
        setPlViewingStatus(null);
        setPlShowViewingModal(true);
        setPlViewingBusy(true);
        try {
            const [viewingsRes, unlockedRes] = await Promise.all([
                api.get('/tenants/viewings'),
                api.get('/tenants/unlocked-viewings')
            ]);
            const sameProperty = (v) => String(v.property_id) === String(plSelectedProperty.id);
            if ((unlockedRes.data.viewings || []).some(sameProperty)) {
                setPlViewingStatus({ type: 'unlocked' });
            } else {
                const open = (viewingsRes.data.viewings || []).find(v => sameProperty(v) && ['scheduled', 'confirmed'].includes(v.status));
                if (open) setPlViewingStatus({ type: 'open', viewing: open });
            }
        } catch (err) {
            console.error('viewing status error:', err);
        } finally {
            setPlViewingBusy(false);
        }
    };

    const plSubmitViewingRequest = async () => {
        if (!isTenant) { navigate(loginRedirect()); return; }
        setPlViewingBusy(true);
        setPlViewingError('');
        try {
            await api.post('/properties/viewings', {
                property_id: plSelectedProperty.id,
                preferred_date: plViewingForm.preferredDate,
                preferred_time: plViewingForm.preferredTime
            });
            setPlViewingSubmitted(true);
        } catch (err) {
            setPlViewingError(err.response?.data?.message || 'Could not send your request. Please try again.');
        } finally {
            setPlViewingBusy(false);
        }
    };

    const plCloseViewingModal = () => {
        setPlShowViewingModal(false);
        setPlViewingForm({ preferredDate: '', preferredTime: '' });
        setPlViewingError('');
        setPlViewingStatus(null);
    };

    const plLocalDate = (offsetDays = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const plViewingSlotText = (dateStr) => {
        const d = new Date(dateStr);
        const day = d.toLocaleDateString('en-AE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        return `${day}, ${d.getHours() < 12 ? 'morning' : 'afternoon'}`;
    };

    const plFormatPrice = (price) => new Intl.NumberFormat('en-AE').format(price);
    const plFormatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
    };
    const plHasActiveFilters = () => plFilters.emirate !== 'all' || plFilters.propertyType !== 'all' || plFilters.minPrice !== '' || plFilters.maxPrice !== '' || plFilters.bedrooms !== 'all' || plFilters.furnished !== 'all' || plSearchQuery !== '';

    if (isPageLoading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            Loading properties...
        </div>
    );

    return (
        <div className="pl-page">
            <TenantSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />
            <main className="pl-main">
                <header className="pl-header">
                    <div className="pl-header__left">
                        <button className="pl-header__menu" onClick={() => setSidebarOpen(true)}><Menu size={24} /></button>
                        <div>
                            <h1 className="pl-header__title">Property Listings</h1>
                            <p className="pl-header__subtitle">{plSortedProperties.length} properties available</p>
                        </div>
                    </div>

                </header>

                <div className="pl-toolbar">
                    <div className="pl-toolbar__search">
                        <Search size={20} />
                        <input type="text" placeholder="Search by location, property name, or type..." value={plSearchQuery} onChange={(e) => setPlSearchQuery(e.target.value)} />
                        {plSearchQuery && <button onClick={() => setPlSearchQuery('')}><X size={16} /></button>}
                    </div>
                    <div className="pl-toolbar__actions">
                        <button className={`pl-toolbar__filter-btn ${plShowFilters ? 'pl-toolbar__filter-btn--active' : ''}`} onClick={() => setPlShowFilters(!plShowFilters)}>
                            <SlidersHorizontal size={18} /><span>Filters</span>
                            {plHasActiveFilters() && <span className="pl-toolbar__filter-dot"></span>}
                        </button>
                        <div className="pl-toolbar__sort">
                            <ArrowUpDown size={18} />
                            <select value={plSortBy} onChange={(e) => setPlSortBy(e.target.value)}>
                                <option value="newest">Newest First</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Top Rated</option>
                            </select>
                        </div>
                        <div className="pl-toolbar__view">
                            <button className={plViewMode === 'grid' ? 'pl-toolbar__view-btn--active' : ''} onClick={() => setPlViewMode('grid')}><Grid3X3 size={18} /></button>
                            <button className={plViewMode === 'list' ? 'pl-toolbar__view-btn--active' : ''} onClick={() => setPlViewMode('list')}><List size={18} /></button>
                        </div>
                    </div>
                </div>

                {plShowFilters && (
                    <div className="pl-filters">
                        <div className="pl-filters__group">
                            <label>Emirate</label>
                            <select value={plFilters.emirate} onChange={(e) => setPlFilters({ ...plFilters, emirate: e.target.value })}>
                                <option value="all">All Emirates</option>
                                <option value="Dubai">Dubai</option>
                                <option value="Abu Dhabi">Abu Dhabi</option>
                                <option value="Sharjah">Sharjah</option>
                                <option value="Ajman">Ajman</option>
                            </select>
                        </div>
                        <div className="pl-filters__group">
                            <label>Property Type</label>
                            <select value={plFilters.propertyType} onChange={(e) => setPlFilters({ ...plFilters, propertyType: e.target.value })}>
                                <option value="all">All Types</option>
                                <option value="Apartment">Apartment</option>
                                <option value="Villa">Villa</option>
                                <option value="Townhouse">Townhouse</option>
                                <option value="Penthouse">Penthouse</option>
                                <option value="Studio">Studio</option>
                            </select>
                        </div>
                        <div className="pl-filters__group">
                            <label>Min Price (AED)</label>
                            <input type="number" placeholder="Min" value={plFilters.minPrice} onChange={(e) => setPlFilters({ ...plFilters, minPrice: e.target.value })} />
                        </div>
                        <div className="pl-filters__group">
                            <label>Max Price (AED)</label>
                            <input type="number" placeholder="Max" value={plFilters.maxPrice} onChange={(e) => setPlFilters({ ...plFilters, maxPrice: e.target.value })} />
                        </div>
                        <div className="pl-filters__group">
                            <label>Bedrooms</label>
                            <select value={plFilters.bedrooms} onChange={(e) => setPlFilters({ ...plFilters, bedrooms: e.target.value })}>
                                <option value="all">Any</option>
                                <option value="0">Studio</option>
                                <option value="1">1 Bedroom</option>
                                <option value="2">2 Bedrooms</option>
                                <option value="3">3 Bedrooms</option>
                                <option value="4+">4+ Bedrooms</option>
                            </select>
                        </div>
                        <div className="pl-filters__group">
                            <label>Furnished</label>
                            <select value={plFilters.furnished} onChange={(e) => setPlFilters({ ...plFilters, furnished: e.target.value })}>
                                <option value="all">Any</option>
                                <option value="Furnished">Furnished</option>
                                <option value="Unfurnished">Unfurnished</option>
                                <option value="Semi-Furnished">Semi-Furnished</option>
                            </select>
                        </div>
                        {plHasActiveFilters() && <button className="pl-filters__clear" onClick={plClearFilters}><X size={16} /> Clear All</button>}
                    </div>
                )}

                <div className={`pl-grid ${plViewMode === 'list' ? 'pl-grid--list' : ''}`}>
                    {plSortedProperties.length === 0 ? (
                        <div className="pl-empty">
                            <Building2 size={48} />
                            <h3>No Properties Found</h3>
                            <p>Try adjusting your search or filters</p>
                            <button onClick={plClearFilters}>Clear Filters</button>
                        </div>
                    ) : (
                        plSortedProperties.map(property => (
                            <div key={property.id} className={`pl-card ${property.featured ? 'pl-card--featured' : ''}`} onClick={() => plOpenModal(property)}>
                                <div className="pl-card__image">
                                    <img src={property.images[0]} alt={property.title} />
                                    {property.featured && <span className="pl-card__badge pl-card__badge--featured"><Sparkles size={12} /> Featured</span>}
                                    {property.verified && <span className="pl-card__badge pl-card__badge--verified"><BadgeCheck size={12} /> Verified</span>}
                                    <span className="pl-card__photos"><Eye size={12} /> {property.images.length} photos</span>
                                    <button className={`pl-card__save ${plSavedProperties.includes(property.id) ? 'pl-card__save--saved' : ''}`} onClick={(e) => plToggleSaveProperty(property.id, e)}>
                                        <Heart size={20} fill={plSavedProperties.includes(property.id) ? 'currentColor' : 'none'} />
                                    </button>
                                </div>
                                <div className="pl-card__content">
                                    <div className="pl-card__top">
                                        <span className="pl-card__type">{property.type}</span>
                                        <span className="pl-card__price">AED {plFormatPrice(property.price)}<small>/year</small></span>
                                    </div>
                                    <h3 className="pl-card__title">{property.title}</h3>
                                    <p className="pl-card__location"><MapPin size={14} /> {property.location}</p>
                                    <div className="pl-card__specs">
                                        <span><Bed size={16} /> {property.bedrooms === 0 ? 'Studio' : `${property.bedrooms} Beds`}</span>
                                        <span><Bath size={16} /> {property.bathrooms} Bath</span>
                                        <span><Square size={16} /> {plFormatPrice(property.area)} sqft</span>
                                    </div>
                                    <div className="pl-card__footer">
                                        <div className="pl-card__landlord">
                                            <Avatar src={property.landlord.avatar} name={property.landlord.name} size={28} />
                                            <span>{property.landlord.name}</span>

                                        </div>
                                        <button className="pl-card__view-btn">View Details</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>


            {plSelectedProperty && (
                <div className="pl-modal-overlay" onClick={plCloseModal}>
                    <div className="pl-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="pl-modal__header">
                            <h2>Property Details</h2>
                            <button className="pl-modal__close" onClick={plCloseModal}><X size={24} /></button>
                        </div>
                        <div className="pl-modal__body">
                            <div className="pl-modal__left">
                                <div className="pl-modal__gallery">
                                    <div className="pl-modal__gallery-main">
                                        <img src={plSelectedProperty.images[plCurrentImageIndex]} alt={plSelectedProperty.title} />
                                        {plSelectedProperty.images.length > 1 && (
                                            <>
                                                <button className="pl-modal__gallery-nav pl-modal__gallery-nav--prev" onClick={plPrevImage}><ChevronLeft size={24} /></button>
                                                <button className="pl-modal__gallery-nav pl-modal__gallery-nav--next" onClick={plNextImage}><ChevronRight size={24} /></button>
                                            </>
                                        )}
                                        <span className="pl-modal__gallery-count">{plCurrentImageIndex + 1} / {plSelectedProperty.images.length}</span>
                                        {plSelectedProperty.featured && <span className="pl-modal__featured-badge"><Sparkles size={14} /> Featured</span>}
                                    </div>
                                    {plSelectedProperty.images.length > 1 && (
                                        <div className="pl-modal__thumbnails">
                                            {plSelectedProperty.images.map((img, idx) => (
                                                <button key={idx} className={`pl-modal__thumb ${idx === plCurrentImageIndex ? 'pl-modal__thumb--active' : ''}`} onClick={() => setPlCurrentImageIndex(idx)}>
                                                    <img src={img} alt={`View ${idx + 1}`} />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="pl-modal__info">
                                    <div className="pl-modal__badges">
                                        <span className="pl-modal__type-badge">{plSelectedProperty.type}</span>
                                        <span className="pl-modal__furnished-badge">{plSelectedProperty.furnished}</span>
                                        {plSelectedProperty.verified && <span className="pl-modal__verified-badge"><BadgeCheck size={14} /> Verified</span>}
                                    </div>
                                    <h1 className="pl-modal__title">{plSelectedProperty.title}</h1>
                                    <p className="pl-modal__location"><MapPin size={18} /> {plSelectedProperty.location}, {plSelectedProperty.emirate}</p>
                                    <div className="pl-modal__price-box">
                                        <div className="pl-modal__price">
                                            <span className="pl-modal__price-amount">AED {plFormatPrice(plSelectedProperty.price)}</span>
                                            <span className="pl-modal__price-period">/year</span>
                                        </div>
                                    </div>
                                    <div className="pl-modal__specs">
                                        <div className="pl-modal__spec"><Bed size={20} /><div><span className="pl-modal__spec-value">{plSelectedProperty.bedrooms === 0 ? 'Studio' : plSelectedProperty.bedrooms}</span><span className="pl-modal__spec-label">Bedrooms</span></div></div>
                                        <div className="pl-modal__spec"><Bath size={20} /><div><span className="pl-modal__spec-value">{plSelectedProperty.bathrooms}</span><span className="pl-modal__spec-label">Bathrooms</span></div></div>
                                        <div className="pl-modal__spec"><Square size={20} /><div><span className="pl-modal__spec-value">{plFormatPrice(plSelectedProperty.area)}</span><span className="pl-modal__spec-label">Sq. Ft.</span></div></div>
                                        <div className="pl-modal__spec"><Calendar size={20} /><div><span className="pl-modal__spec-value">{plFormatDate(plSelectedProperty.availableFrom)}</span><span className="pl-modal__spec-label">Available</span></div></div>
                                    </div>
                                    <div className="pl-modal__section"><h3>Description</h3><p>{plSelectedProperty.description}</p></div>
                                    <div className="pl-modal__section">
                                        <h3>Amenities</h3>
                                        <div className="pl-modal__amenities">
                                            {plSelectedProperty.amenities.map((amenity, idx) => (
                                                <div key={idx} className="pl-modal__amenity">{plGetAmenityIcon(amenity)}<span>{amenity}</span></div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pl-modal__section">
                                        <h3>Nearby Places</h3>
                                        <div className="pl-modal__nearby">
                                            {plSelectedProperty.nearbyPlaces.map((place, idx) => (
                                                <div key={idx} className="pl-modal__nearby-item"><MapPin size={14} /><span>{place}</span></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pl-modal__right">
                                <div className="pl-modal__landlord-card">
                                    <h4>Listed by</h4>
                                    <div className="pl-modal__landlord-profile">
                                        <Avatar src={plSelectedProperty.landlord.avatar} name={plSelectedProperty.landlord.name} size={56} />
                                        <div className="pl-modal__landlord-info">
                                            <span className="pl-modal__landlord-name">{plSelectedProperty.landlord.name}{plSelectedProperty.landlord.verified && <BadgeCheck size={16} />}</span>
                                        </div>
                                    </div>
                                    <div className="pl-modal__landlord-stats">
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Response Time</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.responseTime}</span></div>
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Member Since</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.memberSince}</span></div>

                                    </div>
                                    <button className="pl-modal__profile-btn" onClick={async () => {
                                        setPlShowLandlordModal(true);
                                        setPlLandlordLoading(true);
                                        try {
                                            const res = await api.get(`/landlords/${plSelectedProperty.landlord.id}/public-profile`);
                                            if (res.data.success) setPlLandlordProfile(res.data.profile);
                                        } catch (err) {
                                            console.error('fetchLandlordProfile error:', err);
                                        } finally {
                                            setPlLandlordLoading(false);
                                        }
                                    }}>
                                        <User size={16} /> View Landlord Profile
                                    </button>
                                    <button
                                        className="pl-modal__profile-btn"
                                        onClick={() => navigate(`/tenant/messages?userId=${plSelectedProperty.landlord.id}`)}
                                    >
                                        <MessageCircle size={16} /> Message Landlord
                                    </button>
                                </div>
                                <div className="pl-modal__actions">
                                    <button className="pl-modal__apply-btn" onClick={plHandleApplyViewing}>
                                        <Eye size={18} /> Apply for Viewing
                                    </button>

                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            )}


            {plShowViewingModal && plSelectedProperty && (
                <div className="pl-viewing-overlay" onClick={plCloseViewingModal}>
                    <div className="pl-viewing-modal" onClick={(e) => e.stopPropagation()}>
                        {plViewingSubmitted ? (
                            <div className="pl-viewing-success">
                                <div className="pl-viewing-success__icon">
                                    <Check size={32} />
                                </div>
                                <h3>Request Sent</h3>
                                <p>The landlord will confirm the viewing. You can follow it under My Applications.</p>
                                <div className="pl-viewing-modal__actions">
                                    <button className="pl-viewing-modal__cancel" onClick={plCloseViewingModal}>Close</button>
                                    <button className="pl-viewing-modal__submit" onClick={() => navigate('/tenant/applications')}>
                                        My Applications
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="pl-viewing-modal__header">
                                    <h3>Request a Viewing</h3>
                                    <button className="pl-viewing-modal__close" onClick={plCloseViewingModal}>
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="pl-viewing-modal__property">
                                    <img src={plSelectedProperty.images[0]} alt={plSelectedProperty.title} />
                                    <div className="pl-viewing-modal__property-info">
                                        <h4>{plSelectedProperty.title}</h4>
                                        <p><MapPin size={14} /> {plSelectedProperty.location}</p>
                                        <span className="pl-viewing-modal__price">
                                AED {plFormatPrice(plSelectedProperty.price)}/year
                            </span>
                                    </div>
                                </div>

                                {plViewingStatus ? (
                                    <div className="pl-viewing-modal__notice">
                                        {plViewingStatus.type === 'unlocked' ? (
                                            <p>You've viewed this property and the landlord has unlocked your application.</p>
                                        ) : (
                                            <p>
                                                You already have a viewing {plViewingStatus.viewing.status === 'confirmed' ? 'confirmed' : 'requested'} for{' '}
                                                <strong>{plViewingSlotText(plViewingStatus.viewing.scheduled_date)}</strong>.
                                            </p>
                                        )}
                                        <div className="pl-viewing-modal__actions">
                                            <button className="pl-viewing-modal__cancel" onClick={plCloseViewingModal}>Close</button>
                                            <button className="pl-viewing-modal__submit" onClick={() => navigate('/tenant/applications')}>
                                                {plViewingStatus.type === 'unlocked' ? 'Apply Now' : 'View My Requests'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="pl-viewing-modal__form">
                                            <div className="pl-viewing-modal__field">
                                                <label>Preferred Date</label>
                                                <div className="pl-viewing-modal__hint">
                                                    Pick a day within the next 60 days. The landlord will confirm the time with you.
                                                </div>
                                                <input
                                                    type="date"
                                                    value={plViewingForm.preferredDate}
                                                    onChange={(e) => setPlViewingForm({...plViewingForm, preferredDate: e.target.value})}
                                                    min={plLocalDate()}
                                                    max={plLocalDate(60)}
                                                />
                                            </div>

                                            <div className="pl-viewing-modal__field">
                                                <label>Preferred Time</label>
                                                <select
                                                    value={plViewingForm.preferredTime}
                                                    onChange={(e) => setPlViewingForm({...plViewingForm, preferredTime: e.target.value})}
                                                >
                                                    <option value="">Select a time slot</option>
                                                    {plSelectedProperty.viewingAvailability?.timeSlots?.map((slot, idx) => (
                                                        <option key={idx} value={slot}>{slot}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {plViewingError && <div className="pl-viewing-modal__error">{plViewingError}</div>}
                                        </div>

                                        <div className="pl-viewing-modal__actions">
                                            <button className="pl-viewing-modal__cancel" onClick={plCloseViewingModal}>
                                                Cancel
                                            </button>
                                            <button
                                                className="pl-viewing-modal__submit"
                                                onClick={plSubmitViewingRequest}
                                                disabled={plViewingBusy || !plViewingForm.preferredDate || !plViewingForm.preferredTime}
                                            >
                                                <Calendar size={18} />
                                                {plViewingBusy ? 'Sending...' : 'Submit Request'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}


            {plShowLandlordModal && (
                <div className="pl-mini-overlay" onClick={() => { setPlShowLandlordModal(false); setPlLandlordProfile(null); }}>
                    <div className="pl-mini-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="pl-mini-modal__header">
                            <h3>Landlord Profile</h3>
                            <button onClick={() => { setPlShowLandlordModal(false); setPlLandlordProfile(null); }}><X size={20} /></button>
                        </div>
                        <div className="pl-mini-modal__body">
                            {plLandlordLoading ? (
                                <p style={{padding: '2rem', color: 'var(--pl-gray-500)'}}>Loading...</p>
                            ) : plLandlordProfile ? (
                                <>
                                    <div className="pl-mini-modal__avatar">
                                        {(plLandlordProfile.name || 'L')[0].toUpperCase()}
                                    </div>
                                    <div className="pl-mini-modal__name">
                                        {plLandlordProfile.name}
                                        {plLandlordProfile.verification_status === 'verified' && (
                                            <BadgeCheck size={18} style={{color: 'var(--pl-green)', marginLeft: '0.375rem'}} />
                                        )}
                                    </div>
                                    <div className="pl-mini-modal__rows">
                                        <div className="pl-mini-modal__row">
                                            <span>Phone</span>
                                            {plLandlordProfile.phone ? (
                                                <a href={`tel:${plLandlordProfile.phone}`} className="pl-mini-modal__link">
                                                    {plLandlordProfile.phone}
                                                </a>
                                            ) : plLandlordProfile.contact_requires_login ? (
                                                <button className="pl-mini-modal__link pl-mini-modal__link-btn" onClick={() => navigate(loginRedirect())}>
                                                    Log in to see
                                                </button>
                                            ) : <span>Not shared, use Message Landlord</span>}
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Member Since</span>
                                            <span>{plLandlordProfile.member_since}</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Experience</span>
                                            <span>{plLandlordProfile.experience_years || 'N/A'} years</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Properties</span>
                                            <span>{plLandlordProfile.properties_count} listings</span>
                                        </div>
                                        <div className="pl-mini-modal__row">
                                            <span>Verified</span>
                                            <span>{plLandlordProfile.verification_status === 'verified' ? '✓ Verified' : 'Unverified'}</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p style={{padding: '2rem', color: 'var(--pl-gray-500)'}}>Profile not available</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PropertyListings;
