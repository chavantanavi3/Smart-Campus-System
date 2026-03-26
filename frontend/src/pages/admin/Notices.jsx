import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  FaBell, 
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaCalendarAlt,
  FaUser,
  FaExclamationTriangle,
  FaPaperclip
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, timeAgo } from '../../utils/helpers'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'


const AdminNotices = () => {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNotice, setEditingNotice] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    targetAudience: ['all'],
    targetBranches: [],
    targetSemesters: [],
    isImportant: false,
    attachments: []
  })

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getNotices()
      setNotices(data.notices)
    } catch (error) {
      toast.error('Failed to fetch notices')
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
    try {
      if (editingNotice) {
        await adminAPI.updateNotice(editingNotice._id, formData)
        toast.success('Notice updated successfully')
      } else {
        await adminAPI.createNotice(formData)
        toast.success('Notice created successfully')
      }
      setShowModal(false)
      setEditingNotice(null)
      setFormData({
        title: '',
        content: '',
        category: 'general',
        targetAudience: ['all'],
        targetBranches: [],
        targetSemesters: [],
        isImportant: false,
        attachments: []
      })
      fetchNotices()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (notice) => {
    setEditingNotice(notice)
    setFormData({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      targetAudience: notice.targetAudience?.filter((audience) => audience !== 'admin') || ['all'],
      targetBranches: notice.targetBranches || [],
      targetSemesters: notice.targetSemesters || [],
      isImportant: notice.isImportant,
      attachments: notice.attachments || []
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      try {
        await adminAPI.deleteNotice(id)
        toast.success('Notice deleted successfully')
        fetchNotices()
      } catch (error) {
        toast.error('Failed to delete notice')
      }
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      academic: { bg: 'bg-blue-100', icon: 'text-blue-600', dark: 'dark:bg-blue-900', badge: 'badge-blue' },
      event: { bg: 'bg-green-100', icon: 'text-green-600', dark: 'dark:bg-green-900', badge: 'badge-green' },
      exam: { bg: 'bg-purple-100', icon: 'text-purple-600', dark: 'dark:bg-purple-900', badge: 'badge-purple' },
      holiday: { bg: 'bg-yellow-100', icon: 'text-yellow-600', dark: 'dark:bg-yellow-900', badge: 'badge-yellow' },
      emergency: { bg: 'bg-red-100', icon: 'text-red-600', dark: 'dark:bg-red-900', badge: 'badge-red' },
      general: { bg: 'bg-gray-100', icon: 'text-gray-600', dark: 'dark:bg-gray-900', badge: 'badge-info' }
    }
    return colors[category] || colors['general']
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
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Notice Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Create and manage notices for students, teachers, and parents
              </p>
            </div>
            <button
              onClick={() => {
                setEditingNotice(null)
                setFormData({
                  title: '',
                  content: '',
                  category: 'general',
                  targetAudience: ['all'],
                  targetBranches: [],
                  targetSemesters: [],
                  isImportant: false,
                  attachments: []
                })
                setShowModal(true)
              }}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create Notice</span>
            </button>
          </div>
        </motion.div>

        {/* Notices Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {loading ? (
            <div className="col-span-full py-20">
              <LoadingSpinner />
            </div>
          ) : (
            notices.map((notice, index) => (
              <motion.div
                key={notice._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all ${
                  notice.isImportant ? 'border-l-4 border-red-500' : ''
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 ${getCategoryColor(notice.category).bg} ${getCategoryColor(notice.category).dark} rounded-lg flex items-center justify-center`}>
                        <FaBell className={getCategoryColor(notice.category).icon} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {notice.title}
                        </h3>
                        <span className={`badge ${getCategoryColor(notice.category).badge}`}>
                          {notice.category}
                        </span>
                      </div>
                    </div>
                    {notice.isImportant && (
                      <FaExclamationTriangle className="text-red-500" />
                    )}
                  </div>

                  <div 
                    className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3"
                    dangerouslySetInnerHTML={{ __html: notice.content }}
                  />

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaUser className="mr-2" />
                      <span>Posted by: {notice.createdBy?.name}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaCalendarAlt className="mr-2" />
                      <span>{formatDate(notice.createdAt)} ({timeAgo(notice.createdAt)})</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <FaEye className="mr-2" />
                      <span>{notice.views || 0} views</span>
                    </div>
                    {notice.attachments?.length > 0 && (
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <FaPaperclip className="mr-2" />
                        <span>{notice.attachments.length} attachments</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Audience:
                    </span>
                    {notice.targetAudience.map(audience => (
                      <span key={audience} className="badge badge-info">
                        {audience}
                      </span>
                    ))}
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => handleEdit(notice)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(notice._id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FaTrash />
                    </button>
                    <Link
                      to={`/admin/notices/${notice._id}`}
                      className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <FaEye />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      {/* Create/Edit Notice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingNotice ? 'Edit Notice' : 'Create New Notice'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title *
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
                  Content *
                </label>
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(content) => setFormData({ ...formData, content })}
                  className="bg-white dark:bg-gray-700 rounded-lg"
                  modules={{
                    toolbar: [
                      [{ 'header': [1, 2, 3, false] }],
                      ['bold', 'italic', 'underline', 'strike'],
                      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                      ['link'],
                      ['clean']
                    ]
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="general">General</option>
                    <option value="academic">Academic</option>
                    <option value="event">Event</option>
                    <option value="exam">Exam</option>
                    <option value="holiday">Holiday</option>
                    <option value="emergency">Emergency</option>
                  </select>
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
                  </select>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isImportant"
                  checked={formData.isImportant}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Mark as Important
                </label>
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
                  {editingNotice ? 'Update Notice' : 'Create Notice'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminNotices
