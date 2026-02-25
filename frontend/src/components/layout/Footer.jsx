import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { 
    FaFacebook, 
    FaTwitter, 
    FaLinkedin, 
    FaInstagram,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaUniversity
} from 'react-icons/fa';

const Footer = () => {
    const { theme } = useTheme();

    const quickLinks = [
        { name: 'Home', path: '/' },
        { name: 'Features', path: '#features' },
        { name: 'About', path: '#about' },
        { name: 'Contact', path: '#contact' },
        { name: 'Privacy Policy', path: '/privacy' },
        { name: 'Terms of Service', path: '/terms' }
    ];

    const socialLinks = [
        { icon: FaFacebook, url: 'https://facebook.com', label: 'Facebook' },
        { icon: FaTwitter, url: 'https://twitter.com', label: 'Twitter' },
        { icon: FaLinkedin, url: 'https://linkedin.com', label: 'LinkedIn' },
        { icon: FaInstagram, url: 'https://instagram.com', label: 'Instagram' }
    ];

    return (
        <footer className={`py-12 ${
            theme === 'dark' ? 'bg-gray-950' : 'bg-gray-900'
        } text-gray-300`}>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Company Info */}
                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <FaUniversity className="text-2xl text-blue-500" />
                            <span className="text-xl font-bold text-white">SmartCampus</span>
                        </div>
                        <p className="text-sm text-gray-400 mb-4">
                            Revolutionizing campus management with smart technology solutions for educational institutions worldwide.
                        </p>
                        <div className="flex space-x-4">
                            {socialLinks.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-gray-400 hover:text-white hover:scale-125 transform transition-all duration-200"
                                    aria-label={social.label}
                                >
                                    <social.icon size={20} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                        <ul className="space-y-2">
                            {quickLinks.map((link, index) => (
                                <li key={index}>
                                    <Link
                                        to={link.path}
                                        className="text-gray-400 hover:text-white hover:translate-x-2 transform transition-all duration-200 inline-block"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Contact Info</h4>
                        <ul className="space-y-3">
                            <li className="flex items-center space-x-3">
                                <FaEnvelope className="text-blue-500" />
                                <span className="text-gray-400">info@smartcampus.com</span>
                            </li>
                            <li className="flex items-center space-x-3">
                                <FaPhone className="text-blue-500" />
                                <span className="text-gray-400">+91 98765 43210</span>
                            </li>
                            <li className="flex items-center space-x-3">
                                <FaMapMarkerAlt className="text-blue-500" />
                                <span className="text-gray-400">Mumbai, Maharashtra, India</span>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-white font-semibold mb-4">Stay Updated</h4>
                        <p className="text-sm text-gray-400 mb-3">
                            Subscribe to our newsletter for updates and offers.
                        </p>
                        <div className="flex">
                            <input
                                type="email"
                                placeholder="Your email"
                                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                            />
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 hover:scale-105 transform transition-all duration-200">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>

                {/* Copyright */}
                <div className="border-t border-gray-800 mt-8 pt-8 text-center">
                    <p className="text-sm text-gray-400">
                        &copy; {new Date().getFullYear()} SmartCampus. All rights reserved. 
                        <span className="mx-2">|</span>
                        <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <span className="mx-2">|</span>
                        <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;