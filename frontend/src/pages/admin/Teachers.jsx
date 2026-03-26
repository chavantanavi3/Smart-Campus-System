import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaUserTie, 
  FaSearch, 
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaEnvelope,
  FaPhone,
  FaChalkboardTeacher
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminTeachers = () => {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState(null)
  const [classes, setClasses] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    department: ''
  })
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    employeeId: '',
    branch: '',
    classId: '',
    qualification: '',
    experience: '',
    specialization: '',
    phone: '',
    address: ''
  })

  useEffect(() => {
    fetchTeachers()
  }, [filters])

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getTeachers(filters)
      setTeachers(data.teachers)
    } catch (error) {
      toast.error('Failed to fetch teachers')
    } finally {
      setLoading(false)
    }
  }

  const fetchClasses = async () => {
    try {
      const { data } = await adminAPI.getClasses({ limit: 500 })
      setClasses(data.classes || [])
    } catch {
      setClasses([])
    }
  }

  const branchOptions = Array.from(new Set(classes.map((cls) => cls.branch))).sort()
  const classOptions = classes.filter((cls) =>
    formData.branch ? cls.branch === formData.branch : true
  )

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    if (name === 'branch') {
      setFormData({
        ...formData,
        branch: value,
        classId: ''
      })
      return
    }
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingTeacher) {
        await adminAPI.updateTeacher(editingTeacher._id, formData)
        toast.success('Teacher updated successfully')
      } else {
        await adminAPI.createTeacher(formData)
        toast.success('Teacher added successfully')
      }
      setShowModal(false)
      setEditingTeacher(null)
      setFormData({
        name: '',
        email: '',
        password: '',
        employeeId: '',
        branch: '',
        classId: '',
        qualification: '',
        experience: '',
        specialization: '',
        phone: '',
        address: ''
      })
      fetchTeachers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher)
    setFormData({
      name: teacher.name,
      email: teacher.email,
      password: '',
      employeeId: teacher.employeeId,
      branch: teacher.branch || '',
      classId: teacher.classId || '',
      qualification: teacher.qualification || '',
      experience: teacher.experience || '',
      specialization: teacher.specialization || '',
      phone: teacher.phone || '',
      address: teacher.address || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await adminAPI.deleteTeacher(id)
        toast.success('Teacher deleted successfully')
        fetchTeachers()
      } catch (error) {
        toast.error('Failed to delete teacher')
      }
    }
  }

  const handleExport = () => {
    const csv = [
      ['Name', 'Email', 'Employee ID', 'Qualification', 'Experience', 'Specialization', 'Branch', 'Class', 'Phone'],
      ...teachers.map(t => [t.name, t.email, t.employeeId, t.qualification, t.experience, t.specialization, t.branch || '', t.classId?.name || '', t.phone])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `teachers_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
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
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage all teachers, add new ones, or update existing records
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <button
                onClick={handleExport}
                className="btn-secondary flex items-center space-x-2"
              >
                <FaDownload />
                <span>Export</span>
              </button>
              <button
                onClick={() => {
                  setEditingTeacher(null)
                  setFormData({
                    name: '',
                    email: '',
                    password: '',
                    employeeId: '',
                    branch: '',
                    classId: '',
                    qualification: '',
                    experience: '',
                    specialization: '',
                    phone: '',
                    address: ''
                  })
                  setShowModal(true)
                }}
                className="btn-primary flex items-center space-x-2"
              >
                <FaPlus />
                <span>Add Teacher</span>
              </button>
            </div>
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
                placeholder="Search teachers..."
                value={filters.search}
                onChange={handleFilterChange}
                className="input-field pl-10"
              />
            </div>
            <select
              name="department"
              value={filters.department}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Departments</option>
              <option value="CSE">Computer Science</option>
              <option value="IT">Information Technology</option>
              <option value="ECE">Electronics</option>
              <option value="EE">Electrical</option>
              <option value="ME">Mechanical</option>
              <option value="CE">Civil</option>
            </select>
            <button
              onClick={() => setFilters({ search: '', department: '' })}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Teachers Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          {loading ? (
            <div className="py-20">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="table-header">Teacher</th>
                    <th className="table-header">Employee ID</th>
                    <th className="table-header">Qualification</th>
                    <th className="table-header">Experience</th>
                    <th className="table-header">Specialization</th>
                    <th className="table-header">Branch</th>
                    <th className="table-header">Class</th>
                    <th className="table-header">Contact</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {teachers.map((teacher) => (
                    <tr key={teacher._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                            {teacher.profilePhoto ? (
                              <img src={teacher.profilePhoto} alt={teacher.name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <FaUserTie className="text-primary-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{teacher.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{teacher.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">{teacher.employeeId}</td>
                      <td className="table-cell">{teacher.qualification || 'N/A'}</td>
                      <td className="table-cell">{teacher.experience ? `${teacher.experience} years` : 'N/A'}</td>
                      <td className="table-cell">{teacher.specialization || 'N/A'}</td>
                      <td className="table-cell">{teacher.branch || 'N/A'}</td>
                      <td className="table-cell">{teacher.classId?.name || 'N/A'}</td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <a href={`mailto:${teacher.email}`} className="text-primary-600 hover:text-primary-700">
                            <FaEnvelope />
                          </a>
                          {teacher.phone && (
                            <a href={`tel:${teacher.phone}`} className="text-primary-600 hover:text-primary-700">
                              <FaPhone />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(teacher)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(teacher._id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <FaTrash />
                          </button>
                          <Link
                            to={`/admin/teachers/${teacher._id}`}
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            <FaEye />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {teachers.length === 0 && (
                <div className="text-center py-12">
                  <FaUserTie className="text-6xl text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No teachers found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try adjusting your filters or add a new teacher
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {!editingTeacher && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="input-field"
                      required={!editingTeacher}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Employee ID *
                  </label>
                  <input
                    type="text"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    className="input-field"
                    required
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
                    <option value="">Select branch</option>
                    {branchOptions.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Class *
                  </label>
                  <select
                    name="classId"
                    value={formData.classId}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select class</option>
                    {classOptions.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.name} (Sem {cls.semester}{cls.section ? ` - ${cls.section}` : ''})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Qualification
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., M.Tech, Ph.D"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Experience (years)
                  </label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows="2"
                    className="input-field"
                  />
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
                  {editingTeacher ? 'Update Teacher' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminTeachers
