import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    FaEnvelope, 
    FaPhone, 
    FaMapMarkerAlt,
    FaClock,
    FaUser,
    FaComment,
    FaPaperPlane,
    FaCheckCircle,
    FaHeadset,
    FaWhatsapp,
    FaTelegram,
    FaLinkedin,
    FaTwitter
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Contact = () => {
    const { theme } = useTheme();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        // Simulate form submission
        setTimeout(() => {
            toast.success('Message sent successfully! We\'ll get back to you soon.');
            setFormData({
                name: '',
                email: '',
                subject: '',
                message: ''
            });
            setSubmitting(false);
        }, 1500);
    };

    const contactInfo = [
        {
            icon: FaEnvelope,
            title: 'Email Us',
            details: ['info@smartcampus.com', 'support@smartcampus.com'],
            action: 'mailto:info@smartcampus.com',
            color: 'from-blue-500 to-blue-600'
        },
        {
            icon: FaPhone,
            title: 'Call Us',
            details: ['+91 98765 43210', '+91 98765 43211'],
            action: 'tel:+919876543210',
            color: 'from-green-500 to-green-600'
        },
        {
            icon: FaMapMarkerAlt,
            title: 'Visit Us',
            details: ['123 Tech Park, Andheri East', 'Mumbai, Maharashtra 400069'],
            action: 'https://maps.google.com',
            color: 'from-purple-500 to-purple-600'
        },
        {
            icon: FaClock,
            title: 'Working Hours',
            details: ['Monday - Friday: 9:00 AM - 6:00 PM', 'Saturday: 10:00 AM - 4:00 PM'],
            action: '#',
            color: 'from-orange-500 to-orange-600'
        }
    ];

    const socialLinks = [
        { icon: FaWhatsapp, url: 'https://wa.me/919876543210', label: 'WhatsApp', color: 'green' },
        { icon: FaTelegram, url: 'https://t.me/smartcampus', label: 'Telegram', color: 'blue' },
        { icon: FaLinkedin, url: 'https://linkedin.com/company/smartcampus', label: 'LinkedIn', color: 'blue' },
        { icon: FaTwitter, url: 'https://twitter.com/smartcampus', label: 'Twitter', color: 'blue' }
    ];

    return (
        <main>
                {/* Hero Section */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-blue-600'
                } text-white`}>
                    <div className="container mx-auto px-4 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <h1 className="text-4xl md:text-5xl font-bold mb-4">
                                Get in <span className="text-yellow-300">Touch</span>
                            </h1>
                            <p className="text-xl max-w-2xl mx-auto opacity-90">
                                Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Contact Info Cards */}
                <section className={`py-16 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {contactInfo.map((info, index) => (
                                <motion.a
                                    key={index}
                                    href={info.action}
                                    target={info.action.startsWith('http') ? '_blank' : '_self'}
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    whileHover={{ y: -5 }}
                                    className={`group relative overflow-hidden rounded-2xl ${
                                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                                    } p-6 text-center hover:shadow-xl transition-all duration-300`}
                                >
                                    <div className={`absolute inset-0 bg-gradient-to-br ${info.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                                    <info.icon className={`text-4xl mx-auto mb-4 ${
                                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                                    } group-hover:scale-110 transition-transform duration-300`} />
                                    <h3 className={`text-lg font-semibold mb-2 ${
                                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                                    }`}>
                                        {info.title}
                                    </h3>
                                    {info.details.map((detail, idx) => (
                                        <p key={idx} className={`text-sm ${
                                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                        }`}>
                                            {detail}
                                        </p>
                                    ))}
                                </motion.a>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Form & Map */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            {/* Contact Form */}
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ once: true }}
                            >
                                <h2 className={`text-2xl md:text-3xl font-bold mb-6 ${
                                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                                }`}>
                                    Send Us a <span className="text-blue-600">Message</span>
                                </h2>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                            }`}>
                                                Your Name *
                                            </label>
                                            <div className="relative">
                                                <FaUser className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                                                }`} />
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    required
                                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                        theme === 'dark'
                                                            ? 'bg-gray-800 border-gray-700 text-white'
                                                            : 'bg-white border-gray-300 text-gray-900'
                                                    }`}
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                            }`}>
                                                Email Address *
                                            </label>
                                            <div className="relative">
                                                <FaEnvelope className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                                                }`} />
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                        theme === 'dark'
                                                            ? 'bg-gray-800 border-gray-700 text-white'
                                                            : 'bg-white border-gray-300 text-gray-900'
                                                    }`}
                                                    placeholder="john@example.com"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className={`block text-sm font-medium mb-2 ${
                                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                        }`}>
                                            Subject *
                                        </label>
                                        <div className="relative">
                                            <FaComment className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                                                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                                            }`} />
                                            <input
                                                type="text"
                                                name="subject"
                                                value={formData.subject}
                                                onChange={handleChange}
                                                required
                                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                    theme === 'dark'
                                                        ? 'bg-gray-800 border-gray-700 text-white'
                                                        : 'bg-white border-gray-300 text-gray-900'
                                                }`}
                                                placeholder="How can we help?"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className={`block text-sm font-medium mb-2 ${
                                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                        }`}>
                                            Message *
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows="5"
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                theme === 'dark'
                                                    ? 'bg-gray-800 border-gray-700 text-white'
                                                    : 'bg-white border-gray-300 text-gray-900'
                                            }`}
                                            placeholder="Tell us about your inquiry..."
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 hover:shadow-xl hover:scale-105 transform transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                <span>Sending...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Send Message</span>
                                                <FaPaperPlane />
                                            </>
                                        )}
                                    </button>
                                </form>
                            </motion.div>

                            {/* Map & Additional Info */}
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ once: true }}
                                className="space-y-6"
                            >
                                {/* Map */}
                                <div className={`rounded-2xl overflow-hidden shadow-xl h-[300px] ${
                                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                                }`}>
                                    <iframe
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241316.67292873306!2d72.716373!3d19.082197!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306645c5b3%3A0x5c1b8b8c8c8c8c8c!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0 }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        title="Office Location"
                                        className=""
                                    ></iframe>
                                </div>

                                {/* Quick Support */}
                                <div className={`p-6 rounded-2xl ${
                                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                                } shadow-xl`}>
                                    <div className="flex items-start gap-4 mb-4">
                                        <FaHeadset className="text-3xl text-blue-600" />
                                        <div>
                                            <h3 className={`text-lg font-semibold ${
                                                theme === 'dark' ? 'text-white' : 'text-gray-900'
                                            }`}>
                                                24/7 Quick Support
                                            </h3>
                                            <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                                                Get instant help through our support channels
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {socialLinks.map((social, index) => (
                                            <a
                                                key={index}
                                                href={social.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                                                    theme === 'dark'
                                                        ? 'bg-gray-700 hover:bg-gray-600'
                                                        : `bg-${social.color}-50 hover:bg-${social.color}-100`
                                                } transition-all duration-200 hover:scale-105`}
                                            >
                                                <social.icon className={`text-${
                                                    social.color === 'green' ? 'green' : 'blue'
                                                }-500`} />
                                                <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                                                    {social.label}
                                                </span>
                                            </a>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-2 mt-2">
                                        <FaCheckCircle className="text-gray-500" />
                                        <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                                            Average response time: &lt; 2 hours
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className={`py-20 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                    <div className="container mx-auto px-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                            className="text-center mb-12"
                        >
                            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                Frequently Asked <span className="text-blue-600">Questions</span>
                            </h2>
                            <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                Find quick answers to common questions
                            </p>
                        </motion.div>

                        <div className="max-w-3xl mx-auto space-y-4">
                            {[
                                {
                                    q: "How quickly do you respond to inquiries?",
                                    a: "We typically respond within 2 hours during business hours and within 12 hours on weekends."
                                },
                                {
                                    q: "Do you provide demo for institutions?",
                                    a: "Yes! We offer free personalized demos for institutions. You can request a demo through our contact form."
                                },
                                {
                                    q: "What are your support hours?",
                                    a: "Our support team is available 24/7 through email and chat. Phone support is available during business hours."
                                },
                                {
                                    q: "Do you have offices outside India?",
                                    a: "Yes, we have offices in Mumbai, Delhi, Bangalore, and recently expanded to Dubai and Singapore."
                                }
                            ].map((faq, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                                >
                                    <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                        {faq.q}
                                    </h3>
                                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                                        {faq.a}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
    );
};
export default Contact;