import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    FaUserTie, 
    FaCalendarCheck, 
    FaBook, 
    FaMoneyBillWave,
    FaUserGraduate,
    FaShieldAlt,
    FaBell,
    FaChartLine,
    FaCloud,
    FaMobile,
    FaHeadset,
    FaCheckCircle,
    FaStar,
    FaRocket,
    FaCrown
} from 'react-icons/fa';

const Features = () => {
    const { theme } = useTheme();

    // Main features with detailed description
    const mainFeatures = [
        {
            icon: FaUserTie,
            title: 'Admin Management',
            description: 'Complete control over college, branch, and department admins with role-based permissions.',
            details: [
                'Create and manage college admins',
                'Branch-level admin assignments',
                'Department head management',
                'Activity logs and audit trails',
                'Permission customization'
            ],
            color: 'from-blue-500 to-blue-600'
        },
        {
            icon: FaCalendarCheck,
            title: 'Attendance Tracking',
            description: 'Real-time attendance with multiple marking options and automatic notifications.',
            details: [
                'Biometric integration support',
                'Mobile app check-in',
                'QR code attendance',
                'Automatic notifications for absentees',
                'Monthly attendance reports'
            ],
            color: 'from-green-500 to-green-600'
        },
        {
            icon: FaBook,
            title: 'Assignments & Marks',
            description: 'Digital assignments, automatic grading, and instant result publishing.',
            details: [
                'Online assignment submission',
                'Auto-grading for objective tests',
                'Gradebook management',
                'Progress tracking',
                'Report card generation'
            ],
            color: 'from-purple-500 to-purple-600'
        },
        {
            icon: FaMoneyBillWave,
            title: 'Fee Management',
            description: 'Complete fee collection, tracking, and reporting system with multiple payment options.',
            details: [
                'Online fee collection',
                'Installment planning',
                'Due date reminders',
                'Receipt generation',
                'Financial reports and analytics'
            ],
            color: 'from-yellow-500 to-yellow-600'
        },
        {
            icon: FaUserGraduate,
            title: 'Parent Access',
            description: 'Parents can track their child\'s progress, attendance, and communicate with teachers.',
            details: [
                'Real-time attendance view',
                'Marks and progress reports',
                'Teacher communication portal',
                'Fee payment tracking',
                'Event notifications'
            ],
            color: 'from-indigo-500 to-indigo-600'
        },
        {
            icon: FaShieldAlt,
            title: 'SOS & Security',
            description: 'Emergency alerts and campus security integration for student safety.',
            details: [
                'One-click SOS alerts',
                'Real-time location tracking',
                'Emergency contact notifications',
                'CCTV integration',
                'Security drill management'
            ],
            color: 'from-red-500 to-red-600'
        }
    ];

    // Additional features
    const additionalFeatures = [
        { icon: FaBell, title: 'Smart Notifications', description: 'Instant alerts for attendance, fees, and events' },
        { icon: FaChartLine, title: 'Advanced Analytics', description: 'Detailed insights and performance reports' },
        { icon: FaCloud, title: 'Cloud Based', description: 'Access from anywhere, anytime' },
        { icon: FaMobile, title: 'Mobile Ready', description: 'Works on all devices seamlessly' },
        { icon: FaHeadset, title: '24/7 Support', description: 'Dedicated support team' }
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
                                Powerful Features for 
                                <span className="text-yellow-300"> Smart Campus</span>
                            </h1>
                            <p className="text-xl max-w-2xl mx-auto opacity-90">
                                Everything you need to manage your campus efficiently in one integrated platform
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Main Features Grid */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {mainFeatures.map((feature, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    whileHover={{ y: -5 }}
                                    className={`group relative overflow-hidden rounded-2xl ${
                                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                                    } shadow-xl hover:shadow-2xl transition-all duration-300`}
                                >
                                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                                    <div className="p-8">
                                        <div className="flex items-start gap-6">
                                            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                                                <feature.icon className="text-4xl text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <h2 className={`text-2xl font-bold mb-3 ${
                                                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                                                }`}>
                                                    {feature.title}
                                                </h2>
                                                <p className={`mb-4 ${
                                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                                                }`}>
                                                    {feature.description}
                                                </p>
                                                <ul className="space-y-2">
                                                    {feature.details.map((detail, idx) => (
                                                        <li key={idx} className="flex items-start gap-2 text-sm">
                                                            <FaCheckCircle className="text-green-500 mt-1 flex-shrink-0" />
                                                            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                                                                {detail}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className={`py-16 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-blue-50'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {[
                                { value: '500+', label: 'Institutions', icon: FaStar },
                                { value: '50K+', label: 'Students', icon: FaUserGraduate },
                                { value: '98%', label: 'Satisfaction', icon: FaRocket },
                                { value: '24/7', label: 'Support', icon: FaHeadset }
                            ].map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    className="text-center"
                                >
                                    <stat.icon className={`text-3xl mx-auto mb-2 ${
                                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                                    }`} />
                                    <div className={`text-3xl font-bold ${
                                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                                    }`}>
                                        {stat.value}
                                    </div>
                                    <div className={`text-sm ${
                                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                    }`}>
                                        {stat.label}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Additional Features */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="container mx-auto px-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            viewport={{ once: true }}
                            className="text-center mb-12"
                        >
                            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${
                                theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                                And <span className="text-blue-600">Much More</span>
                            </h2>
                            <p className={`text-lg max-w-2xl mx-auto ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                                Additional features that make your campus management effortless
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {additionalFeatures.map((feature, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    whileHover={{ y: -5 }}
                                    className={`p-6 rounded-xl ${
                                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                                    } text-center hover:shadow-xl transition-all duration-300`}
                                >
                                    <feature.icon className={`text-3xl mx-auto mb-3 ${
                                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                                    }`} />
                                    <h3 className={`font-semibold mb-2 ${
                                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                                    }`}>
                                        {feature.title}
                                    </h3>
                                    <p className={`text-sm ${
                                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                    }`}>
                                        {feature.description}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
        </main>
    );
};

export default Features;