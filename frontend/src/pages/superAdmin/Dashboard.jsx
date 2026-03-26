import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FaUniversity,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaChartLine,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { superAdminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();

  // Debug: Log current language
  console.log('Current language in Dashboard:', language);

  // Force re-render when language changes
  useEffect(() => {
    console.log('Dashboard language changed to:', language);
  }, [language]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      console.log("Fetching SuperAdmin dashboard data...");
      const { data } = await superAdminAPI.getDashboardStats();
      console.log("Dashboard data received:", data);
      console.log("Stats:", data.data);
      setStats(data.data);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      console.error("Error response:", error.response);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const statCards = [
    {
      title: t('totalColleges'),
      value: stats?.totalColleges || 0,
      icon: FaUniversity,
      color: 'blue',
      trend: '+2',
      link: '/super-admin/colleges',
      bgGradient: 'from-blue-500 to-blue-600',
      iconBg: 'bg-blue-100 dark:bg-blue-900',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: t('activeColleges'),
      value: stats?.activeColleges || 0,
      icon: FaCheckCircle,
      color: 'green',
      trend: '+1',
      link: '/super-admin/colleges?status=active',
      bgGradient: 'from-green-500 to-green-600',
      iconBg: 'bg-green-100 dark:bg-green-900',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: t('pendingRequests'),
      value: stats?.pendingRequests || 0,
      icon: FaClock,
      color: 'yellow',
      trend: '+3',
      link: '/super-admin/approvals',
      bgGradient: 'from-yellow-500 to-orange-500',
      iconBg: 'bg-yellow-100 dark:bg-yellow-900',
      textColor: 'text-yellow-600 dark:text-yellow-400'
    },
    {
      title: t('totalUsers'),
      value: stats?.totalUsers || 0,
      icon: FaUsers,
      color: 'purple',
      trend: '+45',
      link: '/super-admin/users',
      bgGradient: 'from-purple-500 to-purple-600',
      iconBg: 'bg-purple-100 dark:bg-purple-900',
      textColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: t('newUsers'),
      value: stats?.newUsers || 0,
      icon: FaUsers,
      color: 'pink',
      trend: '+10',
      link: '/super-admin/users',
      bgGradient: 'from-pink-500 to-pink-600',
      iconBg: 'bg-pink-100 dark:bg-pink-900',
      textColor: 'text-pink-600 dark:text-pink-400'
    }
  ];

  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 px-4"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('dashboard')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          {t('welcomeBack')}
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="px-4 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={stat.link} className="block group">
                <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                  {/* Gradient Background Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgGradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                  
                  {/* Card Content */}
                  <div className="relative p-4">
                    {/* Icon Section */}
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-10 h-10 ${stat.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <stat.icon className={`text-lg ${stat.textColor}`} />
                      </div>
                      <div className={`px-2 py-1 bg-gradient-to-r ${stat.bgGradient} text-white text-xs font-semibold rounded-full flex items-center`}>
                        <FaArrowUp className="mr-1" />
                        {stat.trend}
                      </div>
                    </div>
                    
                    {/* Stats */}
                    <div className="space-y-1">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:scale-105 transition-transform duration-300">
                        {stat.value.toLocaleString()}
                      </h3>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        {stat.title}
                      </p>
                    </div>
                  </div>
                  
                  {/* Bottom Accent Line */}
                  <div className={`h-1 bg-gradient-to-r ${stat.bgGradient}`} />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="px-4 mb-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* User Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              User Distribution by Role
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.userStats || []}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={(entry) => `${entry._id}: ${entry.count}`}
                  >
                    {(stats?.userStats || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Subscription Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Subscription Plans
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.subscriptionStats || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recent Colleges */}
      <div className="px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recently Added Colleges
            </h3>
            <Link
              to="/super-admin/colleges"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    College Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {stats?.recentColleges?.map((college) => (
                  <tr key={college._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {college.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {college.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${
                        college.subscription?.status === 'active' 
                          ? 'badge-success' 
                          : 'badge-warning'
                      }`}>
                        {college.subscription?.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(college.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;