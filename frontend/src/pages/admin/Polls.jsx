import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaPoll, 
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaChartBar,
  FaUsers,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/helpers'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const AdminPolls = () => {
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showResultsModal, setShowResultsModal] = useState(false)
  const [editingPoll, setEditingPoll] = useState(null)
  const [selectedPoll, setSelectedPoll] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: ['', ''],
    targetAudience: ['all'],
    targetBranches: [],
    targetSemesters: [],
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    isMultipleChoice: false,
    allowAnonymous: false
  })

  useEffect(() => {
    fetchPolls()
  }, [])

  const fetchPolls = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getPolls()
      setPolls(data.polls)
    } catch (error) {
      toast.error('Failed to fetch polls')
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

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options]
    newOptions[index] = value
    setFormData({
      ...formData,
      options: newOptions
    })
  }

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, '']
    })
  }

  const handleRemoveOption = (index) => {
    if (formData.options.length <= 2) {
      toast.error('Poll must have at least 2 options')
      return
    }
    const newOptions = formData.options.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      options: newOptions
    })
  }

  const handleTargetAudienceChange = (e) => {
    const options = e.target.options
    const values = []
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        values.push(options[i].value)
      }
    }
    setFormData({
      ...formData,
      targetAudience: values
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate options
    if (formData.options.some(opt => !opt.trim())) {
      toast.error('All options must have text')
      return
    }

    try {
      if (editingPoll) {
        await adminAPI.updatePoll(editingPoll._id, formData)
        toast.success('Poll updated successfully')
      } else {
        await adminAPI.createPoll(formData)
        toast.success('Poll created successfully')
      }
      setShowModal(false)
      setEditingPoll(null)
      setFormData({
        title: '',
        description: '',
        options: ['', ''],
        targetAudience: ['all'],
        targetBranches: [],
        targetSemesters: [],
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isMultipleChoice: false,
        allowAnonymous: false
      })
      fetchPolls()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (poll) => {
    setEditingPoll(poll)
    setFormData({
      title: poll.title,
      description: poll.description || '',
      options: poll.options.map(opt => opt.text),
      targetAudience: poll.targetAudience,
      targetBranches: poll.targetBranches || [],
      targetSemesters: poll.targetSemesters || [],
      startDate: new Date(poll.startDate),
      endDate: new Date(poll.endDate),
      isMultipleChoice: poll.isMultipleChoice,
      allowAnonymous: poll.allowAnonymous
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this poll?')) {
      try {
        await adminAPI.deletePoll(id)
        toast.success('Poll deleted successfully')
        fetchPolls()
      } catch (error) {
        toast.error('Failed to delete poll')
      }
    }
  }

  const handleViewResults = (poll) => {
    setSelectedPoll(poll)
    setShowResultsModal(true)
  }

  const getStatus = (poll) => {
    const now = new Date()
    if (!poll.isActive) return { label: 'Inactive', color: 'gray' }
    if (now < new Date(poll.startDate)) return { label: 'Scheduled', color: 'blue' }
    if (now > new Date(poll.endDate)) return { label: 'Expired', color: 'red' }
    return { label: 'Active', color: 'green' }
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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-3">
              <FaPoll className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Poll Management</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Create and manage polls for students, teachers, and parents
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingPoll(null)
                setFormData({
                  title: '',
                  description: '',
                  options: ['', ''],
                  targetAudience: ['all'],
                  targetBranches: [],
                  targetSemesters: [],
                  startDate: new Date(),
                  endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                  isMultipleChoice: false,
                  allowAnonymous: false
                })
                setShowModal(true)
              }}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create Poll</span>
            </button>
          </div>
        </motion.div>

        {/* Polls Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading ? (
            <div className="col-span-full py-20">
              <LoadingSpinner />
            </div>
          ) : (
            polls.map((poll, index) => {
              const status = getStatus(poll)
              return (
                <motion.div
                  key={poll._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`badge badge-${status.color}`}>
                        {status.label}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {poll.voters?.length || 0} votes
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {poll.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                      {poll.description || 'No description'}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaCalendarAlt className="mr-2" />
                        <span>Start: {formatDate(poll.startDate)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaClock className="mr-2" />
                        <span>End: {formatDate(poll.endDate)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaUsers className="mr-2" />
                        <span>Target: {poll.targetAudience.join(', ')}</span>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Options:</p>
                      {poll.options.map((option, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">{option.text}</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {option.votes || 0} votes
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleViewResults(poll)}
                        className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      >
                        <FaChartBar />
                      </button>
                      <button
                        onClick={() => handleEdit(poll)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(poll._id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </motion.div>
      </div>

      {/* Create/Edit Poll Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingPoll ? 'Edit Poll' : 'Create New Poll'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Poll Title *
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

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Poll Options *
                </label>
                {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 mb-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="flex-1 input-field"
                      placeholder={`Option ${index + 1}`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FaTimesCircle />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="mt-2 text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center space-x-1"
                >
                  <FaPlus />
                  <span>Add Option</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Start Date *
                  </label>
                  <DatePicker
                    selected={formData.startDate}
                    onChange={(date) => setFormData({ ...formData, startDate: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    End Date *
                  </label>
                  <DatePicker
                    selected={formData.endDate}
                    onChange={(date) => setFormData({ ...formData, endDate: date })}
                    showTimeSelect
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Target Audience
                </label>
                <select
                  multiple
                  name="targetAudience"
                  value={formData.targetAudience}
                  onChange={handleTargetAudienceChange}
                  className="input-field h-24"
                >
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="teachers">Teachers</option>
                  <option value="parents">Parents</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isMultipleChoice"
                    checked={formData.isMultipleChoice}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    Allow multiple choices
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="allowAnonymous"
                    checked={formData.allowAnonymous}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                    Allow anonymous voting
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {editingPoll ? 'Update Poll' : 'Create Poll'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Poll Results Modal */}
      {showResultsModal && selectedPoll && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Poll Results: {selectedPoll.title}
            </h2>

            <div className="space-y-6">
              {/* Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Votes</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedPoll.totalVotes || 0}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Voters</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedPoll.voters?.length || 0}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Options</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedPoll.options?.length || 0}
                  </p>
                </div>
              </div>

              {/* Results */}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Vote Distribution</h3>
                <div className="space-y-3">
                  {selectedPoll.options.map((option, index) => {
                    const percentage = selectedPoll.totalVotes > 0
                      ? ((option.votes || 0) / selectedPoll.totalVotes * 100).toFixed(1)
                      : 0
                   return (
                   <div key={index}>
                    <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-700 dark:text-gray-300">{option.text}</span>
                        <span className='font-medium text-gray-900 dark:text-white'>
                            {option.votes || 0} votes ({percentage}%)
                            </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                                />
                                </div>
                                </div>
                   )
                })}
                </div>
                </div>

{/* Voters List */}
{selectedPoll.voters?.length > 0 && (
<div>
<h3 className="font-semibold text-gray-900 dark:text-white mb-3">Recent Voters</h3>
<div className="space-y-2 max-h-40 overflow-y-auto">
{selectedPoll.voters.slice(0, 10).map((voter, index) => (
<div key={index} className="flex items-center justify-between text-sm bg-gray-50 dark:bg-gray-700 p-2 rounded">
<span className="text-gray-700 dark:text-gray-300">
{voter.user?.name || 'Anonymous'}
</span>
<span className="text-gray-500 dark:text-gray-400">
{formatDate(voter.votedAt, 'DD MMM, hh:mm A')}
</span>
</div>
))}
</div>
</div>
)}
<div className="flex justify-end pt-4">
<button
onClick={() => {
  setShowResultsModal(false);
  setSelectedPoll(null);
}}
className="btn-secondary"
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
export default AdminPolls