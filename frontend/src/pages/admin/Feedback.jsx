import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaComment, 
  FaSearch, 
  FaFilter,
  FaStar,
  FaUser,
  FaEnvelope,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaReply,
  FaExclamationTriangle
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, timeAgo } from '../../utils/helpers'

const AdminFeedback = () => {
  const [feedback, setFeedback] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const [responseText, setResponseText] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    priority: '',
    search: ''
  })

  useEffect(() => {
    fetchFeedback()
  }, [filters])

  const fetchFeedback = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getFeedback(filters)
      setFeedback(data.feedback)
      setStats(data.stats)
    } catch (error) {
      toast.error('Failed to fetch feedback')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const handleViewDetails = (item) => {
    setSelectedFeedback(item)
    setResponseText('')
    setShowModal(true)
  }

  const handleRespond = async () => {
    if (!responseText.trim()) {
      toast.error('Please enter a response')
      return
    }

    try {
      await adminAPI.updateFeedback(selectedFeedback._id, {
        response: responseText,
        status: 'resolved'
      })
      toast.success('Response sent successfully')
      setShowModal(false)
      setSelectedFeedback(null)
      setResponseText('')
      fetchFeedback()
    } catch (error) {
      toast.error('Failed to send response')
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await adminAPI.updateFeedback(id, { status })
      toast.success(`Feedback marked as ${status}`)
      fetchFeedback()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'yellow',
      acknowledged: 'blue',
      'in-progress': 'purple',
      resolved: 'green',
      rejected: 'red',
      closed: 'gray'
    }
    return colors[status] || 'gray'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'blue',
      medium: 'yellow',
      high: 'orange',
      urgent: 'red'
    }
    return colors[priority] || 'gray'
  }

  const getTypeColor = (type) => {
    const colors = {
      general: 'gray',
      academic: 'blue',
      faculty: 'purple',
      facility: 'orange',
      mess: 'green',
      library: 'indigo',
      transport: 'yellow',
      other: 'gray'
    }
    return colors[type] || 'gray'
  }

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
          <div className="flex items-center space-x-3">
            <FaComment className="text-3xl text-primary-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Feedback Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage and respond to feedback from students, teachers, and parents
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Feedback</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Urgent</p>
              <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
            </div>
          </motion.div>
        )}

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                placeholder="Search by user or subject..."
                value={filters.search}
                onChange={handleFilterChange}
                className="input-field pl-10"
              />
            </div>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
              <option value="closed">Closed</option>
            </select>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Types</option>
              <option value="general">General</option>
              <option value="academic">Academic</option>
              <option value="faculty">Faculty</option>
              <option value="facility">Facility</option>
              <option value="mess">Mess</option>
              <option value="library">Library</option>
              <option value="transport">Transport</option>
              <option value="other">Other</option>
            </select>
            <select
              name="priority"
              value={filters.priority}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setFilters({
                status: '',
                type: '',
                priority: '',
                search: ''
              })}
              className="btn-secondary flex items-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Feedback List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="space-y-4"
        >
          {loading ? (
            <div className="py-20">
              <LoadingSpinner />
            </div>
          ) : (
            feedback.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer"
                onClick={() => handleViewDetails(item)}
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
                          {item.user?.profilePhoto ? (
                            <img src={item.user.profilePhoto} alt={item.user.name} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <FaUser className="text-primary-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {item.isAnonymous ? 'Anonymous' : item.user?.name}
                            </h3>
                            <span className={`badge badge-${getTypeColor(item.type)}`}>
                              {item.type}
                            </span>
                            <span className={`badge badge-${getPriorityColor(item.priority)}`}>
                              {item.priority}
                            </span>
                          </div>
                          
                          <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                            {item.subject}
                          </h4>
                          
                          <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                            {item.message}
                          </p>

                          {item.rating && (
                            <div className="flex items-center space-x-1 mb-2">
                              {[1,2,3,4,5].map(star => (
                                <FaStar
                                  key={star}
                                  className={star <= item.rating ? 'text-yellow-400' : 'text-gray-300'}
                                />
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center">
                              <FaEnvelope className="mr-1" />
                              {item.user?.email || 'Anonymous'}
                            </span>
                            <span className="flex items-center">
                              <FaClock className="mr-1" />
                              {timeAgo(item.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 md:mt-0 md:ml-6 flex flex-col items-end">
                      <span className={`badge badge-${getStatusColor(item.status)} mb-2`}>
                        {item.status}
                      </span>
                      {item.responses?.length > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {item.responses.length} response{item.responses.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}

          {feedback.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
              <FaComment className="text-6xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No feedback found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your filters
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Feedback Details Modal */}
      {showModal && selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Feedback Details
            </h2>

            <div className="space-y-4">
              {/* User Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                    {selectedFeedback.user?.profilePhoto ? (
                      <img src={selectedFeedback.user.profilePhoto} alt={selectedFeedback.user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <FaUser className="text-primary-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {selectedFeedback.isAnonymous ? 'Anonymous User' : selectedFeedback.user?.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedFeedback.user?.email} • {selectedFeedback.user?.role}
                    </p>
                  </div>
                </div>
              </div>

              {/* Feedback Content */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <span className={`badge badge-${getTypeColor(selectedFeedback.type)}`}>
                    {selectedFeedback.type}
                  </span>
                  <span className={`badge badge-${getPriorityColor(selectedFeedback.priority)}`}>
                    {selectedFeedback.priority}
                  </span>
                  <span className={`badge badge-${getStatusColor(selectedFeedback.status)}`}>
                    {selectedFeedback.status}
                  </span>
                </div>

                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {selectedFeedback.subject}
                </h4>

                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedFeedback.message}
                </p>

                {selectedFeedback.rating && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Rating</p>
                    <div className="flex items-center space-x-1">
                      {[1,2,3,4,5].map(star => (
                        <FaStar
                          key={star}
                          className={star <= selectedFeedback.rating ? 'text-yellow-400' : 'text-gray-300'}
                          size={20}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                  Submitted {timeAgo(selectedFeedback.createdAt)}
                </p>
              </div>

              {/* Existing Responses */}
              {selectedFeedback.responses?.length > 0 && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Responses</h4>
                  <div className="space-y-3">
                    {selectedFeedback.responses.map((response, index) => (
                      <div key={index} className="bg-white dark:bg-gray-600 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {response.user?.name || 'Admin'}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {timeAgo(response.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300">{response.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Response Form */}
              {selectedFeedback.status !== 'resolved' && selectedFeedback.status !== 'closed' && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Add Response</h4>
                  <textarea
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    rows="4"
                    className="input-field mb-3"
                    placeholder="Type your response here..."
                  />
                  <div className="flex space-x-3">
                    <button
                      onClick={handleRespond}
                      className="flex-1 btn-primary flex items-center justify-center space-x-2"
                    >
                      <FaReply />
                      <span>Send Response</span>
                    </button>
                    <select
                      value={selectedFeedback.status}
                      onChange={(e) => handleStatusChange(selectedFeedback._id, e.target.value)}
                      className="input-field w-40"
                    >
                      <option value="pending">Pending</option>
                      <option value="acknowledged">Acknowledge</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Close Button */}
              <div className="flex justify-end pt-4">
                <button
                  onClick={() => {
                    setShowModal(false)
                    setSelectedFeedback(null)
                    setResponseText('')
                  }}
                  className="btn-secondary "
                >
                    Close
                </button>
              </div>
            </div>
            </motion.div>
        </div>
      )}
    </div>
  )
}
export default AdminFeedback