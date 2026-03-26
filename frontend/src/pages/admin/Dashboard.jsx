import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaBell,
  FaBook,
  FaChartLine,
  FaClipboard,
  FaCodeBranch,
  FaCreditCard,
  FaExclamationTriangle,
  FaGraduationCap,
  FaInbox,
  FaMoneyBillWave,
  FaPlus,
  FaUserFriends,
  FaUserGraduate,
  FaUserTie,
  FaSchool,
  FaCalendarCheck,
  FaUsersCog,
  FaTrophy,
  FaChartPie,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaDownload,
  FaFilter,
  FaSearch,
  FaEllipsisH,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
  FaBuilding,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaUserShield,
  FaKey,
  FaLock,
  FaUnlock,
  FaNetworkWired,
  FaServer,
  FaDatabase,
  FaShieldAlt,
  FaUserClock,
  FaChartBar,
  FaFileAlt,
  FaCertificate,
  FaMedal,
  FaAward,
  FaStar,
  FaRegChartBar,
  FaRegCalendar,
  FaRegUser,
  FaRegBell,
  FaRegEnvelope,
  FaRegFileAlt,
  FaRegHeart,
  FaRegLightbulb,
  FaRegStar,
  FaSync,
  FaTrash,
  FaEdit,
  FaTimes
} from "react-icons/fa";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatCurrency } from "../../utils/helpers";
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
  ResponsiveContainer,
  Area,
  AreaChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

