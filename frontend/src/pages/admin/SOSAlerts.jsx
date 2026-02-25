import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaExclamationTriangle, 
  FaMapMarkerAlt,
  FaUser,
  FaClock,
  FaCheckCircle,
  FaPhone,
  FaEnvelope,
  FaFilter,
  FaSearch
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, timeAgo } from '../../utils/helpers'

const AdminSOSAlerts = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    status: 'active',
    search: ''
  })
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchAlerts()
    // Refresh every 30 seconds
    const interval = setInterval(fetchAlerts, 30000)
    return () => clearInterval(interval)
  }, [filters])

  const fetchAlerts = async () => {
    try {
      const { data } = await adminAPI.getSOSAlerts(filters)
      setAlerts(data.alerts)
    } catch (error) {
      toast.error('Failed to fetch SOS alerts')
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (id) => {
    try {
      await adminAPI.resolveSOS(id)
      toast.success('SOS alert resolved')
      fetchAlerts()
      if (selectedAlert?._id === id) {
        setShowModal(false)
        setSelectedAlert(null)
      }
    } catch (error) {
      toast.error('Failed to resolve alert')
    }
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const getAlertTypeColor = (type) => {
    const colors = {
      emergency: 'red',
      medical: 'orange',
      harassment: 'purple',
      other: 'gray'
    }
    return colors[type] || 'gray'
  }

  const activeCount = alerts.filter(a => a.status === 'active').length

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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SOS Emergency Alerts</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Monitor and respond to emergency alerts from students
              </p>
            </div>
            {activeCount > 0 && (
              <div className="mt-4 md:mt-0 flex items-center space-x-2 bg-red-100 dark:bg-red-900/20 text-red-600 px-4 py-2 rounded-lg">
                <FaExclamationTriangle className="animate-pulse" />
                <span className="font-semibold">{activeCount} Active Alert{activeCount > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                placeholder="Search by name or location..."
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
              <option value="active">Active Alerts</option>
              <option value="resolved">Resolved Alerts</option>
              <option value="">All Alerts</option>
            </select>
            <button
              onClick={() => setFilters({ status: 'active', search: '' })}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Alerts List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          {loading ? (
            <div className="py-20">
              <LoadingSpinner />
            </div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={alert._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer ${
                  alert.status === 'active' ? 'border-l-4 border-red-500' : 'opacity-75'
                }`}
                onClick={() => {
                  setSelectedAlert(alert)
                  setShowModal(true)
                }}
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 bg-${getAlertTypeColor(alert.alertType)}-100 dark:bg-${getAlertTypeColor(alert.alertType)}-900 rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <FaExclamationTriangle className={`text-${getAlertTypeColor(alert.alertType)}-600 text-xl`} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {alert.user?.name}
                          </h3>
                          <span className={`badge badge-${getAlertTypeColor(alert.alertType)}`}>
                            {alert.alertType}
                          </span>
                          {alert.status === 'active' && (
                            <span className="badge badge-danger animate-pulse">ACTIVE</span>
                          )}
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          {alert.description || 'Emergency SOS Alert'}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <span className="flex items-center">
                            <FaUser className="mr-1" />
                            {alert.user?.rollNumber || 'N/A'}
                          </span>
                          <span className="flex items-center">
                            <FaMapMarkerAlt className="mr-1" />
                            {alert.location?.address || 'Location shared'}
                          </span>
                          <span className="flex items-center">
                            <FaClock className="mr-1" />
                            {timeAgo(alert.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {alert.status === 'active' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleResolve(alert._id)
                        }}
                        className="mt-4 md:mt-0 btn-primary bg-green-600 hover:bg-green-700 flex items-center space-x-2"
                      >
                        <FaCheckCircle />
                        <span>Mark Resolved</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}

          {alerts.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
              <FaExclamationTriangle className="text-6xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No SOS alerts found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {filters.status === 'active' 
                  ? 'No active alerts. Campus is safe!' 
                  : 'No alerts match your filters'}
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Alert Details Modal */}
      {showModal && selectedAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                SOS Alert Details
              </h2>
              <span className={`badge badge-${getAlertTypeColor(selectedAlert.alertType)}`}>
                {selectedAlert.alertType}
              </span>
            </div>

            <div className="space-y-4">
              {/* Student Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Student Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedAlert.user?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Roll Number</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedAlert.user?.rollNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Branch</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedAlert.user?.branch}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Semester</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedAlert.user?.semester}</p>
                  </div>
                </div>
              </div>

              {/* Alert Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Alert Information</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
                    <p className="text-gray-900 dark:text-white">{selectedAlert.description || 'No description provided'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Time</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatDate(selectedAlert.createdAt, 'DD MMM YYYY, hh:mm A')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                      <span className={`badge badge-${selectedAlert.status === 'active' ? 'danger' : 'success'}`}>
                        {selectedAlert.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Location</h3>
                <div className="space-y-2">
                  <p className="text-gray-900 dark:text-white">
                    {selectedAlert.location?.address || 'No address provided'}
                  </p>
                  {selectedAlert.location?.coordinates && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Coordinates: {selectedAlert.location.coordinates[1]}, {selectedAlert.location.coordinates[0]}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-3 pt-4">
                {selectedAlert.status === 'active' && (
                  <button
                    onClick={() => handleResolve(selectedAlert._id)}
                    className="flex-1 btn-primary bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-2"
                  >
                    <FaCheckCircle />
                    <span>Mark as Resolved</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowModal(false)
                    setSelectedAlert(null)
                  }}
                  className="flex-1 btn-secondary"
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

export default AdminSOSAlerts