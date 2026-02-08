import React, { useState, useEffect } from 'react';
import landingimage from "../assets/images/landingpage.png";
import { useNavigate } from "react-router-dom";



import {
    Home, Building, Search, FileText, MessageSquare, Star,
    Shield, Clock, Users, CheckCircle, ArrowRight, Menu, X,
    Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin
} from 'lucide-react';
import '../css/LandingPage.css';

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


    const stats = [
        { number: '15,000+', label: 'Properties Listed' },

    ];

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


                    <div className="desktop-nav">
                        <a href="#features">Features</a>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#about">About Us</a>
                        <a href="#contact">Contact</a>
                    </div>


                    <div className="desktop-cta">

                        <button className="btn-primary">Sign In</button>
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
                            Connect with verified landlords and discover your ideal rental property across all seven Emirates. Simple, secure, and stress-free.
                        </p>


                        <div className="hero-cta">
                            <button className="btn-hero btn-primary"
                                    onClick={() => navigate("/tenant/browse")}>

                                <Home size={24} />
                                I'm Looking for a Home
                                <ArrowRight className="btn-icon" size={20} />
                            </button>

                            <button className="btn-hero btn-secondary"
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
                                <span>Verified Properties</span>
                            </div>
                            <div className="trust-item">
                                <CheckCircle className="trust-icon" size={20} />
                                <span>Trusted Landlords</span>
                            </div>
                            <div className="trust-item">
                                <CheckCircle className="trust-icon" size={20} />
                                <span>Secure Platform</span>
                            </div>
                        </div>
                    </div>


                    <div className="hero-image">
                        <div className="hero-image-container">
                            <img
                                src={landingimage}
                                alt="Modern UAE Apartment"
                            />
                            <div className="hero-image-overlay" />
                            <div className="hero-image-content">
                                <div className="hero-image-content-container">
                                    <p className="hero-image-subtitle">Featured Property</p>
                                    <h3 className="hero-image-title">Luxury Marina Apartment</h3>
                                    <p className="hero-image-price">AED 12,500/month</p>
                                </div>
                            </div>
                        </div>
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
                        Join thousands of happy tenants who found their dream homes through Manazil
                    </p>
                    <div className="cta-buttons">
                        <button className="btn-cta btn-primary">Start Searching Now</button>
                        <button className="btn-cta btn-secondary">List Your Property</button>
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
                            <h4 className="footer-title">Quick Links</h4>
                            <ul className="footer-list">
                                <li><a href="#">Search Properties</a></li>
                                <li><a href="#">For Landlords</a></li>
                                <li><a href="#">About Us</a></li>
                                <li><a href="#">Contact</a></li>
                            </ul>
                        </div>


                        <div className="footer-links">
                            <h4 className="footer-title">Emirates</h4>
                            <ul className="footer-list">
                                <li><a href="#">Dubai</a></li>
                                <li><a href="#">Abu Dhabi</a></li>
                                <li><a href="#">Sharjah</a></li>
                                <li><a href="#">All Emirates</a></li>
                            </ul>
                        </div>


                        <div className="footer-contact">
                            <h4 className="footer-title">Contact Us</h4>
                            <ul className="footer-list">
                                <li className="footer-contact-item">
                                    <Phone size={16} />
                                    <span>+971 50 123 4567</span>
                                </li>
                                <li className="footer-contact-item">
                                    <Mail size={16} />
                                    <span>info@manazil.ae</span>
                                </li>
                                <li className="footer-contact-item">
                                    <MapPin size={16} />
                                    <span>Dubai, UAE</span>
                                </li>
                            </ul>
                            <div className="footer-social">
                                <a href="#" className="footer-social-link">
                                    <Facebook size={16} />
                                </a>
                                <a href="#" className="footer-social-link">
                                    <Twitter size={16} />
                                </a>
                                <a href="#" className="footer-social-link">
                                    <Instagram size={16} />
                                </a>
                                <a href="#" className="footer-social-link">
                                    <Linkedin size={16} />
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>&copy; 2025 Manazil. All rights reserved. | Privacy Policy | Terms of Service</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}