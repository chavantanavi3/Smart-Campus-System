import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
    FaUserTie, 
    FaCalendarCheck, 
    FaBook, 
    FaMoneyBillWave,
    FaUserGraduate,
    FaShieldAlt,
    FaArrowRight,
    FaChevronLeft,
    FaChevronRight,
    FaCheckCircle,
    FaStar,
    FaCrown,
    FaRocket,
    FaGem,
    FaClock,
    FaUsers,
    FaMobile,
    FaCloud,
    FaHeadset,
    FaUniversity
} from 'react-icons/fa';
import toast from 'react-hot-toast';

// College images for slider
const collegeImages = [
    'https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
    'https://th.bing.com/th/id/R.7879a90ee339b5015e87864cb224b160?rik=BXeRgtFMBEn3Wg&riu=http%3a%2f%2fi2.wp.com%2fwww.campustimespune.com%2fwp-content%2fuploads%2f2015%2f06%2fcoep-pune-campus-pics.jpg%3fresize%3d588%252C391&ehk=fUYi1eSOi0MUZzSFdEkk7QYnXOaHzZt4INSMfV2K0Ks%3d&risl=&pid=ImgRaw&r=0',
    'https://jspmuni.ac.in/images/page_content/IMG290331.jpg'
];

// Features data
const features = [
    { icon: FaUserTie, title: 'Admin Management', description: 'Complete control over college, branch and department admins', color: 'from-blue-500 to-blue-600' },
    { icon: FaCalendarCheck, title: 'Attendance Tracking', description: 'Real-time attendance with biometric and mobile support', color: 'from-green-500 to-green-600' },
    { icon: FaBook, title: 'Assignments & Marks', description: 'Digital assignments, automatic grading and result publishing', color: 'from-purple-500 to-purple-600' },
    { icon: FaMoneyBillWave, title: 'Fee Management', description: 'Online fee collection, receipts and due reminders', color: 'from-yellow-500 to-yellow-600' },
    { icon: FaUserGraduate, title: 'Parent Access', description: 'Parents can track their child\'s progress and attendance', color: 'from-indigo-500 to-indigo-600' },
    { icon: FaShieldAlt, title: 'SOS & Security', description: 'Emergency alerts and campus security integration', color: 'from-red-500 to-red-600' }
];

// Benefits data
const benefits = [
    { icon: FaRocket, title: 'Lightning Fast', description: 'Optimized for speed and performance' },
    { icon: FaCloud, title: 'Cloud Based', description: 'Access from anywhere, anytime' },
    { icon: FaMobile, title: 'Mobile Ready', description: 'Works on all devices seamlessly' },
    { icon: FaHeadset, title: '24/7 Support', description: 'Dedicated support team' }
];

// Stats data
const stats = [
    { value: '500+', label: 'Institutions', icon: FaUniversity },
    { value: '50K+', label: 'Students', icon: FaUsers },
    { value: '98%', label: 'Satisfaction', icon: FaStar },
    { value: '24/7', label: 'Support', icon: FaClock }
];

// Subscription plans
const subscriptionPlans = [
    {
        id: 'basic',
        name: 'Basic',
        price: '₹9,999',
        period: '/year',
        icon: FaStar,
        color: 'gray',
        features: [
            'Up to 500 students',
            'Basic attendance tracking',
            'Fee management',
            'Email support',
            '1 Branch'
        ],
        popular: false
    },
    {
        id: 'standard',
        name: 'Standard',
        price: '₹24,999',
        period: '/year',
        icon: FaRocket,
        color: 'blue',
        features: [
            'Up to 2000 students',
            'Advanced attendance with biometric',
            'Complete fee management',
            'Assignment & marks management',
            'Parent portal access',
            'Priority email & phone support',
            'Up to 5 Branches'
        ],
        popular: true
    },
    {
        id: 'premium',
        name: 'Premium',
        price: '₹49,999',
        period: '/year',
        icon: FaCrown,
        color: 'purple',
        features: [
            'Up to 5000 students',
            'All Standard features',
            'Library management',
            'Hostel management',
            'Transport management',
            'Exam & results module',
            'SMS & email notifications',
            'Dedicated account manager',
            'Unlimited Branches'
        ],
        popular: false
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 'Custom',
        period: '',
        icon: FaGem,
        color: 'gold',
        features: [
            'Unlimited students',
            'All Premium features',
            'Custom integrations',
            'API access',
            'On-premise deployment option',
            '24/7 phone support',
            'SLA guarantee',
            'Training & onboarding',
            'Custom development'
        ],
        popular: false
    }
];

