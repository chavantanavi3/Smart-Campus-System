import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaUniversity, 
  FaUserShield, 
  FaBuilding,
  FaUsers,
  FaChartLine,
  FaCalendarAlt,
  FaBell,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaPlusCircle
} from 'react-icons/fa'
import { superAdminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, formatNumber } from '../../utils/helpers'
import {
  BarChart, Bar,
  PieChart, Pie, Cell,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentActivities, setRecentActivities] = useState([])
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, collegesRes, activitiesRes] = await Promise.all([
        superAdminAPI.getDashboardStats(),
        superAdminAPI.getColleges(),
        superAdminAPI.getRecentActivities()
      ])
      setStats(statsRes.data.stats)
      setColleges(collegesRes.data.colleges)
      setRecentActivities(activitiesRes.data.activities)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899']

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 mb-8 text-white"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                {getGreeting()}, Super Admin!
              </h1>
              <p className="text-lg text-purple-100">
                Welcome to the master control panel. You have access to all colleges and system-wide analytics.
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <Link
                to="/super-admin/college-admins"
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
              >
                <FaUserShield />
                <span>Manage Admins</span>
              </Link>
              <Link
                to="/super-admin/colleges"
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
              >
                <FaBuilding />
                <span>View Colleges</span>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <FaUniversity className="text-2xl text-blue-600" />
              </div>
              <span className="text-blue-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalColleges || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Colleges</p>
            <p className="text-xs text-green-600 mt-2 flex items-center">
              <FaArrowUp className="mr-1" /> +2 this month
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <FaUserShield className="text-2xl text-green-600" />
              </div>
              <span className="text-green-600 text-sm font-semibold">Active</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalAdmins || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">College Admins</p>
            <p className="text-xs text-blue-600 mt-2 flex items-center">
              <FaCheckCircle className="mr-1" /> All active
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <FaUsers className="text-2xl text-yellow-600" />
              </div>
              <span className="text-yellow-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalUsers || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Users Across Colleges</p>
            <div className="flex justify-between text-xs mt-2">
              <span className="text-blue-600">👨‍🎓 {stats?.totalStudents || 0} Students</span>
              <span className="text-green-600">👨‍🏫 {stats?.totalTeachers || 0} Teachers</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <FaChartLine className="text-2xl text-purple-600" />
              </div>
              <span className="text-purple-600 text-sm font-semibold">Today</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {stats?.activeToday || 0}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Active Users</p>
            <p className="text-xs text-purple-600 mt-2">Last 24 hours</p>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* College Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              College Distribution
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={colleges.slice(0, 6)}
                    dataKey="userCount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => entry.name}
                  >
                    {colleges.slice(0, 6).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* User Growth */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              User Growth (Last 6 Months)
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.monthlyGrowth || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="students" stroke="#3b82f6" name="Students" />
                  <Line type="monotone" dataKey="teachers" stroke="#10b981" name="Teachers" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Colleges Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FaBuilding className="text-2xl text-primary-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Colleges Overview
              </h2>
            </div>
            <Link
              to="/super-admin/colleges"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
            >
              <span>View All</span>
              <FaEye size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {colleges.slice(0, 6).map((college, index) => (
              <motion.div
                key={college.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {college.name}
                  </h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    college.status === 'active' 
                      ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                  }`}>
                    {college.status || 'Active'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Students</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatNumber(college.students || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Teachers</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatNumber(college.teachers || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Admins</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {college.adminCount || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Classes</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatNumber(college.classes || 0)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                  <Link
                    to={`/super-admin/colleges/${college.name}`}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center justify-between"
                  >
                    <span>View Details</span>
                    <span>→</span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {colleges.length > 6 && (
            <div className="mt-4 text-center">
              <Link
                to="/super-admin/colleges"
                className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700"
              >
                <span>View all {colleges.length} colleges</span>
                <FaArrowRight size={12} />
              </Link>
            </div>
          )}
        </motion.div>

        {/* Recent Activities & Quick Actions */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <FaClock className="text-2xl text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Activities
                </h2>
              </div>
              <Link
                to="/super-admin/activities"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>

            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className={`p-2 rounded-full ${
                    activity.type === 'admin_created' ? 'bg-green-100 text-green-600' :
                    activity.type === 'user_login' ? 'bg-blue-100 text-blue-600' :
                    activity.type === 'sos_alert' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {activity.type === 'admin_created' && <FaUserShield />}
                    {activity.type === 'user_login' && <FaUsers />}
                    {activity.type === 'sos_alert' && <FaExclamationTriangle />}
                    {activity.type === 'college_added' && <FaBuilding />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.college}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(activity.timestamp, 'DD MMM, hh:mm A')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {recentActivities.length === 0 && (
                <div className="text-center py-8">
                  <FaClock className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No recent activities
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Quick Actions
            </h2>

            <div className="space-y-3">
              <Link
                to="/super-admin/college-admins"
                className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
              >
                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg mr-3 group-hover:scale-110 transition-transform">
                  <FaUserShield className="text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Create College Admin
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Add new administrator for a college
                  </p>
                </div>
                <FaPlusCircle className="text-gray-400 group-hover:text-primary-600 transition-colors" />
              </Link>

              <Link
                to="/super-admin/colleges"
                className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
              >
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg mr-3 group-hover:scale-110 transition-transform">
                  <FaBuilding className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    View All Colleges
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Monitor all colleges in the system
                  </p>
                </div>
                <FaEye className="text-gray-400 group-hover:text-primary-600 transition-colors" />
              </Link>

              <Link
                to="/super-admin/reports"
                className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
              >
                <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg mr-3 group-hover:scale-110 transition-transform">
                  <FaChartLine className="text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Generate Reports
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Generate comprehensive system reports
                  </p>
                </div>
                <FaFileExport className="text-gray-400 group-hover:text-primary-600 transition-colors" />
              </Link>
         <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group">
            <h4 className='font-medium text-yellow-800 dark:text-yellow-200 mb-2 flex items-center'>
                <FaExclamationTriangle className='text-yellow-600 mr-2' />
                System Status 
                </h4>
                <div className="space-y-2 text-sm">
         <div className="flex justify-between">
            <span className="text-yellow-700 dark:text-yellow-300">Server Status</span>
<span className="text-green-600 flex items-center">
<FaCheckCircle className="mr-1" size={12} />
Healthy
</span>
</div>
<div className="flex justify-between">
<span className="text-yellow-700 dark:text-yellow-300">Database</span>
<span className="text-green-600 flex items-center">
<FaCheckCircle className="mr-1" size={12} />
Connected
</span>
</div>
<div className="flex justify-between"></div>
<span className="text-yellow-700 dark:text-yellow-300">Active Users</span>
<span className="text-blue-600">{status?.activeToday || 0}</span>
</div>
</div>
</div>
</motion.div>
</div>

{/*System Alerts*/}
{stats?.activeSOS > 0 && (
<motion.div
initial={{ opacity: 0, y: 20}}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.5, delay: 0.8}}
className="mt-8 bg-red-50 dark:bg-red-900/20 border border-red-200
dark:border-red-800 rounded-x1 p-6">
<div className="flex items-center justify-between">
    <div className="flex items-center space-x-3">
<div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center">
<FaExclamationTriangle className="text-red-600 text-xl" />
</div>
<div>
<h3 className="font-semibold text-red-800 dark:text-red-200">
Active SOS Alerts
    </h3>
<p className="text-sm text-red-600 dark:text-red-300">
{stats?.activeSOS} active alert{stats?.activeSOS > 1 ? 's' : ''} require attention
</p>
</div>
</div>

<Link

to="/super-admin/sos-alerts"

className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors">
View Alerts
</Link>
</div>
</motion.div>
)}
</div>
</div>
  )}
  export default SuperAdminDashboard