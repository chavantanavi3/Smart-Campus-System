import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { 
  FaFileAlt, 
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaDownload,
  FaArrowLeft,
  FaUserGraduate,
  FaStar
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, timeAgo } from '../../utils/helpers'

const ChildAssignments = () => {
  const { childId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAssignments()
  }, [childId])

  const fetchAssignments = async () => {
    try {
      const { data } = await parentAPI.getChildAssignments(childId)
      setData(data)
    } catch (error) {
      console.error('Failed to fetch assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'red'
    if (days <= 2) return 'yellow'
    return 'green'
  }

  const getDaysLeft = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'Overdue'
    if (days === 0) return 'Due today'
    return `${days} days left`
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
          <div className="flex items-center space-x-4 mb-4">
            <Link
              to="/parent"
              className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <FaArrowLeft />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Assignments: {data?.child?.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Track pending and submitted assignments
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
              {data?.assignments?.counts?.total || 0}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">
              {data?.assignments?.counts?.pending || 0}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Submitted</p>
            <p className="text-3xl font-bold text-green-600">
              {data?.assignments?.counts?.submitted || 0}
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
            {data?.assignments?.pending?.map((assignment, index) => {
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

                  <div className="flex items-center justify-between text-sm p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FaClock className="text-gray-500" />
                      <span className="text-gray-600 dark:text-gray-400">Due:</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(assignment.dueDate)}
                    </span>
                  </div>

                  {assignment.teacher && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      Teacher: {assignment.teacher.name}
                    </p>
                  )}
                </div>
              )
            })}

            {data?.assignments?.pending?.length === 0 && (
              <div className="col-span-full text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
                <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No pending assignments
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Great job! All assignments are up to date.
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
            {data?.assignments?.submitted?.map((assignment, index) => {
              const submission = assignment.submissionDetails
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
                          <FaStar className="text-primary-600" />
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

            {data?.assignments?.submitted?.length === 0 && (
              <div className="col-span-full text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
                <FaFileAlt className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No submitted assignments
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Submitted assignments will appear here
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default ChildAssignments