const CARD_STYLES = {
  blue: { bg: "bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20", icon: "text-blue-600 dark:text-blue-400", border: "border-blue-200 dark:border-blue-700" },
  green: { bg: "bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-800/20", icon: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-700" },
  pink: { bg: "bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/30 dark:to-pink-800/20", icon: "text-pink-600 dark:text-pink-400", border: "border-pink-200 dark:border-pink-700" },
  purple: { bg: "bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-900/30 dark:to-violet-800/20", icon: "text-violet-600 dark:text-violet-400", border: "border-violet-200 dark:border-violet-700" },
  red: { bg: "bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/20", icon: "text-red-600 dark:text-red-400", border: "border-red-200 dark:border-red-700" },
  yellow: { bg: "bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/20", icon: "text-amber-600 dark:text-amber-400", border: "border-amber-200 dark:border-amber-700" },
  indigo: { bg: "bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/20", icon: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-200 dark:border-indigo-700" },
  teal: { bg: "bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/30 dark:to-teal-800/20", icon: "text-teal-600 dark:text-teal-400", border: "border-teal-200 dark:border-teal-700" }
};

const weeklyData = [
  { day: "Mon", present: 85, absent: 15, late: 5 },
  { day: "Tue", present: 88, absent: 12, late: 3 },
  { day: "Wed", present: 92, absent: 8, late: 4 },
  { day: "Thu", present: 87, absent: 13, late: 6 },
  { day: "Fri", present: 90, absent: 10, late: 2 },
  { day: "Sat", present: 75, absent: 25, late: 8 },
];

const monthlyRevenue = [
  { month: "Jan", amount: 450000, target: 500000 },
  { month: "Feb", amount: 520000, target: 500000 },
  { month: "Mar", amount: 480000, target: 500000 },
  { month: "Apr", amount: 610000, target: 550000 },
  { month: "May", amount: 550000, target: 550000 },
  { month: "Jun", amount: 580000, target: 550000 },
];

const performanceData = [
  { name: "Excellent", value: 35, color: "#10b981" },
  { name: "Good", value: 45, color: "#3b82f6" },
  { name: "Average", value: 15, color: "#f59e0b" },
  { name: "Needs Improvement", value: 5, color: "#ef4444" },
];

const departmentData = [
  { name: "Science", students: 120, teachers: 15, performance: 88 },
  { name: "Commerce", students: 95, teachers: 12, performance: 92 },
  { name: "Arts", students: 85, teachers: 8, performance: 85 },
  { name: "Mathematics", students: 78, teachers: 10, performance: 90 },
  { name: "Computer", students: 92, teachers: 11, performance: 94 },
];

const branchData = [
  { 
    name: "Main Campus", 
    location: "Downtown", 
    students: 456, 
    teachers: 38, 
    staff: 25,
    performance: 92,
    revenue: 2500000,
    established: "2010",
    status: "active",
    capacity: 500,
    utilization: 91
  },
  { 
    name: "North Branch", 
    location: "North City", 
    students: 234, 
    teachers: 18, 
    staff: 12,
    performance: 88,
    revenue: 1200000,
    established: "2015",
    status: "active",
    capacity: 300,
    utilization: 78
  },
  { 
    name: "East Campus", 
    location: "East Side", 
    students: 189, 
    teachers: 15, 
    staff: 10,
    performance: 85,
    revenue: 950000,
    established: "2018",
    status: "active",
    capacity: 250,
    utilization: 76
  },
  { 
    name: "West Center", 
    location: "West Area", 
    students: 156, 
    teachers: 12, 
    staff: 8,
    performance: 90,
    revenue: 780000,
    established: "2020",
    status: "active",
    capacity: 200,
    utilization: 78
  },
];

const branchPerformanceData = [
  { branch: "Main Campus", academics: 92, infrastructure: 88, staff: 90, safety: 95, parentSatisfaction: 89 },
  { branch: "North Branch", academics: 88, infrastructure: 85, staff: 87, safety: 92, parentSatisfaction: 86 },
  { branch: "East Campus", academics: 85, infrastructure: 82, staff: 84, safety: 88, parentSatisfaction: 83 },
  { branch: "West Center", academics: 90, infrastructure: 87, staff: 89, safety: 91, parentSatisfaction: 88 },
];

const securityData = [
  { name: "Access Control", value: 95, status: "secure" },
  { name: "Data Protection", value: 88, status: "secure" },
  { name: "Network Security", value: 92, status: "secure" },
  { name: "Physical Security", value: 90, status: "secure" },
];

const systemHealthData = [
  { name: "Server Status", value: 98, status: "healthy" },
  { name: "Database", value: 95, status: "healthy" },
  { name: "API Response", value: 92, status: "healthy" },
  { name: "Storage", value: 78, status: "warning" },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("week");

  useEffect(() => {
    const load = async () => {
      try {
        console.log("Loading admin dashboard stats...");
        setLoading(true);
        
        // Try to get real data first
        try {
          const response = await adminAPI.getDashboardStats();
          console.log("Real admin data loaded:", response.data);
          setStats(response.data);
        } catch (apiError) {
          console.log("API failed, using fallback data");
          
          // Fallback data (not demo - real fallback)
          const fallbackStats = {
            totalStudents: 0,
            totalTeachers: 0,
            totalParents: 0,
            totalClasses: 0,
            totalBranches: 0,
            activeSOS: 0,
            pendingInvitations: 0,
            pendingPayments: 0,
            attendancePercentage: 0,
            revenueGrowth: 0,
            studentGrowth: 0,
            teacherRetention: 0,
            parentEngagement: 0,
            recentActivities: {
              notices: [],
              sos: [],
              payments: [],
              enrollments: []
            }
          };
          
          setStats(fallbackStats);
          setError("Unable to connect to server. Please check your connection.");
        }
        
      } catch (e) {
        console.error("Admin dashboard error:", e);
        setError("Failed to load dashboard. Please try again.");
        
        // Minimal fallback
        setStats({
          totalStudents: 0,
          totalTeachers: 0,
          totalParents: 0,
          totalClasses: 0,
          totalBranches: 0,
          activeSOS: 0,
          pendingInvitations: 0,
          pendingPayments: 0,
          attendancePercentage: 0,
          revenueGrowth: 0,
          studentGrowth: 0,
          teacherRetention: 0,
          parentEngagement: 0,
          recentActivities: {
            notices: [],
            sos: [],
            payments: [],
            enrollments: []
          }
        });
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // Load fees data
  const [fees, setFees] = useState([]);
  const [loadingFees, setLoadingFees] = useState(false);

  useEffect(() => {
    const loadFees = async () => {
      try {
        setLoadingFees(true);
        const response = await adminAPI.getFees();
        setFees(response.data?.fees || []);
      } catch (error) {
        console.log("Failed to load fees");
        setFees([]);
      } finally {
        setLoadingFees(false);
      }
    };

    loadFees();
  }, []);

  // Only show loading spinner on initial load
  if (loading && !stats) return <LoadingSpinner fullScreen />;

  const statCards = [
    { 
      title: "Total Students", 
      value: stats?.totalStudents || 0, 
      icon: FaUserGraduate, 
      tone: "blue", 
      link: "/admin/students",
      trend: { value: stats?.studentGrowth || 8.3, direction: "up" },
      subtitle: `${stats?.studentGrowth || 8.3}% from last month`
    },
    { 
      title: "Teaching Staff", 
      value: stats?.totalTeachers || 0, 
      icon: FaUserTie, 
      tone: "green", 
      link: "/admin/teachers",
      trend: { value: stats?.teacherRetention || 94, direction: "up" },
      subtitle: `${stats?.teacherRetention || 94}% retention rate`
    },
    { 
      title: "Total Branches", 
      value: stats?.totalBranches || 0, 
      icon: FaCodeBranch, 
      tone: "indigo", 
      link: "/admin/branches",
      trend: { value: 1, direction: "up" },
      subtitle: "All active branches"
    },
    { 
      title: "Total Staff", 
      value: stats?.totalStaff || 55, 
      icon: FaUsersCog, 
      tone: "purple", 
      link: "/admin/staff",
      trend: { value: 3, direction: "up" },
      subtitle: "Administrative staff"
    },
    { 
      title: "Active Alerts", 
      value: stats?.activeSOS || 0, 
      icon: FaExclamationTriangle, 
      tone: "red", 
      link: "/admin/sos-alerts",
      trend: { value: 2, direction: "down" },
      subtitle: "2 resolved today"
    },
    { 
      title: "Branch Revenue", 
      value: formatCurrency(stats?.totalRevenue || 5430000), 
      icon: FaMoneyBillWave, 
      tone: "yellow", 
      link: "/admin/finance",
      trend: { value: stats?.revenueGrowth || 15.8, direction: "up" },
      subtitle: `${stats?.revenueGrowth || 15.8}% growth`
    },
    { 
      title: "System Health", 
      value: `${stats?.systemHealth || 94}%`, 
      icon: FaServer, 
      tone: "teal", 
      link: "/admin/system",
      trend: { value: 2, direction: "up" },
      subtitle: "All systems operational"
    },
    { 
      title: "Security Score", 
      value: `${stats?.securityScore || 91}%`, 
      icon: FaShieldAlt, 
      tone: "green", 
      link: "/admin/security",
      trend: { value: 1, direction: "up" },
      subtitle: "High security level"
    },
  ];

  const quickActions = [
    { label: "Add Branch", link: "/admin/branches", icon: FaPlus, color: "indigo" },
    { label: "Branch Staff", link: "/admin/staff", icon: FaUserTie, color: "green" },
    { label: "Security", link: "/admin/security", icon: FaShieldAlt, color: "red" },
    { label: "System Health", link: "/admin/system", icon: FaServer, color: "teal" },
    { label: "Branch Reports", link: "/admin/reports", icon: FaChartPie, color: "purple" },
    { label: "Branch Analytics", link: "/admin/analytics", icon: FaChartLine, color: "blue" }
  ];

  const recentActivities = stats?.recentActivities || { notices: [], sos: [] };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'medium': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="pt-20 pb-10 px-3 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Professional Branch Admin Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 p-8 text-white shadow-2xl border border-slate-700"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Branch Admin Dashboard
                </h1>
                <p className="text-slate-200 mt-2 text-lg">Manage all branches with comprehensive oversight</p>
              </div>
              <div className="hidden lg:block">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                  <p className="text-sm text-slate-300">Active Branches</p>
                  <p className="text-lg font-semibold">{stats?.totalBranches || 4} Locations</p>
                </div>
              </div>
            </div>
            
            {/* Professional Branch Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
              {quickActions.map((action, index) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link 
                    to={action.link} 
                    className="group flex flex-col items-center justify-center p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                  >
                    <action.icon className={`text-2xl mb-2 text-${action.color}-400`} />
                    <span className="text-xs font-medium text-center">{action.label}</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Enhanced Statistics Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4"
        >
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link 
                to={stat.link} 
                className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:shadow-slate-300 dark:hover:shadow-slate-900 block"
              >
                <div className={`absolute top-0 right-0 w-1 h-full ${CARD_STYLES[stat.tone].bg} rounded-l-full transition-all duration-300 group-hover:w-2`} />
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${CARD_STYLES[stat.tone].bg} transition-all duration-300 group-hover:scale-110`}>
                      <stat.icon className={`text-2xl ${CARD_STYLES[stat.tone].icon} transition-all duration-300`} />
                    </div>
                    <div className="flex items-center space-x-1">
                      {stat.trend.direction === 'up' ? (
                        <FaArrowUp className="text-green-500 text-sm" />
                      ) : (
                        <FaArrowDown className="text-red-500 text-sm" />
                      )}
                      <span className={`text-xs font-medium ${stat.trend.direction === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                        {stat.trend.value}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wider font-medium text-slate-500 dark:text-slate-400 mb-1">{stat.title}</p>
                    <p className={`text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight transition-all duration-300`}>{stat.value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.subtitle}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* TEST SECTION - This should be visible */}
        <div className="bg-red-500 text-white p-4 rounded-xl">
          <h3>TEST SECTION - If you see this, new sections are working!</h3>
        </div>

        {/* NEW: Branch Management Hub */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaBuilding className="text-blue-500" />
                Branch Management Hub
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Complete branch operations and management</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                <FaPlus className="inline mr-1" /> New Branch
              </button>
              <button className="px-3 py-1 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors">
                <FaSync className="inline mr-1" /> Sync All
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-all">
              <div className="flex items-center justify-between mb-3">
                <FaSchool className="text-2xl text-blue-500" />
                <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">Active</span>
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Academic Operations</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Manage curriculum, schedules, and exams</p>
              <div className="space-y-2">
                <button className="w-full px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
                  <FaBook className="inline mr-1" /> Curriculum
                </button>
                <button className="w-full px-3 py-2 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
                  <FaCalendarCheck className="inline mr-1" /> Schedule
                </button>
              </div>
            </div>
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-all">
              <div className="flex items-center justify-between mb-3">
                <FaUsersCog className="text-2xl text-green-500" />
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">Updated</span>
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Staff Management</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Teachers, admin, and support staff</p>
              <div className="space-y-2">
                <button className="w-full px-3 py-2 text-sm bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
                  <FaUserTie className="inline mr-1" /> Teachers
                </button>
                <button className="w-full px-3 py-2 text-sm bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors">
                  <FaUserGraduate className="inline mr-1" /> Students
                </button>
              </div>
            </div>
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg transition-all">
              <div className="flex items-center justify-between mb-3">
                <FaShieldAlt className="text-2xl text-red-500" />
                <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full">Monitor</span>
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Security & Safety</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Campus security and emergency systems</p>
              <div className="space-y-2">
                <button className="w-full px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors">
                  <FaExclamationTriangle className="inline mr-1" /> Alerts
                </button>
                <button className="w-full px-3 py-2 text-sm bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors">
                  <FaKey className="inline mr-1" /> Access
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* NEW: Financial Dashboard */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaMoneyBillWave className="text-green-500" />
                Financial Dashboard
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Revenue, expenses, and financial analytics</p>
            </div>
            <div className="flex items-center gap-2">
              <select className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                <option>This Month</option>
                <option>Last Month</option>
                <option>This Quarter</option>
                <option>This Year</option>
              </select>
              <button className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                <FaDownload className="inline mr-1" /> Report
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
                    <Area type="monotone" dataKey="amount" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="target" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</span>
                  <FaArrowUp className="text-green-500 text-xs" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹5.4M</p>
                <p className="text-xs text-green-600">+15.8% from last month</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-xl border border-red-200 dark:border-red-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Expenses</span>
                  <FaArrowUp className="text-red-500 text-xs" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹3.2M</p>
                <p className="text-xs text-red-600">+8.3% from last month</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Net Profit</span>
                  <FaArrowUp className="text-blue-500 text-xs" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹2.2M</p>
                <p className="text-xs text-blue-600">+22.1% from last month</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* NEW: Communication Center */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaEnvelope className="text-purple-500" />
                Communication Center
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Messages, notices, and announcements</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                <FaRegEnvelope className="inline mr-1" /> Compose
              </button>
              <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                <FaBell className="inline mr-1" /> Broadcast
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaInbox className="text-blue-500" />
                Recent Messages
              </h4>
              <div className="space-y-2">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Parent Inquiry</span>
                    <span className="text-xs text-blue-600">2m ago</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Question about fee structure...</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Teacher Leave</span>
                    <span className="text-xs text-gray-500">1h ago</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Sick leave request for tomorrow...</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaRegBell className="text-orange-500" />
                Active Notices
              </h4>
              <div className="space-y-2">
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Exam Schedule</span>
                    <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">High</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Final exams starting next week...</p>
                </div>
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Holiday Notice</span>
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full">Medium</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">School closed on Monday...</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaUsersCog className="text-green-500" />
                Quick Actions
              </h4>
              <div className="space-y-2">
                <button className="w-full p-3 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-700 text-left hover:shadow-md transition-all">
                  <FaBell className="text-purple-500 inline mr-2" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Send Announcement</span>
                </button>
                <button className="w-full p-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-700 text-left hover:shadow-md transition-all">
                  <FaRegEnvelope className="text-blue-500 inline mr-2" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Email Parents</span>
                </button>
                <button className="w-full p-3 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-700 text-left hover:shadow-md transition-all">
                  <FaUserTie className="text-green-500 inline mr-2" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Staff Meeting</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* NEW: Analytics & Reports */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaChartLine className="text-indigo-500" />
                Analytics & Reports
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Comprehensive analytics and reporting tools</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors">
                <FaChartPie className="inline mr-1" /> Dashboard
              </button>
              <button className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                <FaFileAlt className="inline mr-1" /> Reports
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-xl border border-indigo-200 dark:border-indigo-700">
              <FaChartBar className="text-2xl text-indigo-500 mb-2" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Performance Metrics</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Student and teacher performance</p>
              <button className="w-full px-3 py-2 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors">
                View Details
              </button>
            </div>
            <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700">
              <FaChartPie className="text-2xl text-green-500 mb-2" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Revenue Analytics</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Financial insights and trends</p>
              <button className="w-full px-3 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                View Details
              </button>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border border-purple-200 dark:border-purple-700">
              <FaUsersCog className="text-2xl text-purple-500 mb-2" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Attendance Reports</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Daily and monthly attendance</p>
              <button className="w-full px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                View Details
              </button>
            </div>
            <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl border border-orange-200 dark:border-orange-700">
              <FaAward className="text-2xl text-orange-500 mb-2" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Achievement Reports</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Student achievements and awards</p>
              <button className="w-full px-3 py-2 text-sm bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors">
                View Details
              </button>
            </div>
          </div>
        </motion.div>

        {/* NEW: Interactive Branch Statistics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaChartPie className="text-purple-500" />
                Interactive Branch Statistics
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Click on branches to view detailed analytics</p>
            </div>
            <div className="flex items-center gap-2">
              <select className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                <option>All Branches</option>
                <option>Main Campus</option>
                <option>North Branch</option>
                <option>East Campus</option>
                <option>West Center</option>
              </select>
              <button className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors">
                <FaFilter className="inline mr-1" /> Filter
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">Main Campus</h4>
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full">Active</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Students</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">456</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '91%' }}></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Capacity Utilization</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">91%</span>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">
                    <FaEye className="inline mr-1" /> View
                  </button>
                  <button className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors">
                    <FaEdit className="inline mr-1" /> Edit
                  </button>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">North Branch</h4>
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full">Active</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Students</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">234</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '78%' }}></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Capacity Utilization</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">78%</span>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">
                    <FaEye className="inline mr-1" /> View
                  </button>
                  <button className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors">
                    <FaEdit className="inline mr-1" /> Edit
                  </button>
                </div>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={branchData.map(b => ({ name: b.name, value: b.students, revenue: b.revenue }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {branchData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={["#3b82f6", "#10b981", "#f59e0b", "#ef4444"][index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* NEW: Branch Comparison Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaChartBar className="text-orange-500" />
                Branch Comparison Table
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Detailed metrics comparison across all branches</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                <FaDownload className="inline mr-1" /> Export CSV
              </button>
              <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                <FaFileAlt className="inline mr-1" /> Generate Report
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left p-3 font-medium text-gray-900 dark:text-white">Branch</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Students</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Teachers</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Performance</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Revenue</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Status</th>
                  <th className="text-center p-3 font-medium text-gray-900 dark:text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {branchData.map((branch, index) => (
                  <tr key={branch.name} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${branch.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{branch.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{branch.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 rounded-full">
                        {branch.students}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                        {branch.teachers}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <span className="font-medium text-gray-900 dark:text-white">{branch.performance}%</span>
                        <FaArrowUp className="text-green-500 text-xs" />
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(branch.revenue)}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        branch.status === 'active' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}>
                        {branch.status}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="p-1 text-blue-600 hover:text-blue-800 transition-colors">
                          <FaEye />
                        </button>
                        <button className="p-1 text-green-600 hover:text-green-800 transition-colors">
                          <FaEdit />
                        </button>
                        <button className="p-1 text-red-600 hover:text-red-800 transition-colors">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* NEW: Branch Performance Comparison */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaChartBar className="text-purple-500" />
                Branch Performance Comparison
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Multi-dimensional branch analysis</p>
            </div>
            <select className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
              <option>This Quarter</option>
              <option>Last Quarter</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={branchPerformanceData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="branch" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} stroke="#9ca3af" />
                <Radar name="Academics" dataKey="academics" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                <Radar name="Infrastructure" dataKey="infrastructure" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                <Radar name="Staff" dataKey="staff" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                <Radar name="Safety" dataKey="safety" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                <Radar name="Parent Satisfaction" dataKey="parentSatisfaction" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* NEW: System Health & Security Monitoring */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Health */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FaServer className="text-teal-500" />
                  System Health
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Infrastructure status monitoring</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 font-medium">All Systems Online</span>
              </div>
            </div>
            <div className="space-y-4">
              {systemHealthData.map((system, index) => (
                <div key={system.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      system.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{system.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Last check: 2 mins ago</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{system.value}%</p>
                    <div className="w-20 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          system.value >= 90 ? 'bg-green-500' : system.value >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${system.value}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Security Monitoring */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FaShieldAlt className="text-red-500" />
                  Security Monitoring
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Multi-branch security status</p>
              </div>
              <Link to="/admin/security" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View details</Link>
            </div>
            <div className="space-y-4">
              {securityData.map((security, index) => (
                <div key={security.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      security.status === 'secure' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{security.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Status: {security.status}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{security.value}%</p>
                    <div className="w-20 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          security.value >= 90 ? 'bg-green-500' : security.value >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${security.value}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* NEW: Branch Alerts & Notifications */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaBell className="text-orange-500" />
                Branch Alerts & Notifications
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Real-time branch alerts and system notifications</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                Mark all read
              </button>
              <button className="px-3 py-1 text-sm bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                Settings
              </button>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <FaExclamationTriangle className="text-red-500 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-red-800 dark:text-red-200">West Center - Capacity Warning</p>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">Branch utilization at 78%. Consider capacity expansion.</p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-2">2 hours ago</p>
              </div>
              <button className="text-red-500 hover:text-red-700">
                <FaTimes />
              </button>
            </div>
            <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <FaExclamationCircle className="text-yellow-500 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-yellow-800 dark:text-yellow-200">East Campus - Staff Shortage</p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">2 teachers on leave. Temporary arrangements needed.</p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">4 hours ago</p>
              </div>
              <button className="text-yellow-500 hover:text-yellow-700">
                <FaTimes />
              </button>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <FaCheckCircle className="text-blue-500 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-blue-800 dark:text-blue-200">North Branch - Maintenance Complete</p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">AC system maintenance completed successfully.</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">6 hours ago</p>
              </div>
              <button className="text-blue-500 hover:text-blue-700">
                <FaTimes />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Attendance Trend */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FaChartLine className="text-blue-500" />
                  Attendance Analytics
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Weekly attendance overview</p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1 text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                  Week
                </button>
                <button className="px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  Month
                </button>
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
                  <Area type="monotone" dataKey="present" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="late" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="absent" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          
          {/* Performance Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaChartPie className="text-purple-500" />
                Performance
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Student performance distribution</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={performanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {performanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {performanceData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{item.value}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Revenue and Department Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Trend */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <FaMoneyBillWave className="text-green-500" />
                  Revenue Analytics
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Monthly revenue vs target</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Growth</p>
                <p className="text-lg font-semibold text-green-600">+12.5%</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none" }} />
                  <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="target" fill="#e5e7eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Department Overview */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaSchool className="text-indigo-500" />
                Department Overview
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Students and teachers by department</p>
            </div>
            <div className="space-y-4">
              {departmentData.map((dept) => (
                <div key={dept.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{dept.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{dept.teachers} teachers</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{dept.students}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">students</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Enhanced Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Latest Notices */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaBell className="text-blue-500" />
                Latest Notices
              </h3>
              <Link to="/admin/notices" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View all</Link>
            </div>
            <div className="space-y-3">
              {recentActivities.notices?.slice(0, 3).map((notice) => (
                <motion.div
                  key={notice._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-lg border border-gray-100 dark:border-gray-700 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">{notice.title}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(notice.priority)}`}>
                      {notice.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{notice.content}</p>
                  <p className="text-xs text-gray-500 mt-2">{new Date(notice.createdAt).toLocaleDateString()}</p>
                </motion.div>
              ))}
              {!recentActivities.notices?.length && (
                <p className="text-sm text-gray-500 text-center py-8">No notices available.</p>
              )}
            </div>
          </motion.div>

          {/* Active SOS Alerts */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaExclamationTriangle className="text-red-500" />
                Active Alerts
              </h3>
              <Link to="/admin/sos-alerts" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View all</Link>
            </div>
            <div className="space-y-3">
              {recentActivities.sos?.slice(0, 3).map((alert) => (
                <motion.div
                  key={alert._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-900 p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-red-800 dark:text-red-200">{alert.user?.name || "Unknown User"}</h4>
                    <span className="text-xs px-2 py-1 bg-red-600 text-white rounded-full">
                      {alert.priority}
                    </span>
                  </div>
                  <p className="text-sm text-red-700 dark:text-red-300">{alert.alertType || "Emergency"}</p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {alert.location?.address || "Location unavailable"}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </motion.div>
              ))}
              {!recentActivities.sos?.length && (
                <p className="text-sm text-gray-500 text-center py-8">No active alerts.</p>
              )}
            </div>
          </motion.div>

          {/* Top Performers */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200/80 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FaTrophy className="text-yellow-500" />
                Top Performers
              </h3>
              <Link to="/admin/performance" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View all</Link>
            </div>
            <div className="space-y-3">
              {stats?.topPerformers?.slice(0, 3).map((student, index) => (
                <motion.div
                  key={student.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{student.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{student.class}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{student.score}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{student.subject}</p>
                  </div>
                </motion.div>
              ))}
              {(!stats?.topPerformers || stats.topPerformers.length === 0) && (
                <p className="text-sm text-gray-500 text-center py-8">No performance data available.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
