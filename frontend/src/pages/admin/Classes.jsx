import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaBook, 
  FaSearch, 
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaClock
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { branches } from '../../data/branches'

const AdminClasses = () => {
  const [classes, setClasses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedClass, setSelectedClass] = useState(null)
  const [filters, setFilters] = useState({
    branch: '',
    semester: '',
    search: ''
  })
  const [formData, setFormData] = useState({
    name: '',
    branch: '',
    semester: '',
    section: '',
    academicYear: new Date().getFullYear().toString()
  })
  const [assignData, setAssignData] = useState({
    teacherId: '',
    subject: ''
  })

  useEffect(() => {
    fetchData()
  }, [filters])

  const fetchData = async () => {
    setLoading(true)
    try {
      const classesRes = await adminAPI.getClasses(filters)
      setClasses(classesRes.data.classes || [])
      try {
        const teachersRes = await adminAPI.getTeachers()
        setTeachers(teachersRes.data.teachers || [])
      } catch (_) {
        setTeachers([])
      }
    } catch (error) {
      setClasses([])
      toast.error(error.response?.data?.message || 'Failed to fetch classes')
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

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await adminAPI.createClass(formData)
      toast.success('Class created successfully')
      setShowModal(false)
      setFormData({
        name: '',
        branch: '',
        semester: '',
        section: '',
        academicYear: new Date().getFullYear().toString()
      })
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create class')
    }
  }

  const handleAssignTeacher = async (e) => {
    e.preventDefault()
    try {
      await adminAPI.assignTeacher({
        classId: selectedClass._id,
        teacherId: assignData.teacherId,
        subject: assignData.subject
      })
      toast.success('Teacher assigned successfully')
      setShowAssignModal(false)
      setSelectedClass(null)
      setAssignData({ teacherId: '', subject: '' })
      fetchData()
    } catch (error) {
      toast.error('Failed to assign teacher')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        await adminAPI.deleteClass(id)
        toast.success('Class deleted successfully')
        fetchData()
      } catch (error) {
        toast.error('Failed to delete class')
      }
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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Class Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage classes, assign teachers, and track student enrollment
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create Class</span>
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                placeholder="Search classes..."
                value={filters.search}
                onChange={handleFilterChange}
                className="input-field pl-10"
              />
            </div>
            <select
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Branches</option>
              {branches.map(b => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
            <select
              name="semester"
              value={filters.semester}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Semesters</option>
              {[1,2,3,4,5,6,7,8].map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
            <button
              onClick={() => setFilters({ branch: '', semester: '', search: '' })}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Classes Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading ? (
            <div className="col-span-full py-20">
              <LoadingSpinner />
            </div>
          ) : (
            classes.map((cls, index) => (
              <motion.div
                key={cls._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                        <FaBook className="text-2xl text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {cls.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {cls.branch} • Sem {cls.semester} {cls.section && `• ${cls.section}`}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge-success">
                      {cls.academicYear}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center space-x-1">
                        <FaUserGraduate />
                        <span>Students:</span>
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {cls.students?.length || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center space-x-1">
                        <FaChalkboardTeacher />
                        <span>Class Teacher:</span>
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {cls.classTeacher?.name || 'Not Assigned'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center space-x-1">
                        <FaClock />
                        <span>Subjects:</span>
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {cls.subjects?.length || 0}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedClass(cls)
                        setShowAssignModal(true)
                      }}
                      className="flex-1 px-3 py-2 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors text-sm font-medium"
                    >
                      Assign Teacher
                    </button>
                    <button
                      onClick={() => handleDelete(cls._id)}
                      className="px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                    >
                      <FaTrash />
                    </button>
                    <Link
                      to={`/admin/classes/${cls._id}`}
                      className="px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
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

      {/* Create Class Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Create New Class
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Class Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Computer Science Sem 3 A"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Branch *
                </label>
                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Branch</option>
                  {branches.map(b => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Semester *
                </label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Semester</option>
                  {[1,2,3,4,5,6,7,8].map(s => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Section
                </label>
                <input
                  type="text"
                  name="section"
                  value={formData.section}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., A, B, C"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Academic Year *
                </label>
                <input
                  type="text"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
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
                  Create Class
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Assign Teacher Modal */}
      {showAssignModal && selectedClass && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Assign Teacher to {selectedClass.name}
            </h2>
            <form onSubmit={handleAssignTeacher} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Teacher *
                </label>
                <select
                  name="teacherId"
                  value={assignData.teacherId}
                  onChange={(e) => setAssignData({ ...assignData, teacherId: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select Teacher</option>
                  {teachers.map(teacher => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name} - {teacher.employeeId}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject (Optional)
                </label>
                <input
                  type="text"
                  name="subject"
                  value={assignData.subject}
                  onChange={(e) => setAssignData({ ...assignData, subject: e.target.value })}
                  className="input-field"
                  placeholder="Leave empty for Class Teacher"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAssignModal(false)
                    setSelectedClass(null)
                    setAssignData({ teacherId: '', subject: '' })
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  Assign
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminClasses
