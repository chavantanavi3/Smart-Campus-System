import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaComment, 
  FaStar,
  FaPaperPlane,
  FaHistory,
  FaCheckCircle,
  FaClock,
  FaArrowLeft
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/helpers'

const ParentFeedback = () => {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    type: 'general',
    category: 'suggestion',
    subject: '',
    message: '',
    rating: 5,
    isAnonymous: false
  })

  useEffect(() => {
    fetchFeedback()
  }, [])

  const fetchFeedback = async () => {
    try {
      const { data } = await parentAPI.getFeedback()
      setFeedback(data.feedback || [])
    } catch (error) {
      console.error('Failed to fetch feedback:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await parentAPI.submitFeedback(formData)
      toast.success('Feedback submitted successfully!')
      setFormData({
        type: 'general',
        category: 'suggestion',
        subject: '',
        message: '',
        rating: 5,
        isAnonymous: false
      })
      fetchFeedback()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'resolved': return <FaCheckCircle className="text-green-600" />
      case 'pending': return <FaClock className="text-yellow-600" />
      default: return <FaClock className="text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'resolved': return 'green'
      case 'pending': return 'yellow'
      default: return 'gray'
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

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
          <div className="flex items-center space-x-4">
            <Link
              to="/parent"
              className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <FaArrowLeft />
            </Link>
            <div className="flex items-center space-x-3">
              <FaComment className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Feedback</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Share your suggestions and concerns with us
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Feedback Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Submit Feedback
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="general">General</option>
                    <option value="academic">Academic</option>
                    <option value="faculty">Faculty</option>
                    <option value="facility">Facility</option>
                    <option value="mess">Mess</option>
                    <option value="library">Library</option>
                    <option value="transport">Transport</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="suggestion">Suggestion</option>
                    <option value="complaint">Complaint</option>
                    <option value="appreciation">Appreciation</option>
                    <option value="query">Query</option>
                    <option value="issue">Issue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Brief subject of your feedback"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="5"
                  className="input-field"
                  placeholder="Please provide detailed feedback..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rating (1-5)
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className="focus:outline-none"
                    >
                      <FaStar
                        className={`text-2xl ${
                          star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isAnonymous"
                  checked={formData.isAnonymous}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Submit anonymously
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-primary flex items-center justify-center space-x-2 py-3"
              >
                {submitting ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <FaPaperPlane />
                    <span>Submit Feedback</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Feedback History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <FaHistory />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Your Feedback
                </h2>
              </div>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {feedback.length > 0 ? (
                feedback.map((item, index) => (
                  <div
                    key={item._id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {item.subject}
                          </span>
                          <span className={`badge badge-${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          {item.type} • {item.category} • {formatDate(item.createdAt)}
                        </p>
                      </div>
                      {getStatusIcon(item.status)}
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                      {item.message}
                    </p>

                    {item.rating && (
                      <div className="flex items-center space-x-1 mb-3">
                        {[1, 2, 3, 4, 5].map(star => (
                          <FaStar
                            key={star}
                            className={star <= item.rating ? 'text-yellow-400' : 'text-gray-300'}
                            size={12}
                          />
                        ))}
                      </div>
                    )}

                    {item.responses && item.responses.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                          Response:
                        </p>
                        {item.responses.map((response, idx) => (
                          <div key={idx} className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-600 p-2 rounded">
                            <p>{response.message}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              - {response.user?.name} • {formatDate(response.createdAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <FaComment className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No feedback submitted yet
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Guidelines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">
            Feedback Guidelines
          </h3>
          <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
            <li>• Be specific and provide relevant details about your feedback</li>
            <li>• Choose the appropriate type and category for faster processing</li>
            <li>• Keep the language constructive and professional</li>
            <li>• You can submit feedback anonymously if you prefer</li>
            <li>• We aim to respond to all feedback within 48 hours</li>
          </ul>
        </motion.div>
      </div>
    </div>
  )
}

export default ParentFeedback