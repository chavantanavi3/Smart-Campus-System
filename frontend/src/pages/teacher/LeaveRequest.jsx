import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCalendarAlt, 
  FaClock,
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
  FaClock as FaClockIcon
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const TeacherLeaveRequest = () => {
  const [loading, setLoading] = useState(false)
  const [leaveHistory, setLeaveHistory] = useState([])
  const [formData, setFormData] = useState({
    startDate: new Date(),
    endDate: new Date(),
    reason: '',
    type: 'sick'
  })

  useEffect(() => {
    fetchLeaveHistory()
  }, [])

  const fetchLeaveHistory = async () => {
    try {
      const { data } = await teacherAPI.getLeaveHistory()
      setLeaveHistory(data.leaves || [])
    } catch (error) {
      console.error('Failed to fetch leave history:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await teacherAPI.submitLeave(formData)
      toast.success('Leave request submitted successfully')
      setFormData({
        startDate: new Date(),
        endDate: new Date(),
        reason: '',
        type: 'sick'
      })
      fetchLeaveHistory()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit leave request')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'approved': return <FaCheckCircle className="text-green-600" />
      case 'rejected': return <FaTimesCircle className="text-red-600" />
      default: return <FaClockIcon className="text-yellow-600" />
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return 'green'
      case 'rejected': return 'red'
      default: return 'yellow'
    }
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Leave Request</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Submit leave requests and track their status
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Leave Request Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              New Leave Request
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Leave Type
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="earned">Earned Leave</option>
                  <option value="emergency">Emergency Leave</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Start Date
                  </label>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) => setFormData({ ...formData, startDate: date })}
                    dateFormat="MMMM d, yyyy"
                    className="input-field"
                    minDate={new Date()}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    End Date
                  </label>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) => setFormData({ ...formData, endDate: date })}
                    dateFormat="MMMM d, yyyy"
                    className="input-field"
                    minDate={formData.startDate}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reason
                </label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  rows="4"
                  className="input-field"
                  placeholder="Please provide a detailed reason for your leave"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center space-x-2 py-3"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <FaPaperPlane />
                    <span>Submit Request</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Leave History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Leave History
            </h2>

            <div className="space-y-4">
              {leaveHistory.length > 0 ? (
                leaveHistory.map((leave, index) => (
                  <div
                    key={leave._id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <FaCalendarAlt className="text-primary-600" />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {leave.type.charAt(0).toUpperCase() + leave.type.slice(1)} Leave
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(leave.status)}
                        <span className={`badge badge-${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                    </p>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {leave.reason}
                    </p>
                    
                    {leave.approvedBy && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Approved by: {leave.approvedBy.name} on {formatDate(leave.approvedAt)}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <FaCalendarAlt className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No leave requests found
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default TeacherLeaveRequest