import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
    Search, Heart, Building2, MapPin, Bed, Bath, Square, Star,
    SlidersHorizontal, X, ChevronLeft, ChevronRight, User, Calendar,
    Car, Wifi, Dumbbell, Shield, Wind, Tv, Utensils, Trees,
    MessageCircle, Check, Clock, BadgeCheck, Eye,
    Grid3X3, List, ArrowUpDown, Sparkles, Waves, Building,
    Menu, Bell, LogOut, Settings, FileText, CreditCard, HelpCircle
} from 'lucide-react';
import '../css/PropertyListing.css';

const PropertyListings = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [plSearchQuery, setPlSearchQuery] = useState('');
    const [plShowFilters, setPlShowFilters] = useState(false);
    const [plViewMode, setPlViewMode] = useState('grid');
    const [plSortBy, setPlSortBy] = useState('newest');
    const [plSavedProperties, setPlSavedProperties] = useState([]);
    const [plSelectedProperty, setPlSelectedProperty] = useState(null);
    const [plCurrentImageIndex, setPlCurrentImageIndex] = useState(0);
    const [plSidebarOpen, setPlSidebarOpen] = useState(true);
    const [plShowViewingModal, setPlShowViewingModal] = useState(false);
    const [plViewingForm, setPlViewingForm] = useState({
        preferredDate: '',
        preferredTime: '',
        message: ''
    });
    const [plViewingSubmitted, setPlViewingSubmitted] = useState(false);

    const [plFilters, setPlFilters] = useState({
        emirate: 'all',
        propertyType: 'all',
        minPrice: '',
        maxPrice: '',
        bedrooms: 'all',
        furnished: 'all'
    });

    const plAllProperties = [
        {
            id: 1,
            title: 'Luxury Marina Apartment with Stunning Sea View',
            description: 'Experience luxury living in this beautifully designed 2-bedroom apartment overlooking the Marina. Floor-to-ceiling windows offer breathtaking views of the water and city skyline. The open-plan living area features premium finishes, a modern kitchen with top-of-the-line appliances, and a spacious balcony perfect for entertaining.',
            location: 'Dubai Marina, Tower 5, Floor 32',
            emirate: 'Dubai',
            price: 95000,
            paymentTerms: '4 cheques',
            type: 'Apartment',
            bedrooms: 2,
            bathrooms: 2,
            area: 1450,
            furnished: 'Furnished',
            availableFrom: '2026-02-01',
            images: [
                'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
            ],
            amenities: ['Swimming Pool', 'Gym', 'Parking', '24/7 Security', 'Balcony', 'Central AC'],
            nearbyPlaces: ['Marina Mall - 5 min', 'Metro Station - 8 min', 'Beach - 3 min'],
            landlord: {
                id: 101,
                name: 'Ahmed Al Maktoum',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                rating: 4.9,
                reviewCount: 47,
                responseRate: 98,
                responseTime: 'Within 2 hours',
                memberSince: '2021',
                verified: true,
                propertiesListed: 12
            },
            featured: true,
            verified: true,
            views: 234,
            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        },
        {
            id: 2,
            title: 'Modern Studio in Business Bay',
            description: 'Compact yet stylish studio apartment in the heart of Business Bay. Perfect for young professionals. Features a smart layout with sleeping area, kitchenette, and modern bathroom.',
            location: 'Business Bay, Executive Tower K, Floor 18',
            emirate: 'Dubai',
            price: 45000,
            paymentTerms: '2 cheques',
            type: 'Studio',
            bedrooms: 0,
            bathrooms: 1,
            area: 520,
            furnished: 'Furnished',
            availableFrom: '2026-01-20',
            images: [
                'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
            ],
            amenities: ['Gym', 'Swimming Pool', 'Parking', 'Security', 'Central AC'],
            nearbyPlaces: ['Dubai Mall - 10 min', 'Metro Station - 5 min'],
            landlord: {
                id: 102,
                name: 'Sara Properties LLC',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
                rating: 4.7,
                reviewCount: 32,
                responseRate: 95,
                responseTime: 'Within 4 hours',
                memberSince: '2022',
                verified: true,
                propertiesListed: 8
            },
            featured: false,
            verified: true,
            views: 156,

            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        },
        {
            id: 3,
            title: 'Spacious Villa with Private Pool in Arabian Ranches',
            description: 'Beautiful 4-bedroom villa in the prestigious Arabian Ranches community. This family home features a private garden with swimming pool, spacious living areas, modern kitchen, and covered parking.',
            location: 'Arabian Ranches 2, Palma Residence',
            emirate: 'Dubai',
            price: 220000,
            paymentTerms: '4 cheques',
            type: 'Villa',
            bedrooms: 4,
            bathrooms: 5,
            area: 3800,
            furnished: 'Unfurnished',
            availableFrom: '2026-03-01',
            images: [
                'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
                'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'
            ],
            amenities: ['Private Pool', 'Garden', 'Parking', 'Maid Room', 'Central AC'],
            nearbyPlaces: ['GEMS School - 5 min', 'Golf Club - 3 min'],
            landlord: {
                id: 103,
                name: 'Mohammed Real Estate',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
                rating: 4.8,
                reviewCount: 28,
                responseRate: 92,
                responseTime: 'Within 1 day',
                memberSince: '2020',
                verified: true,
                propertiesListed: 5
            },
            featured: true,
            verified: true,
            views: 189,
            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        },
        {
            id: 4,
            title: 'Cozy 1BR in Al Reem Island',
            description: 'Well-maintained 1-bedroom apartment in Al Reem Island with stunning city views. Features open kitchen, spacious bedroom with built-in wardrobes.',
            location: 'Al Reem Island, Sun Tower',
            emirate: 'Abu Dhabi',
            price: 55000,
            paymentTerms: '2 cheques',
            type: 'Apartment',
            bedrooms: 1,
            bathrooms: 1,
            area: 850,
            furnished: 'Semi-Furnished',
            availableFrom: '2026-01-15',
            images: [
                'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
            ],
            amenities: ['Gym', 'Swimming Pool', 'Parking', 'Kids Play Area'],
            nearbyPlaces: ['Boutik Mall - 5 min', 'Reem Park - 10 min'],
            landlord: {
                id: 104,
                name: 'Khalid Properties',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
                rating: 4.6,
                reviewCount: 19,
                responseRate: 88,
                responseTime: 'Within 6 hours',
                memberSince: '2023',
                verified: false,
                propertiesListed: 3
            },
            featured: false,
            verified: false,
            views: 98,
            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        },
        {
            id: 5,
            title: 'Premium 3BR Penthouse in JBR',
            description: 'Exclusive penthouse living in Jumeirah Beach Residence. Stunning 3-bedroom duplex offers panoramic sea views, private rooftop terrace, premium finishes throughout.',
            location: 'JBR, Sadaf Tower, Penthouse Level',
            emirate: 'Dubai',
            price: 350000,
            paymentTerms: '1 cheque',
            type: 'Penthouse',
            bedrooms: 3,
            bathrooms: 4,
            area: 4200,
            furnished: 'Furnished',
            availableFrom: '2026-02-15',
            images: [
                'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
                'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800'
            ],
            amenities: ['Private Terrace', 'Beach Access', 'Smart Home', 'Gym', 'Concierge'],
            nearbyPlaces: ['The Walk JBR - 1 min', 'Beach - Direct Access'],
            landlord: {
                id: 105,
                name: 'Luxury Homes UAE',
                avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100',
                rating: 5.0,
                reviewCount: 15,
                responseRate: 100,
                responseTime: 'Within 1 hour',
                memberSince: '2019',
                verified: true,
                propertiesListed: 20
            },
            featured: true,
            verified: true,
            views: 312,
            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        },
        {
            id: 6,
            title: 'Family Townhouse in Sharjah',
            description: 'Affordable 3-bedroom townhouse perfect for families. Features spacious living areas, private garden, parking, and close proximity to schools.',
            location: 'Al Nahda, Sharjah',
            emirate: 'Sharjah',
            price: 65000,
            paymentTerms: '4 cheques',
            type: 'Townhouse',
            bedrooms: 3,
            bathrooms: 3,
            area: 2200,
            furnished: 'Unfurnished',
            availableFrom: '2026-01-25',
            images: [
                'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
            ],
            amenities: ['Garden', 'Parking', 'Central AC', 'Storage'],
            nearbyPlaces: ['Mosque - 2 min', 'Schools - 5 min'],
            landlord: {
                id: 106,
                name: 'Sharjah Properties',
                avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100',
                rating: 4.5,
                reviewCount: 23,
                responseRate: 85,
                responseTime: 'Within 1 day',
                memberSince: '2021',
                verified: true,
                propertiesListed: 7
            },
            featured: false,
            verified: true,
            views: 145,
            viewingAvailability: {
                days: ['Saturday', 'Sunday', 'Monday'],
                timeSlots: ['Morning (9AM-12PM)', 'Afternoon (12PM-5PM)']
            }
        }
    ];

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

    const plSortedProperties = [...plFilteredProperties].sort((a, b) => {
        switch (plSortBy) {
            case 'price-low': return a.price - b.price;
            case 'price-high': return b.price - a.price;
            case 'rating': return b.landlord.rating - a.landlord.rating;
            default: return new Date(b.availableFrom) - new Date(a.availableFrom);
        }
    });

    const plToggleSaveProperty = (propertyId, e) => {
        e.stopPropagation();
        setPlSavedProperties(prev =>
            prev.includes(propertyId) ? prev.filter(id => id !== propertyId) : [...prev, propertyId]
        );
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

    const plFormatPrice = (price) => new Intl.NumberFormat('en-AE').format(price);
    const plFormatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' });
    const plHasActiveFilters = () => plFilters.emirate !== 'all' || plFilters.propertyType !== 'all' || plFilters.minPrice !== '' || plFilters.maxPrice !== '' || plFilters.bedrooms !== 'all' || plFilters.furnished !== 'all' || plSearchQuery !== '';
    const plHandleApplyViewing = (e) => {
        e.stopPropagation();
        setPlShowViewingModal(true);
        setPlViewingForm({ preferredDate: '', preferredTime: '', message: '' });
        setPlViewingSubmitted(false);
    };

    const plSubmitViewingRequest = () => {
        console.log('Viewing request:', {
            propertyId: plSelectedProperty.id,
            ...plViewingForm
        });
        setPlViewingSubmitted(true);
        setTimeout(() => {
            setPlShowViewingModal(false);
            setPlViewingSubmitted(false);
        }, 2000);
    };

    const plCloseViewingModal = () => {
        setPlShowViewingModal(false);
        setPlViewingForm({ preferredDate: '', preferredTime: '', message: '' });
    };

    return (
        <div className="pl-page">

            <aside className={`pl-sidebar ${plSidebarOpen ? '' : 'pl-sidebar--closed'}`}>
                <div className="pl-sidebar__inner">
                    <Link to="/" className="pl-sidebar__logo">
                        <div className="pl-sidebar__logo-icon"><span>م</span></div>
                        <div className="pl-sidebar__logo-text">
                            <span className="pl-sidebar__logo-title">Manazil</span>
                            <span className="pl-sidebar__logo-subtitle">منازل</span>
                        </div>
                    </Link>

                    <nav className="pl-sidebar__nav">
                        <div className="pl-sidebar__section">
                            <span className="pl-sidebar__label">Main Menu</span>
                            <Link to="/tenant/browse" className="pl-sidebar__link"><Search size={20} /><span>Search</span></Link>
                            <Link to="/tenant/properties" className="pl-sidebar__link pl-sidebar__link--active"><Building2 size={20} /><span>Property Listings</span></Link>
                            <Link to="/tenant/saved" className="pl-sidebar__link">
                                <Heart size={20} /><span>Saved Properties</span>
                                {plSavedProperties.length > 0 && <span className="pl-sidebar__badge">{plSavedProperties.length}</span>}
                            </Link>
                        </div>
                        <div className="pl-sidebar__section">
                            <span className="pl-sidebar__label">My Rentals</span>
                            <Link to="/tenant/applications" className="pl-sidebar__link"><FileText size={20} /><span>Applications</span></Link>
                            <Link to="/tenant/viewings" className="pl-sidebar__link"><Eye size={20} /><span>Scheduled Viewings</span></Link>
                            <Link to="/tenant/payments" className="pl-sidebar__link"><CreditCard size={20} /><span>Payments</span></Link>
                        </div>
                        <div className="pl-sidebar__section">
                            <span className="pl-sidebar__label">Account</span>
                            <Link to="/tenant/messages" className="pl-sidebar__link"><MessageCircle size={20} /><span>Messages</span></Link>
                            <Link to="/tenant/settings" className="pl-sidebar__link"><Settings size={20} /><span>Settings</span></Link>
                            <Link to="/tenant/help" className="pl-sidebar__link"><HelpCircle size={20} /><span>Help Center</span></Link>
                        </div>
                    </nav>

                    <div className="pl-sidebar__user">
                        <div className="pl-sidebar__user-avatar"><User size={20} /></div>
                        <div className="pl-sidebar__user-info">
                            <span className="pl-sidebar__user-name">Welcome, Tenant</span>
                            <span className="pl-sidebar__user-email">tenant@email.com</span>
                        </div>
                        <button className="pl-sidebar__logout"><LogOut size={18} /></button>
                    </div>
                </div>
            </aside>


            <main className="pl-main">
                <header className="pl-header">
                    <div className="pl-header__left">
                        <button className="pl-header__menu" onClick={() => setPlSidebarOpen(!plSidebarOpen)}><Menu size={24} /></button>
                        <div>
                            <h1 className="pl-header__title">Property Listings</h1>
                            <p className="pl-header__subtitle">{plSortedProperties.length} properties available</p>
                        </div>
                    </div>
                    <button className="pl-header__bell"><Bell size={20} /></button>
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
                                            <img src={property.landlord.avatar} alt={property.landlord.name} />
                                            <span>{property.landlord.name}</span>
                                            <div className="pl-card__rating"><Star size={12} fill="currentColor" /> {property.landlord.rating}</div>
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
                                        <span className="pl-modal__payment-terms">{plSelectedProperty.paymentTerms}</span>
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
                                        <img src={plSelectedProperty.landlord.avatar} alt={plSelectedProperty.landlord.name} />
                                        <div className="pl-modal__landlord-info">
                                            <span className="pl-modal__landlord-name">{plSelectedProperty.landlord.name}{plSelectedProperty.landlord.verified && <BadgeCheck size={16} />}</span>
                                            <span className="pl-modal__landlord-rating"><Star size={14} fill="currentColor" />{plSelectedProperty.landlord.rating}<span>({plSelectedProperty.landlord.reviewCount} reviews)</span></span>
                                        </div>
                                    </div>
                                    <div className="pl-modal__landlord-stats">
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Response Rate</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.responseRate}%</span></div>
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Response Time</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.responseTime}</span></div>
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Member Since</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.memberSince}</span></div>
                                        <div className="pl-modal__landlord-stat"><span className="pl-modal__stat-label">Properties</span><span className="pl-modal__stat-value">{plSelectedProperty.landlord.propertiesListed} listings</span></div>
                                    </div>
                                    <button className="pl-modal__profile-btn" onClick={() => navigate(`/landlord/profile/${plSelectedProperty.landlord.id}`)}><User size={16} /> View Landlord Profile</button>
                                </div>
                                <div className="pl-modal__actions">
                                    <button className="pl-modal__apply-btn" onClick={plHandleApplyViewing}>
                                        <Eye size={18} /> Apply for Viewing
                                    </button>
                                    <button className="pl-modal__message-btn"><MessageCircle size={18} /> Message Landlord</button>
                                </div>
                                <div className="pl-modal__stats">
                                    <div className="pl-modal__stat-row"><Eye size={16} /><span>{plSelectedProperty.views} people viewed this property</span></div>
                                    <div className="pl-modal__stat-row"><Clock size={16} /><span>Available from {plFormatDate(plSelectedProperty.availableFrom)}</span></div>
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
                                <h3>Request Submitted!</h3>
                                <p>The landlord will review your viewing request and get back to you soon.</p>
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

                                <div className="pl-viewing-modal__form">
                                    <div className="pl-viewing-modal__field">
                                        <label>Preferred Date</label>
                                        <div className="pl-viewing-modal__hint">
                                            Available: {plSelectedProperty.viewingAvailability?.days?.join(', ') || 'Contact landlord'}
                                        </div>
                                        <input
                                            type="date"
                                            value={plViewingForm.preferredDate}
                                            onChange={(e) => setPlViewingForm({...plViewingForm, preferredDate: e.target.value})}
                                            min={new Date().toISOString().split('T')[0]}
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

                                    <div className="pl-viewing-modal__field">
                                        <label>Message to Landlord (Optional)</label>
                                        <textarea
                                            placeholder="Introduce yourself or ask any questions about the property..."
                                            value={plViewingForm.message}
                                            onChange={(e) => setPlViewingForm({...plViewingForm, message: e.target.value})}
                                            rows={3}
                                        />
                                    </div>
                                </div>

                                <div className="pl-viewing-modal__actions">
                                    <button className="pl-viewing-modal__cancel" onClick={plCloseViewingModal}>
                                        Cancel
                                    </button>
                                    <button
                                        className="pl-viewing-modal__submit"
                                        onClick={plSubmitViewingRequest}
                                        disabled={!plViewingForm.preferredDate || !plViewingForm.preferredTime}
                                    >
                                        <Calendar size={18} />
                                        Submit Request
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PropertyListings;