const Homepage = () => {
    const { theme } = useTheme();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [selectedPlan, setSelectedPlan] = useState('standard');
    const [showJoinForm, setShowJoinForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        collegeName: '',
        subscriptionType: 'standard'
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % collegeImages.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % collegeImages.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + collegeImages.length) % collegeImages.length);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await fetch('http://localhost:5000/api/public/demo-request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    collegeName: formData.collegeName,
                    collegeSize: formData.subscriptionType,
                    interestedModules: ['all']
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Request submitted! Super Admin will review.');
                setFormData({
                    name: '',
                    email: '',
                    collegeName: '',
                    subscriptionType: 'standard'
                });
                setShowJoinForm(false);
            } else {
                toast.error(data.message || 'Failed to submit request');
            }
        } catch (error) {
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen">
            <main>
                {/* Hero Section */}
                <section className="relative h-[500px] md:h-[600px] overflow-hidden pt-16">
                    <div className="absolute inset-0">
                        {collegeImages.map((img, index) => (
                            <div
                                key={index}
                                className={`absolute inset-0 transition-opacity duration-1000 ${
                                    index === currentSlide ? 'opacity-100' : 'opacity-0'
                                }`}
                            >
                                <img 
                                    src={img} 
                                    alt={`College ${index + 1}`}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"></div>
                    </div>

                    <button
                        onClick={prevSlide}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/30 hover:scale-110 transition-all z-10 border border-white/20"
                    >
                        <FaChevronLeft size={20} />
                    </button>
                    <button
                        onClick={nextSlide}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/30 hover:scale-110 transition-all z-10 border border-white/20"
                    >
                        <FaChevronRight size={20} />
                    </button>

                    <div className="absolute inset-0 flex items-center z-10">
                        <div className="container mx-auto px-4">
                            <div className="max-w-2xl">
                                <motion.div
                                    initial={{ opacity: 0, x: -50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <div className="inline-block px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold mb-6">
                                        🚀 India's Most Trusted Campus Solution
                                    </div>
                                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                                        Smart Campus <br />
                                        <span className="text-blue-400">Management System</span>
                                    </h1>
                                    <p className="text-xl text-gray-200 mb-8 max-w-lg">
                                        Manage. Connect. Simplify. Everything you need to run your campus efficiently.
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <button
                                            onClick={() => setShowJoinForm(true)}
                                            className="px-8 py-3 bg-blue-600 text-white rounded-lg text-lg font-semibold hover:bg-blue-700 hover:shadow-xl hover:scale-105 transform transition-all duration-200 flex items-center gap-2"
                                        >
                                            Join Now
                                            <FaArrowRight />
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-10">
                        {collegeImages.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    index === currentSlide 
                                        ? 'w-10 bg-blue-500' 
                                        : 'w-2 bg-white/50 hover:bg-white/75'
                                }`}
                            />
                        ))}
                    </div>

                    <div className="absolute bottom-8 right-8 hidden lg:block">
                        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                            <div className="grid grid-cols-2 gap-4">
                                {stats.slice(0, 2).map((stat, index) => (
                                    <div key={index} className="text-center">
                                        <stat.icon className="text-blue-400 text-2xl mx-auto mb-1" />
                                        <div className="text-white font-bold text-xl">{stat.value}</div>
                                        <div className="text-gray-300 text-xs">{stat.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Bar */}
                <section className={`py-8 ${
                    theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                } border-b border-gray-200 dark:border-gray-700`}>
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {stats.map((stat, index) => (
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
                                    <div className={`text-2xl font-bold ${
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

                {/* Features Section */}
                <section className={`py-20 ${
                    theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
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
                                Everything You Need to 
                                <span className="text-blue-600"> Manage Smartly</span>
                            </h2>
                            <p className={`text-lg max-w-2xl mx-auto ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                                Powerful features that make campus management effortless
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {features.map((feature, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    whileHover={{ y: -8 }}
                                    className={`group relative overflow-hidden rounded-2xl ${
                                        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                                    } shadow-lg hover:shadow-2xl transition-all duration-300`}
                                >
                                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                                    <div className="p-8">
                                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                            <feature.icon className="text-3xl text-white" />
                                        </div>
                                        <h3 className={`text-xl font-semibold mb-3 ${
                                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                                        }`}>
                                            {feature.title}
                                        </h3>
                                        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                                            {feature.description}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

              {/* Subscription Plans */}
<section className={`py-20 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
  <div className="container mx-auto px-4">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="text-center mb-12"
    >
      <h2 className="text-3xl md:text-4xl font-bold mb-4">
        Simple & Transparent <span className="text-blue-600">Pricing</span>
      </h2>
      <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
        Simple, Transparent. Choose the plan that fits your institution's needs.
      </p>
    </motion.div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {subscriptionPlans.map((plan, index) => (
        <motion.div
          key={plan.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          whileHover={{ y: -10 }}
          onClick={() => setSelectedPlan(plan.id)}
          className={`relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 ${
            selectedPlan === plan.id
              ? 'ring-2 ring-blue-500 shadow-2xl scale-105 z-10'
              : 'hover:shadow-xl'
          } ${theme === 'dark' ? 'bg-gray-700' : 'bg-white'}`}
        >
          {plan.popular && (
            <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 text-sm font-semibold rounded-bl-lg">
              Most Popular
            </div>
          )}

          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <plan.icon
                className={`text-3xl ${
                  plan.color === 'blue'
                    ? 'text-blue-500'
                    : plan.color === 'purple'
                    ? 'text-purple-500'
                    : plan.color === 'gold'
                    ? 'text-yellow-500'
                    : 'text-gray-500'
                }`}
              />
              <span
                className={`text-sm font-semibold px-3 py-1 rounded-full ${
                  plan.popular
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                }`}
              >
                {plan.name}
              </span>
            </div>

            <div className="mb-4">
              <span className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {plan.price}
              </span>
              <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                {plan.period}
              </span>
            </div>

            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <FaCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setFormData({ ...formData, subscriptionType: plan.id });
                setShowJoinForm(true);
              }}
              className={`w-full py-2 rounded-lg font-semibold transition-all duration-200 ${
                selectedPlan === plan.id
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : theme === 'dark'
                  ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Select Plan
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
</section>

{/* Benefits Section */}
<section className={`py-20 ${theme === 'dark' ? 'bg-gray-900' : 'bg-blue-50'}`}>
  <div className="container mx-auto px-4">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <h2 className={`text-3xl md:text-4xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Why Institutions <span className="text-blue-600">Choose Us</span>
        </h2>

        <div className="space-y-4">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                <benefit.icon className="text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <h3 className={`text-lg font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {benefit.title}
                </h3>
                <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className={`p-8 rounded-2xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-xl`}
      >
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="text-center p-4">
              <stat.icon className={`text-3xl mx-auto mb-2 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
              <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {stat.value}
              </div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </div>
</section>

{/* Join Form Modal */}
{showJoinForm && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`max-w-md w-full rounded-2xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-2xl p-6`}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Join SmartCampus
        </h3>
        <button
          onClick={() => setShowJoinForm(false)}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          X
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
            }`}
            placeholder="Dr. John Doe"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
            }`}
            placeholder="principal@college.edu"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            College Name *
          </label>
          <input
            type="text"
            name="collegeName"
            value={formData.collegeName}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
              theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
            }`}
            placeholder="Engineering College"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            Selected Plan
          </label>
          <div
            className={`px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-blue-50'} font-semibold capitalize border border-blue-200 dark:border-blue-800`}
          >
            <div className="flex items-center justify-between">
              <span>{formData.subscriptionType} Plan</span>
              <span className="text-blue-600 dark:text-blue-400">
                {subscriptionPlans.find((p) => p.id === formData.subscriptionType)?.price}
              </span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </motion.div>
  </div>
)}
            </main>
        </div>
    );
};
export default Homepage;