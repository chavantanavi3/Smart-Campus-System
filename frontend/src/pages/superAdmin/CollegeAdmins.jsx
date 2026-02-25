import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUniversity, 
  FaUserShield, 
  FaPlus,
  FaEnvelope,
  FaBuilding,
  FaUsers,
  FaKey
} from 'react-icons/fa'
import { superAdminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const CollegeAdmins = () => {
  const [admins, setAdmins] = useState([])
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [adminsRes, collegesRes] = await Promise.all([
        superAdminAPI.getCollegeAdmins(),
        superAdminAPI.getColleges()
      ])
      setAdmins(adminsRes.data.admins)
      setColleges(collegesRes.data.colleges)
    } catch (error) {
      toast.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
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
      const { data } = await superAdminAPI.createCollegeAdmin(formData)
      toast.success(`Admin created for ${data.admin.college}`)
      setShowModal(false)
      setFormData({ name: '', email: '', password: '', college: '' })
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create admin')
    }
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
              <FaUniversity className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  College Admin Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Create and manage administrators for each college
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaPlus />
              <span>Create College Admin</span>
            </button>
          </div>
        </motion.div>

        {/* Colleges Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8"
        >
          {colleges.map((college, index) => (
            <div key={college.name} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 text-center">
              <FaBuilding className="text-2xl text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900 dark:text-white text-sm">{college.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {college.adminCount} Admin{college.adminCount !== 1 ? 's' : ''}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Admins List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              College Administrators
            </h2>
          </div>

          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {admins.map((admin, index) => (
              <div key={admin._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                      <FaUserShield className="text-2xl text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {admin.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                        <FaEnvelope className="mr-1" size={12} />
                        {admin.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 md:mt-0 flex items-center space-x-4">
                    <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/20 text-primary-600 rounded-full text-sm font-medium">
                      {admin.college}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Created: {new Date(admin.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Create Admin Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Create College Admin
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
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
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  College *
                </label>
                <select
                  name="college"
                  value={formData.college}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="">Select College</option>
                  {colleges.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200 flex items-start">
                  <FaKey className="mr-2 mt-0.5" />
                  <span>
                    The new admin will receive an email with login credentials. 
                    They can only manage {formData.college || 'their assigned'} college.
                  </span>
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Create Admin
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default CollegeAdmins