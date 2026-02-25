import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaFileAlt, 
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaDownload,
  FaUpload,
  FaStar,
  FaComment
} from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, timeAgo } from '../../utils/helpers'

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState({
    pending: [],
    submitted: []
  })
  const [loading, setLoading] = useState(true)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [submissionData, setSubmissionData] = useState({
    fileUrl: '',
    remarks: ''
  })

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchAssignments = async () => {
    try {
      const { data } = await studentAPI.getAssignments()
      setAssignments(data.assignments)
    } catch (error) {
      toast.error('Failed to fetch assignments')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAssignment = async (e) => {
    e.preventDefault()
    try {
      await studentAPI.submitAssignment(selectedAssignment._id, submissionData)
      toast.success('Assignment submitted successfully')
      setShowSubmitModal(false)
      setSelectedAssignment(null)
      setSubmissionData({ fileUrl: '', remarks: '' })
      fetchAssignments()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit assignment')
    }
  }

  const getDaysLeft = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'Overdue'
    if (days === 0) return 'Due today'
    return `${days} days left`
  }

  const getStatusColor = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'red'
    if (days <= 2) return 'yellow'
    return 'green'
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
          <div className="flex items-center space-x-3">
            <FaFileAlt className="text-3xl text-primary-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Assignments</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                View and submit your assignments
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Assignments</p>
            <p className="text-3xl font-bold text-primary-600">
              {assignments.pending.length + assignments.submitted.length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">
              {assignments.pending.length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Submitted</p>
            <p className="text-3xl font-bold text-green-600">
              {assignments.submitted.length}
            </p>
          </div>
        </motion.div>

        {/* Pending Assignments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Pending Assignments
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assignments.pending.map((assignment, index) => {
              const statusColor = getStatusColor(assignment.dueDate)
              const daysLeft = getDaysLeft(assignment.dueDate)
              
              return (
                <div
                  key={assignment._id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {assignment.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {assignment.subject} • {assignment.class?.name}
                      </p>
                    </div>
                    <span className={`badge badge-${statusColor}`}>
                      {daysLeft}
                    </span>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {assignment.description}
                  </p>

                  <div className="flex items-center justify-between text-sm mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FaClock className="text-gray-500" />
                      <span className="text-gray-600 dark:text-gray-400">Due:</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(assignment.dueDate)}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedAssignment(assignment)
                      setShowSubmitModal(true)
                    }}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    <FaUpload />
                    <span>Submit Assignment</span>
                  </button>
                </div>
              )
            })}

            {assignments.pending.length === 0 && (
              <div className="col-span-full text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
                <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No pending assignments
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Great job! You're all caught up.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Submitted Assignments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Submitted Assignments
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assignments.submitted.map((assignment, index) => {
              const submission = assignment.submission
              return (
                <div
                  key={assignment._id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {assignment.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {assignment.subject} • {assignment.class?.name}
                      </p>
                    </div>
                    <span className={`badge badge-${submission.status === 'graded' ? 'success' : 'warning'}`}>
                      {submission.status}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Submitted:</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatDate(submission.submissionDate)}
                        {submission.isLate && (
                          <span className="ml-2 text-red-600 text-xs">(Late)</span>
                        )}
                      </span>
                    </div>

                    {submission.marks && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Marks:</span>
                        <span className="font-bold text-primary-600">
                          {submission.marks}/{assignment.totalMarks}
                        </span>
                      </div>
                    )}

                    {submission.feedback && (
                      <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <FaComment className="text-primary-600" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Feedback
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>

                  {submission.fileUrl && (
                    <a
                      href={submission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 text-sm"
                    >
                      <FaDownload />
                      <span>Download Submission</span>
                    </a>
                  )}
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Submit Assignment Modal */}
      {showSubmitModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Submit Assignment: {selectedAssignment.title}
            </h2>
            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  File URL *
                </label>
                <input
                  type="url"
                  value={submissionData.fileUrl}
                  onChange={(e) => setSubmissionData({ ...submissionData, fileUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://example.com/my-assignment.pdf"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Remarks (Optional)
                </label>
                <textarea
                  value={submissionData.remarks}
                  onChange={(e) => setSubmissionData({ ...submissionData, remarks: e.target.value })}
                  rows="3"
                  className="input-field"
                  placeholder="Add any remarks or notes..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowSubmitModal(false)
                    setSelectedAssignment(null)
                    setSubmissionData({ fileUrl: '', remarks: '' })
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Submit
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default StudentAssignments