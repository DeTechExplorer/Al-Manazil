import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search, Heart, Building2, MapPin, Bed, Bath, Square, Star,
    X, User, Trash2, Eye, Grid3X3, List, Menu, Bell, LogOut,
    Settings, FileText, CreditCard, HelpCircle, MessageCircle,
    Sparkles, BadgeCheck, HeartOff, ArrowRight, Filter, Loader2
} from 'lucide-react';
import '../../css/TenantCSS/SavedProperties.css';
import api from '../../api/axiosClient.js';
import Avatar from '../../components/Avatar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { loginRedirect } from '../../api/session.js';
import TenantSidebar from './TenantSidebar.jsx';

const SavedProperties = () => {
    const navigate = useNavigate();
    const { user, logout, isAuthenticated, isLoading: authLoading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [spViewMode, setSpViewMode] = useState('grid');
    const [spSearchQuery, setSpSearchQuery] = useState('');
    const [spSortBy, setSpSortBy] = useState('recent');
    const [spShowRemoveModal, setSpShowRemoveModal] = useState(false);
    const [spPropertyToRemove, setSpPropertyToRemove] = useState(null);
    const [spSavedList, setSpSavedList] = useState([]);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) {
            navigate(loginRedirect());
            return;
        }
        fetchSavedProperties();
    }, [isAuthenticated, authLoading, navigate]);


    const fetchSavedProperties = async () => {
        setIsPageLoading(true);
        setError('');
        try {
            const response = await api.get('/tenants/saved');
            if (response.data.success) {
                setSpSavedList(response.data.saved.map(item => ({
                    id: item.property_id,
                    savedId: item.saved_id,
                    title: item.title,
                    location: `${item.location}, ${item.emirate}`,
                    emirate: item.emirate,
                    price: item.yearly_rate || item.monthly_rate * 12 || 0,
                    type: 'Property',
                    bedrooms: item.bedrooms,
                    bathrooms: item.bathrooms,
                    area: item.area_sqft,
                    image: item.primary_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
                    landlord: {
                        name: item.landlord_name,
                        phone: item.landlord_phone,
                    },
                    savedAt: item.saved_at,
                    notes: item.personal_notes,
                    available: item.is_available !== false
                })));
            }
        } catch (err) {
            console.error('fetchSavedProperties error:', err);
            setError('Failed to load saved properties. Please try again.');
        } finally {
            setIsPageLoading(false);
        }
    };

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

    const spRemoveProperty = async (propertyId) => {
        try {
            await api.delete(`/tenants/saved/${propertyId}`);
            setSpSavedList(prev => prev.filter(p => p.id !== propertyId));
            setSpShowRemoveModal(false);
            setSpPropertyToRemove(null);
        } catch (err) {
            console.error('unsave error:', err);
            setError('Failed to remove property. Please try again.');
        }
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
        navigate(`/tenant/properties?property=${propertyId}`);
    };

    if (isPageLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem', flexDirection: 'column' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#6b7280' }}>Loading saved properties...</p>
            </div>
        );
    }
    return (
        <div className="sp-layout">
            <TenantSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />
            <main className="sp-main">
                <header className="sp-header">
                    <div className="sp-header__left">
                        <button className="sp-header__menu-btn" onClick={() => setSidebarOpen(true)}>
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
                                    className={`sp-card ${property.featured ? 'sp-card--featured' : ''} ${property.available ? '' : 'sp-card--unavailable'}`}
                                    onClick={() => property.available && spViewProperty(property.id)}
                                >
                                    <div className="sp-card__image">
                                        <img src={property.image} alt={property.title} />
                                        {!property.available && (
                                            <span className="sp-card__badge sp-card__badge--unavailable">No longer available</span>
                                        )}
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
                                                <Avatar src={property.landlord.avatar} name={property.landlord.name} size={28} />
                                                <span>{property.landlord.name}</span>
                                                <div className="sp-card__rating">
                                                    <Star size={12} fill="currentColor" />
                                                    {property.landlord.rating}
                                                </div>
                                            </div>
                                            <button
                                                className="sp-card__view-btn"
                                                disabled={!property.available}
                                                onClick={(e) => { e.stopPropagation(); spViewProperty(property.id); }}
                                            >
                                                {property.available ? <>View <ArrowRight size={16} /></> : 'Unavailable'}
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