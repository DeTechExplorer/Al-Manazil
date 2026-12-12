import React, { useState, useEffect } from 'react';
import landingimage from "../../assets/images/landingpage.png";
import { useNavigate } from "react-router-dom";
import { getPublicProperties } from "../../api/propertyApi.js";



import {
    Home, Building, Search, FileText, MessageSquare, Star,
    Shield, Clock, Users, CheckCircle, ArrowRight, Menu, X
} from 'lucide-react';
import '../../css/Landlord/LandingPage.css';

export default function LandingPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);


    const [listingTotal, setListingTotal] = useState(null);
    const [newestListing, setNewestListing] = useState(null);

    useEffect(() => {
        getPublicProperties({ limit: 1 })
            .then(({ data }) => {
                setListingTotal(data.total ?? null);
                setNewestListing(data.properties?.[0] || null);
            })
            .catch(() => {});
    }, []);

    const stats = [
        listingTotal !== null && { number: listingTotal.toLocaleString(), label: listingTotal === 1 ? 'Home available now' : 'Homes available now' },
        { number: '7', label: 'Emirates covered' },
        { number: '61,000+', label: 'Real listings behind our rent estimates' },
    ].filter(Boolean);

    const getColorClasses = (color) => {
        switch(color) {
            case 'red': return 'bg-red-100 text-red-600';
            case 'green': return 'bg-green-100 text-green-600';
            case 'amber': return 'bg-amber-100 text-amber-600';
            case 'black': return 'bg-gray-100 text-black';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const navigate = useNavigate();

    return (
        <div className="landing-page">
            <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
                <div className="navbar-container">

                    <div className="logo">
                        <div className="logo-icon">
                            <span className="logo-text">م</span>
                        </div>
                        <div>
                            <h1 className="logo-title">Manazil</h1>
                            <p className="logo-subtitle">منازل</p>
                        </div>
                    </div>

                    <div className="desktop-cta">

                    </div>


                    <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>


                {isMenuOpen && (
                    <div className="mobile-menu">
                        <a href="#features">Features</a>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#about">About Us</a>
                        <a href="#contact">Contact</a>
                        <div className="mobile-cta">

                            <button className="btn-primary">Sign In</button>
                        </div>
                    </div>
                )}
            </nav>


            <section className="hero">
                <div className="hero-container">
                    <div className="hero-content">
                        <h2 className="hero-title">
                            Find Your Perfect
                            <span className="hero-title-highlight">Home in the UAE</span>
                        </h2>
                        <p className="hero-description">
                            Find rental homes across all seven Emirates, book viewings, apply and sign your lease online.
                        </p>


                        <div className="lp-hero-cta">
                            <button className="ll-btn-hero btn-primary"
                                    onClick={() => navigate("/tenant/browse")}>

                                <Home size={24} />
                                I'm Looking for a Home
                                <ArrowRight className="btn-icon" size={20} />
                            </button>

                            <button className="ll-btn-hero btn-primary"
                                onClick={() => navigate("/landlord/register")}
                                >
                                <Building size={24} />
                                I'm a Landlord
                                <ArrowRight className="btn-icon" size={20} />
                            </button>

                        </div>

                        <div className="trust-indicators">
                            <div className="trust-item">
                                <CheckCircle className="trust-icon" size={20} />
                                <span>Book viewings online</span>
                            </div>
                            <div className="trust-item">
                                <CheckCircle className="trust-icon" size={20} />
                                <span>Apply online</span>
                            </div>
                            <div className="trust-item">
                                <CheckCircle className="trust-icon" size={20} />
                                <span>Sign your lease online</span>
                            </div>
                        </div>
                    </div>


                    <div className="hero-image">
                        {newestListing?.primary_image_url ? (
                            <div
                                className="hero-image-container hero-image-container--link"
                                onClick={() => navigate(`/tenant/properties?property=${newestListing.property_id}`)}
                            >
                                <img src={newestListing.primary_image_url} alt={newestListing.title} />
                                <div className="hero-image-overlay" />
                                <div className="hero-image-content">
                                    <div className="hero-image-content-container">
                                        <p className="hero-image-subtitle">Newest listing</p>
                                        <h3 className="hero-image-title">{newestListing.title}</h3>
                                        {newestListing.yearly_rate && (
                                            <p className="hero-image-price">AED {Math.round(Number(newestListing.yearly_rate)).toLocaleString()}/year</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="hero-image-container">
                                <img src={landingimage} alt="Apartment buildings in the UAE" />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="stats">
                <div className="stats-container">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-item">
                            <div className="stat-number">{stat.number}</div>
                            <div className="stat-label">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>



            <section id="how-it-works" className="how-it-works">
                <div className="how-it-works-container">
                    <div className="how-it-works-header">
                        <h2 className="how-it-works-title">How It Works</h2>
                        <p className="how-it-works-description">
                            Finding your new home is easier than ever with Manazil
                        </p>
                    </div>

                    <div className="how-it-works-grid">
                        {[
                            {
                                step: '01',
                                title: 'Search & Discover',
                                description: 'Browse verified properties across all Emirates with smart filters tailored to your needs.',
                                icon: Search,
                                color: 'red'
                            },
                            {
                                step: '02',
                                title: 'Apply Online',
                                description: 'Submit your application directly through the platform with all required documents.',
                                icon: FileText,
                                color: 'amber'
                            },
                            {
                                step: '03',
                                title: 'Move In',
                                description: 'Get approved, sign your lease, and move into your new home hassle-free.',
                                icon: Home,
                                color: 'green'
                            }
                        ].map((step, index) => (
                            <div key={index} className="how-it-works-item">
                                <div className={`how-it-works-icon ${getColorClasses(step.color)}`}>
                                    <step.icon size={32} />
                                </div>
                                <div className="how-it-works-step">{step.step}</div>
                                <h3 className="how-it-works-title">{step.title}</h3>
                                <p className="how-it-works-description">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>


            <section className="cta">
                <div className="cta-container">
                    <h2 className="cta-title">Ready to Find Your Perfect Home?</h2>
                    <p className="cta-description">
                        Browse homes across the UAE, book a viewing and apply online in a few steps
                    </p>
                    <div className="cta-buttons">
                        <button className="btn-cta btn-primary" onClick={() => navigate('/tenant/browse')}>Start Searching Now</button>
                        <button className="btn-cta btn-primary" onClick={() => navigate('/landlord/login')}>List Your Property</button>
                    </div>
                </div>
            </section>


            <footer className="footer">
                <div className="footer-container">
                    <div className="footer-grid">
                        {/* Brand */}
                        <div className="footer-brand">
                            <div className="footer-logo">
                                <div className="footer-logo-icon">
                                    <span className="footer-logo-text">م</span>
                                </div>
                                <div>
                                    <h3 className="footer-logo-title">Manazil</h3>
                                    <p className="footer-logo-subtitle">منازل</p>
                                </div>
                            </div>
                            <p className="footer-description">
                                Your trusted partner for property rentals across the UAE
                            </p>
                        </div>


                        <div className="footer-links">
                            <h4 className="footer-title">Emirates</h4>
                            <ul className="footer-list">
                                <li><span>Dubai</span></li>
                                <li><span>Abu Dhabi</span></li>
                                <li><span>Sharjah</span></li>
                                <li><span>Ajman</span></li>
                                <li><span>Ras Al Khaimah</span></li>
                                <li><span>Fujairah</span></li>
                                <li><span>Umm Al Quwain</span></li>

                            </ul>
                        </div>


                        <div className="footer-links">
                            <h4 className="footer-title">Get Started</h4>
                            <ul className="footer-list">
                                <li><button className="footer-link-btn" onClick={() => navigate('/tenant/browse')}>Browse homes</button></li>
                                <li><button className="footer-link-btn" onClick={() => navigate('/tenant/login')}>Tenant sign in</button></li>
                                <li><button className="footer-link-btn" onClick={() => navigate('/landlord/register')}>List your property</button></li>
                                <li><button className="footer-link-btn" onClick={() => navigate('/landlord/login')}>Landlord sign in</button></li>
                            </ul>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>&copy; {new Date().getFullYear()} Manazil. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}