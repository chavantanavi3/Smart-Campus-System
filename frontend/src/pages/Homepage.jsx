// frontend/src/pages/Homepage.jsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaGraduationCap, 
  FaUsers, 
  FaCalendarAlt, 
  FaBell,
  FaChalkboardTeacher,
  FaBook,
  FaLaptop,
  FaShieldAlt
} from 'react-icons/fa'
import { commonAPI } from '../services/api'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

const Homepage = () => {
  const [notices, setNotices] = useState([])
  const [events, setEvents] = useState([])
  const [highlights, setHighlights] = useState([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const [noticesRes, eventsRes, highlightsRes] = await Promise.all([
          commonAPI.getNotices(),
          commonAPI.getEventsPreview(),
          commonAPI.getHighlights()
        ])
        setNotices(noticesRes.data.notices)
        setEvents(eventsRes.data.events)
        setHighlights(highlightsRes.data.highlights)
      } catch (error) {
        console.error('Failed to fetch homepage data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchHomepageData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="container-custom relative py-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Welcome to Smart Campus Management System
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-gray-100">
              Transforming education through technology. A complete solution for modern campus management.
            </p>
            <div className="flex flex-wrap gap-4">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/signup"
                    className="btn-primary bg-white text-primary-600 hover:bg-gray-100"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/login"
                    className="btn-secondary bg-white/20 text-white hover:bg-white/30"
                  >
                    Login
                  </Link>
                </>
              ) : (
                <Link
                  to="/dashboard"
                  className="btn-primary bg-white text-primary-600 hover:bg-gray-100"
                >
                  Go to Dashboard
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Campus Features
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Everything you need for a smart campus experience
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card text-center group hover:scale-105"
              >
                <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-600 transition-colors duration-300">
                  <feature.icon className="text-3xl text-primary-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Notices & Events Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Notices */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="card"
            >
              <div className="flex items-center space-x-3 mb-6">
                <FaBell className="text-2xl text-primary-600" />
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Latest Notices
                </h3>
              </div>
              <div className="space-y-4">
                {notices.length > 0 ? (
                  notices.map((notice) => (
                    <div
                      key={notice._id}
                      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {notice.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {notice.content.substring(0, 100)}...
                          </p>
                          <span className="text-xs text-gray-500 dark:text-gray-400 mt-2 block">
                            {new Date(notice.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {notice.isImportant && (
                          <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-semibold rounded">
                            Important
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                    No notices available
                  </p>
                )}
              </div>
            </motion.div>

            {/* Events */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="card"
            >
              <div className="flex items-center space-x-3 mb-6">
                <FaCalendarAlt className="text-2xl text-primary-600" />
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Upcoming Events
                </h3>
              </div>
              <div className="space-y-4">
                {events.length > 0 ? (
                  events.map((event) => (
                    <div
                      key={event._id}
                      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 text-center">
                          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex flex-col items-center justify-center">
                            <span className="text-sm font-semibold text-primary-600">
                              {new Date(event.startDate).toLocaleDateString('en-US', { month: 'short' })}
                            </span>
                            <span className="text-lg font-bold text-primary-600">
                              {new Date(event.startDate).getDate()}
                            </span>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {event.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {event.venue}
                          </p>
                          <span className="text-xs text-gray-500 dark:text-gray-400 mt-2 block">
                            {event.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                    No upcoming events
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Campus Highlights */}
      <section className="py-20 bg-primary-50 dark:bg-gray-800">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Campus Highlights
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              What makes our campus smart
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((highlight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-700 rounded-xl p-6 shadow-lg text-center"
              >
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaGraduationCap className="text-2xl text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {highlight.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {highlight.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to get started?
            </h2>
            <p className="text-xl mb-8 text-gray-100 max-w-2xl mx-auto">
              Join thousands of students, teachers, and parents already using Smart Campus
            </p>
            {!isAuthenticated ? (
              <Link
                to="/signup"
                className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-4"
              >
                Sign Up Now
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-4"
              >
                Go to Dashboard
              </Link>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  )
}

const features = [
  {
    title: 'Attendance Tracking',
    description: 'Smart attendance system with real-time tracking and reports',
    icon: FaUsers
  },
  {
    title: 'Assignment Management',
    description: 'Submit assignments online and track your grades',
    icon: FaBook
  },
  {
    title: 'Online Payments',
    description: 'Pay fees securely through multiple payment options',
    icon: FaLaptop
  },
  {
    title: '24/7 Support',
    description: 'Round-the-clock support for all your needs',
    icon: FaShieldAlt
  }
]

export default Homepage