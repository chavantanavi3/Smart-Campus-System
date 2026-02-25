import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    FaUniversity, 
    FaUsers, 
    FaRocket, 
    FaHeart,
    FaEye,
    FaBullseye,
    FaHandshake,
    FaChartLine,
    FaAward,
    FaGlobe,
    FaCheckCircle
} from 'react-icons/fa';

const About = () => {
    const { theme } = useTheme();

    // Company stats
    const stats = [
        { value: '2018', label: 'Year Founded', icon: FaAward },
        { value: '500+', label: 'Institutions', icon: FaUniversity },
        { value: '50K+', label: 'Students', icon: FaUsers },
        { value: '10+', label: 'Countries', icon: FaGlobe }
    ];

    // Core values
    const values = [
        {
            icon: FaRocket,
            title: 'Innovation',
            description: 'Constantly evolving with latest technology to provide best solutions'
        },
        {
            icon: FaHeart,
            title: 'Customer First',
            description: 'Our customers success is our top priority'
        },
        {
            icon: FaHandshake,
            title: 'Integrity',
            description: 'Honest, transparent, and ethical in everything we do'
        },
        {
            icon: FaChartLine,
            title: 'Excellence',
            description: 'Striving for excellence in every product and service'
        }
    ];

    // Milestones
    const milestones = [
        {
            year: '2018',
            title: 'Company Founded',
            description: 'SmartCampus was founded with a vision to revolutionize campus management'
        },
        {
            year: '2019',
            title: 'First 50 Institutions',
            description: 'Reached 50 institutions in first year of operation'
        },
        {
            year: '2020',
            title: 'Mobile App Launch',
            description: 'Launched mobile apps for students, parents, and teachers'
        },
        {
            year: '2021',
            title: '100+ Institutions',
            description: 'Crossed 100 institutions milestone'
        },
        {
            year: '2022',
            title: 'International Expansion',
            description: 'Expanded to 5 countries globally'
        },
        {
            year: '2023',
            title: '500+ Institutions',
            description: 'Reached 500 institutions worldwide'
        }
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
                                About <span className="text-yellow-300">SmartCampus</span>
                            </h1>
                            <p className="text-xl max-w-2xl mx-auto opacity-90">
                                Empowering educational institutions with smart technology solutions since 2018
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Mission & Vision */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ once: true }}
                                className={`p-8 rounded-2xl ${
                                    theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'
                                }`}
                            >
                                <FaEye className="text-4xl text-blue-600 mb-4" />
                                <h2 className={`text-2xl font-bold mb-4 ${
                                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                                }`}>
                                    Our Vision
                                </h2>
                                <p className={`text-lg ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    To be the world's most trusted and innovative campus management platform, 
                                transforming educational institutions through smart technology and seamless integration.
                                </p>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ once: true }}
                                className={`p-8 rounded-2xl ${
                                    theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'
                                }`}
                            >
                                <FaBullseye className="text-4xl text-blue-600 mb-4" />
                                <h2 className={`text-2xl font-bold mb-4 ${
                                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                                }`}>
                                    Our Mission
                                </h2>
                                <p className={`text-lg ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    To simplify campus management for educational institutions by providing 
                                comprehensive, user-friendly, and affordable technology solutions that enhance 
                                efficiency and improve the learning experience.
                                </p>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className={`py-16 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-blue-600'
                } text-white`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {stats.map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    className="text-center"
                                >
                                    <stat.icon className="text-4xl mx-auto mb-3 text-yellow-300" />
                                    <div className="text-3xl font-bold mb-1">{stat.value}</div>
                                    <div className="text-sm opacity-90">{stat.label}</div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Our Story */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}>
                    <div className="container mx-auto px-4">
                        <div className="max-w-3xl mx-auto">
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
                                    Our <span className="text-blue-600">Story</span>
                                </h2>
                                <p className={`text-lg ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                                }`}>
                                    How SmartCampus began and grew to serve institutions worldwide
                                </p>
                            </motion.div>

                            <div className={`p-8 rounded-2xl ${
                                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                            }`}>
                                <p className={`text-lg mb-4 ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    SmartCampus was founded in 2018 by a team of educators and technologists who 
                                    experienced firsthand the challenges of managing educational institutions. 
                                    They envisioned a platform that could simplify administrative tasks, improve 
                                    communication, and enhance the overall educational experience.
                                </p>
                                <p className={`text-lg mb-4 ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Starting with just 5 institutions in India, SmartCampus quickly gained popularity 
                                    due to its intuitive design, comprehensive features, and excellent customer support. 
                                    Within two years, we expanded to serve over 100 institutions across the country.
                                </p>
                                <p className={`text-lg ${
                                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                                }`}>
                                    Today, SmartCampus powers over 500 institutions in 10+ countries, helping 
                                    educators, students, and parents stay connected and focused on what matters most: 
                                    education.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Core Values */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-blue-50'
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
                                Our <span className="text-blue-600">Core Values</span>
                            </h2>
                            <p className={`text-lg max-w-2xl mx-auto ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                                The principles that guide everything we do
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {values.map((value, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    whileHover={{ y: -5 }}
                                    className={`p-6 rounded-xl ${
                                        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                                    } text-center shadow-lg hover:shadow-xl transition-all duration-300`}
                                >
                                    <value.icon className={`text-4xl mx-auto mb-4 ${
                                        theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                                    }`} />
                                    <h3 className={`text-xl font-semibold mb-2 ${
                                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                                    }`}>
                                        {value.title}
                                    </h3>
                                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                                        {value.description}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Milestones */}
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
                                Our <span className="text-blue-600">Journey</span>
                            </h2>
                            <p className={`text-lg max-w-2xl mx-auto ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                                Key milestones in our growth
                            </p>
                        </motion.div>

                        <div className="relative">
                            {/* Timeline Line */}
                            <div className={`absolute left-4 md:left-1/2 transform md:-translate-x-1/2 h-full w-0.5 ${
                                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                            }`}></div>

                            <div className="space-y-12">
                                {milestones.map((milestone, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                        viewport={{ once: true }}
                                        className={`relative flex flex-col md:flex-row ${
                                            index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                                        }`}
                                    >
                                        {/* Timeline Dot */}
                                        <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-600 rounded-full z-10"></div>
                                        
                                        {/* Content */}
                                        <div className={`ml-12 md:ml-0 md:w-1/2 ${
                                            index % 2 === 0 ? 'md:pr-12' : 'md:pl-12'
                                        }`}>
                                            <div className={`p-6 rounded-xl ${
                                                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                                            }`}>
                                                <span className="text-blue-600 font-bold text-lg">{milestone.year}</span>
                                                <h3 className={`text-xl font-bold mt-2 mb-2 ${
                                                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                                                }`}>
                                                    {milestone.title}
                                                </h3>
                                                <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                                                    {milestone.description}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
            </section>
    </main>
    );
};

export default About;