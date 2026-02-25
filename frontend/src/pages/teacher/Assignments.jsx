import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { 
  FaFileAlt, 
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaUsers,
  FaClock,
  FaStar,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, timeAgo } from '../../utils/helpers'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const TeacherAssignments = () => {
  const navigate = useNavigate()
  const [assignments, setAssignments] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    class: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalMarks: 100,
    attachments: []
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [assignmentsRes, classesRes] = await Promise.all([
        teacherAPI.getAssignments(),
        teacherAPI.getClasses()
      ])
      setAssignments(assignmentsRes.data.assignments)
      setClasses(classesRes.data.classes)
    } catch (error) {
      toast.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })

    // Auto-fill subject when class is selected
    if (name === 'class') {
      const selectedClass = classes.find(c => c._id === value)
      if (selectedClass?.mySubjects?.length > 0) {
        setFormData(prev => ({
          ...prev,
          subject: selectedClass.mySubjects[0].name
        }))
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await teacherAPI.createAssignment(formData)
      toast.success('Assignment created successfully')
      setShowCreateModal(false)
      setFormData({
        title: '',
        description: '',
        subject: '',
        class: '',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        totalMarks: 100,
        attachments: []
      })
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create assignment')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await teacherAPI.deleteAssignment(id)
        toast.success('Assignment deleted successfully')
        fetchData()
      } catch (error) {
        toast.error('Failed to delete assignment')
      }
    }
  }

  const handleViewSubmissions = (assignment) => {
    setSelectedAssignment(assignment)
    setShowSubmissionsModal(true)
  }

  const handleGrade = (assignmentId, submissionId) => {
    navigate(`/teacher/assignments/${assignmentId}/grade/${submissionId}`)
  }

  const getStatusColor = (assignment) => {
    const now = new Date()
    const dueDate = new Date(assignment.dueDate)
    if (now > dueDate) return 'red'
    const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
    if (daysLeft <= 2) return 'yellow'
    return 'green'
  }

  const getSubmissionStats = (assignment) => {
    const total = assignment.stats?.totalStudents || 0
    const submitted = assignment.stats?.submitted || 0
    const graded = assignment.stats?.graded || 0
    return { total, submitted, graded }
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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-3">
              <FaFileAlt className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assignments</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Create and manage assignments for your classes
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create Assignment</span>
            </button>
          </div>
        </motion.div>

        {/* Assignments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {assignments.map((assignment, index) => {
            const statusColor = getStatusColor(assignment)
            const stats = getSubmissionStats(assignment)
            
            return (
              <motion.div
                key={assignment._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {assignment.title}
                        </h2>
                        <span className={`badge badge-${statusColor}`}>
                          {new Date() > new Date(assignment.dueDate) ? 'Overdue' : 'Active'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {assignment.subject} • {assignment.class?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600">
                        {assignment.totalMarks}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Marks</p>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {assignment.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Submissions</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {stats.submitted}/{stats.total}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(stats.submitted / stats.total) * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>{stats.graded} graded</span>
                      <span>{stats.total - stats.submitted} pending</span>
                    </div>
                  </div>

                  {/* Due Date */}
                  <div className="flex items-center justify-between text-sm mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FaClock className="text-gray-500" />
                      <span className="text-gray-600 dark:text-gray-400">Due:</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(assignment.dueDate)} ({timeAgo(assignment.dueDate)})
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewSubmissions(assignment)}
                      className="flex-1 btn-primary flex items-center justify-center space-x-2"
                    >
                      <FaUsers />
                      <span>View Submissions</span>
                    </button>
                    <button
                      onClick={() => handleDelete(assignment._id)}
                      className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Create New Assignment
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Class *
                  </label>
                  <select
                    name="class"
                    value={formData.class}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Class</option>
                    {classes.map(cls => (
                      <option key={cls._id} value={cls._id}>
                        {cls.name} - {cls.branch} Sem {cls.semester}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Subject *
                  </label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                    disabled={!formData.class}
                  >
                    <option value="">Select Subject</option>
                    {formData.class && classes
                      .find(c => c._id === formData.class)
                      ?.mySubjects?.map(subject => (
                        <option key={subject.name} value={subject.name}>
                          {subject.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  className="input-field"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Due Date *
                  </label>
                  <DatePicker
                    selected={formData.dueDate}
                    onChange={(date) => setFormData({ ...formData, dueDate: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Total Marks *
                  </label>
                  <input
                    type="number"
                    name="totalMarks"
                    value={formData.totalMarks}
                    onChange={handleInputChange}
                    className="input-field"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Attachments (Optional)
                </label>
                <input
                  type="file"
                  multiple
                  className="input-field"
                  onChange={(e) => {
                    // Handle file upload
                  }}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Create Assignment
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Submissions Modal */}
      {showSubmissionsModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Submissions: {selectedAssignment.title}
              </h2>
              <button
                onClick={() => setShowSubmissionsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimesCircle size={24} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Statistics */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedAssignment.stats?.totalStudents || 0}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Submitted</p>
                  <p className="text-2xl font-bold text-green-600">
                    {selectedAssignment.stats?.submitted || 0}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {selectedAssignment.stats?.pending || 0}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Graded</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {selectedAssignment.stats?.graded || 0}
                  </p>
                </div>
              </div>

              {/* Submissions Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="table-header">Student</th>
                      <th className="table-header">Roll No</th>
                      <th className="table-header">Submitted</th>
                      <th className="table-header">Status</th>
                      <th className="table-header">Marks</th>
                      <th className="table-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {selectedAssignment.submissions?.map((submission) => (
                      <tr key={submission.student?._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="table-cell">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                              {submission.student?.profilePhoto ? (
                                <img
                                  src={submission.student.profilePhoto}
                                  alt={submission.student.name}
                                  className="w-full h-full rounded-full object-cover"
                                />
                                ) : (
                                <FaUserGraduate className="text-primary-600" />
                              )}
                            </div>
                            <span className="font-medium">{submission.student?.name}</span>
                          </div>
                        </td>
                        <td className="table-cell">{submission.student?.rollNumber}</td>
                        <td className="table-cell">
                          {submission.submissionDate ? formatDate(submission.submissionDate) : 'Not submitted'}
                        </td>
                        <td className="table-cell">
                          <span className={`badge badge-${submission.status === 'graded' ? 'success' : 'warning'}`}>
                            {submission.status || 'pending'}
                          </span>
                         </td>
                      <td className="table-cell">
                            {submission.marks ? (
                              <span className="font-medium">
                                {submission.marks}/{selectedAssignment.totalMarks}
                                
                                </span>
                            ) : ( '-' )} 
                            </td>
                            <td className="table-cell" >
                            {submission.status !== 'graded' && (submission.submissionDate) && (
                              <button
                                onClick={() => handleGrade(selectedAssignment._id, submission._id)}
                                className="btn-primary text-sm py-1 px-3 rounded-md">
                              Grade
                              </button>
                            )}
                            {submission.status === 'graded' && (
                                <button onClick={() => handleViewGrade(selectedAssignment._id, submission._id)}
                                 className="btn-secondary text-sm py-1 px-3">
                     Regrade
                     </button>
                            )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                    </table>
                    </div>
                    </div>
                    </motion.div>
                    </div>
                    )}
                    </div>
  )
}

export default TeacherAssignments


