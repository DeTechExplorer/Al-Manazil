import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search, Heart, Building2, MapPin, Bed, Bath, Square, Star,
    X, User, Trash2, Eye, Grid3X3, List, Menu, Bell, LogOut,
    Settings, FileText, CreditCard, HelpCircle, MessageCircle,
    Sparkles, BadgeCheck, HeartOff, ArrowRight, Filter
} from 'lucide-react';
import '../css/SavedProperties.css';

const SavedProperties = () => {
    const navigate = useNavigate();
    const [spSidebarOpen, setSpSidebarOpen] = useState(true);
    const [spViewMode, setSpViewMode] = useState('grid');
    const [spSearchQuery, setSpSearchQuery] = useState('');
    const [spSortBy, setSpSortBy] = useState('recent');
    const [spShowRemoveModal, setSpShowRemoveModal] = useState(false);
    const [spPropertyToRemove, setSpPropertyToRemove] = useState(null);


    const [spSavedList, setSpSavedList] = useState([
        {
            id: 1,
            title: 'Luxury Marina Apartment with Stunning Sea View',
            location: 'Dubai Marina, Tower 5, Floor 32',
            emirate: 'Dubai',
            price: 95000,
            type: 'Apartment',
            bedrooms: 2,
            bathrooms: 2,
            area: 1450,
            furnished: 'Furnished',
            image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
            landlord: {
                name: 'Ahmed Al Maktoum',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
                rating: 4.9,
                verified: true
            },
            savedAt: '2026-01-20T10:30:00',
            featured: true,
            verified: true
        },
        {
            id: 2,
            title: 'Modern Studio in Business Bay',
            location: 'Business Bay, Executive Tower K, Floor 18',
            emirate: 'Dubai',
            price: 45000,
            type: 'Studio',
            bedrooms: 0,
            bathrooms: 1,
            area: 520,
            furnished: 'Furnished',
            image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
            landlord: {
                name: 'Sara Properties LLC',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
                rating: 4.7,
                verified: true
            },
            savedAt: '2026-01-19T14:20:00',
            featured: false,
            verified: true
        },
        {
            id: 3,
            title: 'Spacious Villa with Private Pool in Arabian Ranches',
            location: 'Arabian Ranches 2, Palma Residence',
            emirate: 'Dubai',
            price: 220000,
            type: 'Villa',
            bedrooms: 4,
            bathrooms: 5,
            area: 3800,
            furnished: 'Unfurnished',
            image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
            landlord: {
                name: 'Mohammed Real Estate',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
                rating: 4.8,
                verified: true
            },
            savedAt: '2026-01-18T09:15:00',
            featured: true,
            verified: true
        },
        {
            id: 5,
            title: 'Premium 3BR Penthouse in JBR',
            location: 'JBR, Sadaf Tower, Penthouse Level',
            emirate: 'Dubai',
            price: 350000,
            type: 'Penthouse',
            bedrooms: 3,
            bathrooms: 4,
            area: 4200,
            furnished: 'Furnished',
            image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
            landlord: {
                name: 'Luxury Homes UAE',
                avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100',
                rating: 5.0,
                verified: true
            },
            savedAt: '2026-01-15T16:45:00',
            featured: true,
            verified: true
        }
    ]);


    const spFilteredList = spSavedList
        .filter(property => {
            if (!spSearchQuery) return true;
            const query = spSearchQuery.toLowerCase();
            return (
                property.title.toLowerCase().includes(query) ||
                property.location.toLowerCase().includes(query) ||
                property.type.toLowerCase().includes(query)
            );
        })
        .sort((a, b) => {
            switch (spSortBy) {
                case 'price-low': return a.price - b.price;
                case 'price-high': return b.price - a.price;
                case 'name': return a.title.localeCompare(b.title);
                default: return new Date(b.savedAt) - new Date(a.savedAt);
            }
        });

    const spRemoveProperty = (propertyId) => {
        setSpSavedList(prev => prev.filter(p => p.id !== propertyId));
        setSpShowRemoveModal(false);
        setSpPropertyToRemove(null);
    };


    const spOpenRemoveModal = (property, e) => {
        e.stopPropagation();
        setSpPropertyToRemove(property);
        setSpShowRemoveModal(true);
    };


    const spFormatPrice = (price) => new Intl.NumberFormat('en-AE').format(price);


    const spFormatDate = (dateStr) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short' });
    };

    const spViewProperty = (propertyId) => {
        navigate(`/tenant/properties#property-${propertyId}`);
    };

    return (
        <div className="sp-layout">

            <aside className={`sp-sidebar ${spSidebarOpen ? 'sp-sidebar--open' : 'sp-sidebar--closed'}`}>
                <div className="sp-sidebar__inner">
                    <a href="/" className="sp-sidebar__logo">
                        <div className="sp-sidebar__logo-icon"><span>م</span></div>
                        <div className="sp-sidebar__logo-text">
                            <span className="sp-sidebar__logo-title">Manazil</span>
                            <span className="sp-sidebar__logo-subtitle">منازل</span>
                        </div>
                    </a>

                    <nav className="sp-sidebar__nav">
                        <div className="sp-sidebar__section">
                            <span className="sp-sidebar__label">Main Menu</span>
                            <a href="/tenant/search" className="sp-sidebar__link">
                                <Search size={20} /><span>Search</span>
                            </a>
                            <a href="/tenant/properties" className="sp-sidebar__link">
                                <Building2 size={20} /><span>Property Listings</span>
                            </a>
                            <a href="/tenant/saved" className="sp-sidebar__link sp-sidebar__link--active">
                                <Heart size={20} /><span>Saved Properties</span>
                                {spSavedList.length > 0 && (
                                    <span className="sp-sidebar__badge">{spSavedList.length}</span>
                                )}
                            </a>
                        </div>

                        <div className="sp-sidebar__section">
                            <span className="sp-sidebar__label">My Rentals</span>
                            <a href="/tenant/applications" className="sp-sidebar__link">
                                <FileText size={20} /><span>Applications</span>
                            </a>
                            <a href="/tenant/viewings" className="sp-sidebar__link">
                                <Eye size={20} /><span>Scheduled Viewings</span>
                            </a>
                            <a href="/tenant/payments" className="sp-sidebar__link">
                                <CreditCard size={20} /><span>Payments</span>
                            </a>
                        </div>

                        <div className="sp-sidebar__section">
                            <span className="sp-sidebar__label">Account</span>
                            <a href="/tenant/messages" className="sp-sidebar__link">
                                <MessageCircle size={20} /><span>Messages</span>
                            </a>
                            <a href="/tenant/settings" className="sp-sidebar__link">
                                <Settings size={20} /><span>Settings</span>
                            </a>
                            <a href="/tenant/help" className="sp-sidebar__link">
                                <HelpCircle size={20} /><span>Help Center</span>
                            </a>
                        </div>
                    </nav>

                    <div className="sp-sidebar__user">
                        <div className="sp-sidebar__user-avatar"><User size={20} /></div>
                        <div className="sp-sidebar__user-info">
                            <span className="sp-sidebar__user-name">Welcome, Tenant</span>
                            <span className="sp-sidebar__user-email">tenant@email.com</span>
                        </div>
                        <button className="sp-sidebar__logout" title="Logout"><LogOut size={18} /></button>
                    </div>
                </div>
            </aside>


            <main className="sp-main">
                <header className="sp-header">
                    <div className="sp-header__left">
                        <button className="sp-header__menu-btn" onClick={() => setSpSidebarOpen(!spSidebarOpen)}>
                            <Menu size={24} />
                        </button>
                        <div className="sp-header__title-wrap">
                            <h1 className="sp-header__title">Saved Properties</h1>
                            <p className="sp-header__subtitle">
                                {spSavedList.length} {spSavedList.length === 1 ? 'property' : 'properties'} saved
                            </p>
                        </div>
                    </div>
                    <div className="sp-header__right">
                        <button className="sp-header__icon-btn"><Bell size={20} /></button>
                    </div>
                </header>


                <div className="sp-toolbar">
                    <div className="sp-toolbar__search">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Search saved properties..."
                            value={spSearchQuery}
                            onChange={(e) => setSpSearchQuery(e.target.value)}
                        />
                        {spSearchQuery && (
                            <button className="sp-toolbar__search-clear" onClick={() => setSpSearchQuery('')}>
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="sp-toolbar__actions">
                        <div className="sp-toolbar__sort">
                            <Filter size={18} />
                            <select value={spSortBy} onChange={(e) => setSpSortBy(e.target.value)}>
                                <option value="recent">Recently Saved</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="name">Name A-Z</option>
                            </select>
                        </div>

                        <div className="sp-toolbar__view">
                            <button
                                className={spViewMode === 'grid' ? 'sp-toolbar__view-btn--active' : ''}
                                onClick={() => setSpViewMode('grid')}
                            >
                                <Grid3X3 size={18} />
                            </button>
                            <button
                                className={spViewMode === 'list' ? 'sp-toolbar__view-btn--active' : ''}
                                onClick={() => setSpViewMode('list')}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>


                <div className="sp-content">
                    {spFilteredList.length === 0 ? (
                        <div className="sp-empty">
                            {spSavedList.length === 0 ? (
                                <>
                                    <div className="sp-empty__icon">
                                        <HeartOff size={48} />
                                    </div>
                                    <h3 className="sp-empty__title">No Saved Properties Yet</h3>
                                    <p className="sp-empty__text">
                                        Start exploring and save properties you're interested in by clicking the heart icon.
                                    </p>
                                    <button className="sp-empty__btn" onClick={() => navigate('/tenant/properties')}>
                                        <Search size={18} />
                                        Browse Properties
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="sp-empty__icon">
                                        <Search size={48} />
                                    </div>
                                    <h3 className="sp-empty__title">No Results Found</h3>
                                    <p className="sp-empty__text">
                                        No saved properties match your search "{spSearchQuery}"
                                    </p>
                                    <button className="sp-empty__btn" onClick={() => setSpSearchQuery('')}>
                                        Clear Search
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className={`sp-grid ${spViewMode === 'list' ? 'sp-grid--list' : ''}`}>
                            {spFilteredList.map(property => (
                                <div
                                    key={property.id}
                                    className={`sp-card ${property.featured ? 'sp-card--featured' : ''}`}
                                    onClick={() => spViewProperty(property.id)}
                                >
                                    <div className="sp-card__image">
                                        <img src={property.image} alt={property.title} />
                                        {property.featured && (
                                            <span className="sp-card__badge sp-card__badge--featured">
                        <Sparkles size={12} />Featured
                      </span>
                                        )}
                                        {property.verified && (
                                            <span className="sp-card__badge sp-card__badge--verified">
                        <BadgeCheck size={12} />Verified
                      </span>
                                        )}
                                        <span className="sp-card__saved-date">
                      Saved {spFormatDate(property.savedAt)}
                    </span>
                                        <button
                                            className="sp-card__remove-btn"
                                            onClick={(e) => spOpenRemoveModal(property, e)}
                                            title="Remove from saved"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="sp-card__body">
                                        <div className="sp-card__top">
                                            <span className="sp-card__type">{property.type}</span>
                                            <span className="sp-card__price">
                        AED {spFormatPrice(property.price)}
                                                <small>/year</small>
                      </span>
                                        </div>

                                        <h3 className="sp-card__title">{property.title}</h3>

                                        <p className="sp-card__location">
                                            <MapPin size={14} />
                                            {property.location}
                                        </p>

                                        <div className="sp-card__specs">
                                            <span><Bed size={16} />{property.bedrooms === 0 ? 'Studio' : `${property.bedrooms} Beds`}</span>
                                            <span><Bath size={16} />{property.bathrooms} Bath</span>
                                            <span><Square size={16} />{spFormatPrice(property.area)} sqft</span>
                                        </div>

                                        <div className="sp-card__footer">
                                            <div className="sp-card__landlord">
                                                <img src={property.landlord.avatar} alt={property.landlord.name} />
                                                <span>{property.landlord.name}</span>
                                                <div className="sp-card__rating">
                                                    <Star size={12} fill="currentColor" />
                                                    {property.landlord.rating}
                                                </div>
                                            </div>
                                            <button className="sp-card__view-btn">
                                                View <ArrowRight size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>


            {spShowRemoveModal && spPropertyToRemove && (
                <div className="sp-modal-overlay" onClick={() => setSpShowRemoveModal(false)}>
                    <div className="sp-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="sp-modal__header">
                            <h3>Remove from Saved?</h3>
                            <button className="sp-modal__close" onClick={() => setSpShowRemoveModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="sp-modal__body">
                            <div className="sp-modal__property">
                                <img src={spPropertyToRemove.image} alt={spPropertyToRemove.title} />
                                <div className="sp-modal__property-info">
                                    <h4>{spPropertyToRemove.title}</h4>
                                    <p><MapPin size={14} />{spPropertyToRemove.location}</p>
                                    <span className="sp-modal__property-price">
                    AED {spFormatPrice(spPropertyToRemove.price)}/year
                  </span>
                                </div>
                            </div>
                            <p className="sp-modal__text">
                                Are you sure you want to remove this property from your saved list?
                            </p>
                        </div>
                        <div className="sp-modal__actions">
                            <button
                                className="sp-modal__btn sp-modal__btn--cancel"
                                onClick={() => setSpShowRemoveModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="sp-modal__btn sp-modal__btn--remove"
                                onClick={() => spRemoveProperty(spPropertyToRemove.id)}
                            >
                                <Trash2 size={16} />
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedProperties;