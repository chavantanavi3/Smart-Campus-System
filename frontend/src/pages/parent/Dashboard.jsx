import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaUserGraduate, 
  FaChartLine,
  FaBell,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaEye,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, timeAgo } from '../../utils/helpers'

const ParentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data } = await parentAPI.getDashboard()
      setDashboardData(data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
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

  if (loading) return <LoadingSpinner fullScreen />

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
            {getGreeting()}!
          </h1>
          <p className="text-lg text-primary-100">
            Track your child's academic progress and campus activities
          </p>
        </motion.div>

        {/* Children Overview */}
        {dashboardData?.children?.map((child, index) => (
          <motion.div
            key={child.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                  {child.profilePhoto ? (
                    <img 
                      src={child.profilePhoto} 
                      alt={child.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <FaUserGraduate className="text-3xl text-primary-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {child.name}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {child.branch} • Semester {child.semester} • Roll No: {child.rollNumber}
                  </p>
                </div>
              </div>
              <Link
                to={`/parent/child/${child.id}`}
                className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
              >
                <FaEye />
                <span>View Full Details</span>
              </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Attendance</p>
                <p className="text-2xl font-bold text-primary-600">
                  {child.attendance?.percentage || 0}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {child.attendance?.present || 0}/{child.attendance?.total || 0} classes
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Marks</p>
                <p className="text-2xl font-bold text-green-600">
                  {child.recentMarks?.length > 0 
                    ? (child.recentMarks.reduce((acc, m) => acc + m.percentage, 0) / child.recentMarks.length).toFixed(1)
                    : 0}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Based on {child.recentMarks?.length || 0} assignments
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pending Fees</p>
                <p className="text-2xl font-bold text-yellow-600">
                  ₹{child.pendingFees || 0}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {child.pendingFees > 0 ? 'Due' : 'No dues'}
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Upcoming</p>
                <p className="text-2xl font-bold text-purple-600">
                  {child.upcomingAssignments || 0}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Assignments due
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-4 flex space-x-3">
              <Link
                to={`/parent/attendance/${child.id}`}
                className="flex-1 text-center py-2 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors text-sm font-medium"
              >
                View Attendance
              </Link>
              <Link
                to={`/parent/marks/${child.id}`}
                className="flex-1 text-center py-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors text-sm font-medium"
              >
                View Marks
              </Link>
              <Link
                to={`/parent/assignments/${child.id}`}
                className="flex-1 text-center py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors text-sm font-medium"
              >
                Assignments
              </Link>
            </div>
          </motion.div>
        ))}

        {/* Recent Notices & Events */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Notices */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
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
                to="/parent/notices"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>

            <div className="space-y-4">
              {dashboardData?.notices?.map((notice, index) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {notice.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                        {notice.content}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {timeAgo(notice.createdAt)}
                        </span>
                        {notice.isImportant && (
                          <span className="badge badge-danger">Important</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {dashboardData?.notices?.length === 0 && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No recent notices
                </p>
              )}
            </div>
          </motion.div>

          {/* Upcoming Events */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <FaCalendarAlt className="text-2xl text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Upcoming Events
                </h2>
              </div>
              <Link
                to="/parent/events"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>

            <div className="space-y-4">
              {dashboardData?.events?.map((event, index) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 text-center">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex flex-col items-center justify-center">
                        <span className="text-xs font-semibold text-primary-600">
                          {new Date(event.startDate).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-bold text-primary-600">
                          {new Date(event.startDate).getDate()}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {event.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {event.venue}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {event.type}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {dashboardData?.events?.length === 0 && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No upcoming events
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Feedback */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Feedback
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Have any concerns or suggestions? Share your feedback with us.
          </p>
          <Link
            to="/parent/feedback"
            className="btn-primary inline-flex items-center space-x-2"
          >
            <span>Provide Feedback</span>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}

export default ParentDashboard