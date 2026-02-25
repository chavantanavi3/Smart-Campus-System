import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaChalkboardTeacher, 
  FaBook, 
  FaUsers, 
  FaClipboardList,
  FaClock,
  FaCalendarAlt,
  FaBell,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUserGraduate,
  FaFileAlt
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, formatTime } from '../../utils/helpers'

const TeacherDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data } = await teacherAPI.getDashboard()
      setDashboardData(data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 mb-8 text-white"
        >
          <h1 className="text-3xl lg:text-4xl font-bold mb-2">
            {getGreeting()}, {dashboardData?.user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-lg text-primary-100">
            Welcome to your teacher dashboard. Here's what's happening today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <FaBook className="text-2xl text-blue-600" />
              </div>
              <span className="text-blue-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {dashboardData?.totalClasses || 0}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Classes</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <FaUsers className="text-2xl text-green-600" />
              </div>
              <span className="text-green-600 text-sm font-semibold">Students</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {dashboardData?.totalStudents || 0}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Enrolled</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <FaClipboardList className="text-2xl text-yellow-600" />
              </div>
              <span className="text-yellow-600 text-sm font-semibold">Pending</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {dashboardData?.pendingGrading || 0}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Assignments to Grade</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <FaClock className="text-2xl text-purple-600" />
              </div>
              <span className="text-purple-600 text-sm font-semibold">Today</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {dashboardData?.upcomingClasses || 0}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Classes Today</p>
          </motion.div>
        </div>

        {/* Today's Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FaCalendarAlt className="text-2xl text-primary-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Today's Schedule
              </h2>
            </div>
            <Link
              to="/teacher/schedule"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View Full Schedule
            </Link>
          </div>

          <div className="space-y-4">
            {dashboardData?.todaySchedule?.length > 0 ? (
              dashboardData.todaySchedule.map((class_, index) => (
                <div
                  key={index}
                  className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="w-20 text-center">
                    <span className="text-lg font-bold text-primary-600">
                      {class_.period}
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Period</p>
                  </div>
                  <div className="flex-1 ml-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {class_.subject}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {class_.className} • {class_.branch} Sem {class_.semester}
                      {class_.section && ` • Section ${class_.section}`}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatTime(class_.startTime)} - {formatTime(class_.endTime)}
                    </p>
                  </div>
                  <Link
                    to={`/teacher/attendance?class=${class_._id}`}
                    className="btn-primary text-sm py-2"
                  >
                    Mark Attendance
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                No classes scheduled for today
              </p>
            )}
          </div>
        </motion.div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <Link
                to="/teacher/attendance"
                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <FaCheckCircle className="text-2xl text-primary-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Mark Attendance
                </span>
              </Link>
              <Link
                to="/teacher/assignments/create"
                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <FaFileAlt className="text-2xl text-primary-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Create Assignment
                </span>
              </Link>
              <Link
                to="/teacher/classes"
                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <FaUsers className="text-2xl text-primary-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  View Classes
                </span>
              </Link>
              <Link
                to="/teacher/leave"
                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <FaClock className="text-2xl text-primary-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Request Leave
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Recent Notices */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <FaBell className="text-2xl text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Notices
                </h2>
              </div>
              <Link
                to="/teacher/notices"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {dashboardData?.recentNotices?.length > 0 ? (
                dashboardData.recentNotices.map((notice, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {notice.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {notice.content}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          {formatDate(notice.createdAt)}
                        </p>
                      </div>
                      {notice.isImportant && (
                        <FaExclamationTriangle className="text-red-500 flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No recent notices
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard