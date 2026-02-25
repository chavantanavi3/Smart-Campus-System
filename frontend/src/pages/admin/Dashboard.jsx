import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaUsers,
  FaChalkboardTeacher,
  FaBook,
  FaBell,
  FaExclamationTriangle,
  FaCreditCard,
  FaCalendarAlt,
  FaChartLine,
  FaUserGraduate,
  FaUserTie,
  FaClipboardList,
  FaUtensils,
  FaUserFriends,
} from "react-icons/fa";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatNumber, formatCurrency } from "../../utils/helpers";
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
  ResponsiveContainer,
} from "recharts";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data } = await adminAPI.getDashboardStats();
      setStats(data.stats);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const statCards = [
    {
      title: "Total Students",
      value: stats?.totalStudents || 0,
      icon: FaUserGraduate,
      color: "blue",
      link: "/admin/students",
    },
    {
      title: "Total Teachers",
      value: stats?.totalTeachers || 0,
      icon: FaUserTie,
      color: "green",
      link: "/admin/teachers",
    },
    {
      title: "Total Parents",
      value: stats?.totalParents || 0,
      icon: FaUserFriends,
      color: "pink",
      link: "/admin/parents",
    },
    {
      title: "Total Classes",
      value: stats?.totalClasses || 0,
      icon: FaBook,
      color: "purple",
      link: "/admin/classes",
    },
    {
      title: "Active SOS",
      value: stats?.activeSOS || 0,
      icon: FaExclamationTriangle,
      color: "red",
      link: "/admin/sos-alerts",
    },
    {
      title: "Pending Payments",
      value: formatCurrency(stats?.pendingPayments || 0),
      icon: FaCreditCard,
      color: "yellow",
      link: "/admin/payments",
    },
    {
      title: "Attendance Today",
      value: `${stats?.attendancePercentage || 0}%`,
      icon: FaChartLine,
      color: "indigo",
      link: "/admin/attendance",
    },
  ];

  const recentActivities = stats?.recentActivities || {
    notices: [],
    events: [],
    sos: [],
    feedbacks: [],
  };

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Welcome back! Here's what's happening with your campus today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link to={stat.link} className="block">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all hover:scale-105">
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900 rounded-lg`}
                    >
                      <stat.icon
                        className={`text-2xl text-${stat.color}-600`}
                      />
                    </div>
                    <span
                      className={`text-${stat.color}-600 text-sm font-semibold`}
                    >
                      +12%
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {stat.value}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {stat.title}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Attendance Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Weekly Attendance
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="present" stroke="#3b82f6" />
                  <Line type="monotone" dataKey="absent" stroke="#ef4444" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Payment Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Monthly Revenue
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Recent Activities */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Notices */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FaBell className="text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Notices
                </h3>
              </div>
              <Link
                to="/admin/notices"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {recentActivities.notices.map((notice, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <p className="font-medium text-gray-900 dark:text-white">
                    {notice.title}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {notice.content.substring(0, 100)}...
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {new Date(notice.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent SOS Alerts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FaExclamationTriangle className="text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Active SOS Alerts
                </h3>
              </div>
              <Link
                to="/admin/sos-alerts"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {recentActivities.sos.map((alert, index) => (
                <div
                  key={index}
                  className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-red-800 dark:text-red-200">
                        {alert.user?.name}
                      </p>
                      <p className="text-sm text-red-600 dark:text-red-300 mt-1">
                        {alert.alertType} •{" "}
                        {alert.location?.address || "Location unknown"}
                      </p>
                    </div>
                    <span className="badge badge-danger">Active</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// Sample data for charts
const weeklyData = [
  { day: "Mon", present: 85, absent: 15 },
  { day: "Tue", present: 88, absent: 12 },
  { day: "Wed", present: 92, absent: 8 },
  { day: "Thu", present: 87, absent: 13 },
  { day: "Fri", present: 90, absent: 10 },
  { day: "Sat", present: 75, absent: 25 },
];

const monthlyRevenue = [
  { month: "Jan", amount: 450000 },
  { month: "Feb", amount: 520000 },
  { month: "Mar", amount: 480000 },
  { month: "Apr", amount: 610000 },
  { month: "May", amount: 550000 },
  { month: "Jun", amount: 580000 },
];

export default AdminDashboard;
