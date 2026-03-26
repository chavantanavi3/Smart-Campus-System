import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FaBars,
  FaTimes,
  FaUserCircle,
  FaBell,
  FaHome,
  FaUsers,
  FaBook,
  FaCalendarAlt,
  FaChartBar,
  FaChartLine,
  FaCog,
  FaSignOutAlt,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaClipboardList,
  FaUserGraduate,
  FaBuilding,
  FaMoneyBillWave,
  FaExclamationTriangle,
  FaHandHoldingHeart,
  FaPoll,
  FaCodeBranch,
  FaTachometerAlt,
  FaUniversity,
  FaClipboard,
  FaCreditCard,
  FaLightbulb,
  FaMoon,
  FaUtensils
} from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import SupportAssistant from '../common/SupportAssistant'

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const { user, logout } = useAuth()
  const themeContext = useTheme()
  const { theme, toggleTheme } = themeContext || { theme: 'light', toggleTheme: () => {} }
  const location = useLocation()
  const navigate = useNavigate()
  const userRole = String(user?.role || '').trim().toLowerCase()

  // Generate role-specific notifications
  useEffect(() => {
    const generateNotifications = () => {
      const roleNotifs = {
        superadmin: [
          { id: 1, type: 'college', title: 'New college registration', message: 'MIT College registered for approval', time: '2 minutes ago', color: 'blue' },
          { id: 2, type: 'system', title: 'System update completed', message: 'Dashboard analytics updated', time: '1 hour ago', color: 'green' },
          { id: 3, type: 'approval', title: 'Pending approvals', message: '5 colleges waiting for approval', time: '3 hours ago', color: 'yellow' }
        ],
        admin: [
          { id: 1, type: 'student', title: 'New student admission', message: '12 new students admitted', time: '30 minutes ago', color: 'blue' },
          { id: 2, type: 'teacher', title: 'Teacher assignment', message: '3 teachers assigned new classes', time: '2 hours ago', color: 'green' },
          { id: 3, type: 'fee', title: 'Fee payment received', message: '25 students paid fees this month', time: '5 hours ago', color: 'purple' }
        ],
        teacher: [
          { id: 1, type: 'class', title: 'Class schedule updated', message: 'Tomorrow\'s schedule changed', time: '1 hour ago', color: 'blue' },
          { id: 2, type: 'assignment', title: 'New assignment submitted', message: '5 students submitted assignments', time: '3 hours ago', color: 'green' },
          { id: 3, type: 'exam', title: 'Exam results published', message: 'Math exam results are available', time: '1 day ago', color: 'yellow' }
        ],
        student: [
          { id: 1, type: 'assignment', title: 'New assignment posted', message: 'Physics assignment due tomorrow', time: '2 hours ago', color: 'blue' },
          { id: 2, type: 'exam', title: 'Exam schedule', message: 'Final exams start next week', time: '4 hours ago', color: 'red' },
          { id: 3, type: 'result', title: 'Test results available', message: 'Chemistry test results published', time: '1 day ago', color: 'green' }
        ],
        parent: [
          { id: 1, type: 'attendance', title: 'Student attendance', message: 'Your child was absent today', time: '30 minutes ago', color: 'red' },
          { id: 2, type: 'progress', title: 'Progress report', message: 'Monthly progress report available', time: '2 hours ago', color: 'blue' },
          { id: 3, type: 'fee', title: 'Fee reminder', message: 'Next month fee due in 5 days', time: '1 day ago', color: 'yellow' }
        ]
      }
      
      setNotifications(roleNotifs[userRole] || roleNotifs.student)
    }

    generateNotifications()
  }, [userRole])

  const getMenuItems = () => {
    const baseItems = []

    if (userRole === 'superadmin') {
      return [
        ...baseItems,
        { path: '/super-admin', icon: FaTachometerAlt, label: 'Dashboard' },
        { path: '/super-admin/colleges', icon: FaUniversity, label: 'Colleges' },
        { path: '/super-admin/admins', icon: FaUsers, label: 'Admins' },
        { path: '/super-admin/users', icon: FaUsers, label: 'Users' },
        { path: '/super-admin/approvals', icon: FaClipboard, label: 'Approvals' },
        { path: '/super-admin/settings', icon: FaUserCircle, label: 'Settings' },
      ]
    }

    if (userRole === 'admin') {
      return [
        ...baseItems,
        { path: '/admin', icon: FaTachometerAlt, label: 'Dashboard' },
        { path: '/admin/admins', icon: FaCodeBranch, label: 'Branches & Invites' },
        { path: '/admin/students', icon: FaUsers, label: 'Students' },
        { path: '/admin/teachers', icon: FaBook, label: 'Teachers' },
        { path: '/admin/classes', icon: FaClipboardList, label: 'Classes' },
        { path: '/admin/notices', icon: FaClipboard, label: 'Notices' },
        { path: '/admin/events', icon: FaChartLine, label: 'Events' },
      ]
    }

    if (userRole === 'teacher') {
      return [
        ...baseItems,
        { path: '/teacher/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
        { path: '/teacher/classes', icon: FaBook, label: 'Classes' },
        { path: '/teacher/attendance', icon: FaClipboardList, label: 'Attendance' },
        { path: '/teacher/assignments', icon: FaClipboard, label: 'Assignments' },
        { path: '/teacher/complaints', icon: FaBell, label: 'Complaints' },
      ]
    }

    if (userRole === 'student') {
      return [
        ...baseItems,
        { path: '/student/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
        { path: '/student/attendance', icon: FaClipboardList, label: 'Attendance' },
        { path: '/student/assignments', icon: FaClipboard, label: 'Assignments' },
        { path: '/student/marks', icon: FaChartLine, label: 'Marks' },
        { path: '/student/mess', icon: FaHome, label: 'Mess' },
        { path: '/student/payments', icon: FaCreditCard, label: 'Payments' },
        { path: '/student/complaints', icon: FaBell, label: 'Complaints' },
      ]
    }

    if (userRole === 'parent') {
      return [
        ...baseItems,
        { path: '/parent/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
        { path: '/parent/attendance/123', icon: FaClipboardList, label: 'Attendance' },
        { path: '/parent/marks/123', icon: FaChartLine, label: 'Marks' },
      ]
    }

    if (userRole === 'branchadmin') {
      return [
        ...baseItems,
        { path: '/branch/dashboard', icon: FaChartLine, label: 'Overview' },
        { path: '/branch/invitations', icon: FaTachometerAlt, label: 'Invitations' },
        { path: '/branch/classes', icon: FaClipboardList, label: 'Classes' },
        { path: '/branch/attendance', icon: FaClipboard, label: 'Attendance' },
        { path: '/branch/subjects', icon: FaBook, label: 'Subjects' },
        { path: '/branch/mess-menu', icon: FaUtensils, label: 'Mess Menu' },
        { path: '/branch/complaints', icon: FaBell, label: 'Complaints' },
      ]
    }

    return baseItems
  }

  const menuItems = getMenuItems()
  const showSupportAssistant = ['teacher', 'student', 'parent', 'branchadmin'].includes(userRole)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-gray-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`hidden lg:flex lg:flex-col lg:fixed lg:top-0 lg:left-0 lg:h-full transition-all duration-300 ease-in-out z-20 shadow-2xl border-r border-white/10 ${
        sidebarCollapsed ? 'lg:w-16' : 'lg:w-56'
      } bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white`}>
        {/* Logo Section */}
        <div className={`p-4 border-b border-white/10`}>
          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-2'}`}>
            <div className={`w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg`}>
              <span className="text-white font-bold text-sm">S</span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1">
                <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">ShikshaSetu</h1>
                <p className="text-xs uppercase tracking-wider opacity-80 font-medium">{user?.role}</p>
              </div>
            )}
          </div>
        </div>

        {/* Collapse Button - Moved to Top */}
        <div className={`px-3 py-2 ${sidebarCollapsed ? 'flex justify-center' : ''}`}>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`w-full group relative ${
              sidebarCollapsed 
                ? 'flex justify-center items-center p-3' 
                : 'flex items-center space-x-3 px-3 py-2.5'
            } rounded-xl transition-all duration-200 hover:bg-white/10`}
          >
            <FaBars className="text-white/80 group-hover:text-white" />
            {!sidebarCollapsed && (
              <span className="text-sm font-medium">Collapse</span>
            )}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 mt-4 space-y-1 px-3 overflow-y-auto">
          {menuItems.map((item, index) => (
            <motion.button
              key={`desktop-${item.path}`}
              onClick={() => navigate(item.path)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`w-full group relative ${
                sidebarCollapsed 
                  ? 'flex justify-center items-center p-3' 
                  : 'flex items-center space-x-3 px-3 py-2.5'
                } rounded-xl transition-all duration-200 ${
                isActive(item.path)
                  ? 'bg-white/20 text-white shadow-lg border border-white/30'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
              title={sidebarCollapsed ? item.label : ''}
            >
              <item.icon className={`text-lg ${sidebarCollapsed ? 'text-xl' : 'text-lg'} flex-shrink-0`} />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
              {isActive(item.path) && (
                <div className={`absolute ${sidebarCollapsed ? '-right-1' : 'left-0'} top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-purple-500 rounded-r-full`} />
              )}
            </motion.button>
          ))}
        </nav>
        
        {/* Bottom Section */}
        <div className={`p-3 border-t border-white/10 ${sidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
          {/* Online Status */}
          <div className={`bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-2 border border-white/20 ${
            sidebarCollapsed ? 'flex justify-center' : ''
          }`}>
            <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-2'}`}>
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              {!sidebarCollapsed && (
                <span className="text-xs font-medium text-green-400">Online</span>
              )}
            </div>
          </div>
        </div>
      </aside>

      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: sidebarOpen ? 0 : -300 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="lg:hidden fixed top-0 left-0 h-full w-56 bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white z-30 shadow-2xl border-r border-white/10"
      >
        {/* Mobile Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <div className="flex-1">
                <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">ShikshaSetu</h1>
                <p className="text-xs uppercase tracking-wider opacity-80 font-medium">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            >
              <FaTimes className="text-white/80 text-sm" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 mt-4 space-y-1 px-3 overflow-y-auto">
          {menuItems.map((item, index) => (
            <motion.button
              key={`mobile-${item.path}`}
              onClick={() => {
                navigate(item.path)
                setSidebarOpen(false)
              }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`w-full group relative flex items-center px-3 py-2 rounded-lg transition-all duration-300 text-left overflow-hidden ${
                isActive(item.path) 
                  ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 shadow-lg border border-white/20' 
                  : 'hover:bg-white/10 hover:shadow-md'
              }`}
            >
              {/* Animated Background */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-purple-600/0 group-hover:from-blue-600/10 group-hover:to-purple-600/10 transition-all duration-300 rounded-lg" />
              
              {/* Active Indicator */}
              {isActive(item.path) && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-blue-400 to-purple-400 rounded-r-full" />
              )}
              
              {/* Icon and Text */}
              <div className="relative flex items-center">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center mr-2 transition-all duration-300 ${
                  isActive(item.path) 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg' 
                    : 'bg-white/10 group-hover:bg-white/20'
                }`}>
                  <item.icon className={`text-xs ${isActive(item.path) ? 'text-white' : 'text-white/80 group-hover:text-white'}`} />
                </div>
                <span className={`text-sm font-medium transition-all duration-300 ${
                  isActive(item.path) 
                    ? 'text-white' 
                    : 'text-white/70 group-hover:text-white'
                }`}>
                  {item.label}
                </span>
              </div>
              
              {/* Hover Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 rounded-lg" />
            </motion.button>
          ))}
        </nav>
        
        {/* Mobile Bottom Section */}
        <div className="p-3 border-t border-white/10">
          <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-2 border border-white/20">
            <div className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-green-400">Online</span>
            </div>
          </div>
        </div>
      </motion.aside>

      <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-56'
      }`}>
        <header className="bg-white/90 dark:bg-gray-800/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-gray-600 dark:text-gray-300"
            >
              {sidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>

            <div className="flex-1">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Campus Administration
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <button 
                  onClick={() => setNotificationMenuOpen(!notificationMenuOpen)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full relative"
                >
                  <FaBell className="text-gray-600 dark:text-gray-300" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                </button>
                
                {/* Notification Dropdown */}
                {notificationMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-700 rounded-lg shadow-xl z-20 border border-gray-200 dark:border-gray-600"
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-600">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">You have {notifications.length} new notifications</p>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notif) => (
                        <div key={notif.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer border-b border-gray-100 dark:border-gray-600">
                          <div className="flex items-start space-x-3">
                            <div className={`w-2 h-2 bg-${notif.color}-500 rounded-full mt-2`} />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{notif.title}</p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">{notif.message}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{notif.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-gray-200 dark:border-gray-600">
                      <button className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                        View all notifications
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                title="Toggle theme"
              >
                {theme === 'dark' ? (
                  <FaLightbulb className="text-gray-600 dark:text-gray-300" />
                ) : (
                  <FaMoon className="text-gray-600 dark:text-gray-300" />
                )}
              </button>

              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center space-x-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <FaUserCircle size={20} className="text-gray-600 dark:text-gray-300" />
                  <span className="text-sm text-gray-700 dark:text-gray-300 hidden sm:inline capitalize">
                    {user?.name || 'User'}
                  </span>
                </button>

                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg z-20"
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-600">
                      <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => userRole === 'superadmin' ? navigate('/super-admin/profile') : navigate('/profile')}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 flex items-center space-x-2"
                    >
                      <FaUserCircle /> <span>Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-red-100 dark:hover:bg-red-900 text-red-600 dark:text-red-400 flex items-center space-x-2"
                    >
                      <FaSignOutAlt /> <span>Logout</span>
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 pt-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.10),_transparent_42%)]">
          <Outlet />
        </main>

        {showSupportAssistant ? <SupportAssistant /> : null}
      </div>
    </div>
  )
}

export default DashboardLayout
