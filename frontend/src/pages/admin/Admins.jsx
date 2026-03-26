import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUserShield, 
  FaPlus,
  FaEdit,
  FaTrash,
  FaEnvelope,
  FaBuilding,
  FaUserPlus,
  FaCodeBranch
} from 'react-icons/fa'
import { adminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { colleges } from '../../data/colleges'

const AdminAdmins = () => {
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: 'COEP'
  })
  const [branchName, setBranchName] = useState('')
  const [branches, setBranches] = useState([])
  const [inviteData, setInviteData] = useState({
    email: '',
    role: 'branchAdmin',
    branchName: '',
    customMessage: ''
  })
  const [bulkFile, setBulkFile] = useState(null)
  const [bulkRole, setBulkRole] = useState('')
  const [bulkMessage, setBulkMessage] = useState('')
  const [bulkLoading, setBulkLoading] = useState(false)
  const [bulkSummary, setBulkSummary] = useState(null)
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
  const isSuperadmin = currentUser?.role === 'superadmin'

  useEffect(() => {
    fetchAdmins()
    fetchBranches()
  }, [])

  const fetchAdmins = async () => {
    try {
      const { data } = await adminAPI.getAdmins()
      setAdmins(data.admins)
    } catch (error) {
      toast.error('Failed to fetch admins')
    } finally {
      setLoading(false)
    }
  }

  const fetchBranches = async () => {
    try {
      const { data } = await adminAPI.getBranches()
      setBranches(data.branches || [])
    } catch (error) {
      setBranches([])
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleInviteInputChange = (e) => {
    setInviteData({
      ...inviteData,
      [e.target.name]: e.target.value
    })
  }

  const handleCreateBranch = async (e) => {
    e.preventDefault()
    if (!branchName.trim()) return

    try {
      await adminAPI.createBranch({ name: branchName.trim() })
      toast.success('Branch created successfully')
      setBranchName('')
      fetchBranches()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create branch')
    }
  }

  const handleInviteSubmit = async (e) => {
    e.preventDefault()
    try {
      const { data } = await adminAPI.inviteUser(inviteData)
      if (data?.warning || data?.data?.emailStatus === 'failed') {
        toast.error(data.warning || 'Invitation created but email not sent. Check SMTP config.')
      } else {
        toast.success('Invitation email sent successfully')
      }
      setInviteData({ email: '', role: 'branchAdmin', branchName: '', customMessage: '' })
      fetchBranches()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send invitation')
    }
  }

  const handleBulkInviteSubmit = async (e) => {
    e.preventDefault()
    if (!bulkFile) {
      toast.error('Please select CSV/Excel file')
      return
    }
    setBulkLoading(true)
    setBulkSummary(null)
    try {
      const formData = new FormData()
      formData.append('file', bulkFile)
      if (bulkRole) formData.append('role', bulkRole)
      if (bulkMessage.trim()) formData.append('customMessage', bulkMessage.trim())
      const { data } = await adminAPI.inviteUsersBulk(formData)
      setBulkSummary(data.summary || null)
      if (data.summary?.emailFailed) {
        toast.error(`Bulk invite done, but ${data.summary.emailFailed} emails failed`)
      } else {
        toast.success(`Bulk invite complete. Sent: ${data.summary?.sent || 0}`)
      }
      setBulkFile(null)
      setBulkRole('')
      setBulkMessage('')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Bulk invite failed')
    } finally {
      setBulkLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingAdmin) {
        await adminAPI.updateAdmin(editingAdmin._id, formData)
        toast.success('Admin updated successfully')
      } else {
        await adminAPI.createAdmin(formData)
        toast.success('Admin created successfully')
      }
      setShowModal(false)
      setEditingAdmin(null)
      setFormData({ name: '', email: '', password: '', college: 'COEP' })
      fetchAdmins()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (admin) => {
    setEditingAdmin(admin)
    setFormData({
      name: admin.name,
      email: admin.email,
      password: '',
      college: admin.college
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        await adminAPI.deleteAdmin(id)
        toast.success('Admin deleted successfully')
        fetchAdmins()
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete admin')
      }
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
              <FaUserShield className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Admin Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Create and manage administrator accounts
                </p>
              </div>
            </div>
            {isSuperadmin && (
              <button
                onClick={() => {
                  setEditingAdmin(null)
                  setFormData({ name: '', email: '', password: '', college: 'COEP' })
                  setShowModal(true)
                }}
                className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
              >
                <FaUserPlus />
                <span>Add Admin</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8"
        >
          <div className="flex items-start space-x-3">
            <FaUserShield className="text-blue-600 text-xl mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-1">
                About Admin Accounts
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Admin accounts have full access to manage all aspects of the system. 
                Only existing admins can create new admin accounts. The first admin 
                must be created using the command line script.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <FaCodeBranch className="text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create Branch</h3>
            </div>
            <form onSubmit={handleCreateBranch} className="space-y-3">
              <input
                type="text"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="Branch Name"
                className="input-field"
                required
              />
              <button type="submit" className="btn-primary w-full">Create Branch</button>
            </form>
            <div className="mt-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Existing Branches</p>
              <div className="flex flex-wrap gap-2">
                {branches.map((branch) => (
                  <span key={branch._id} className="badge badge-info">{branch.name}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Invite Branch Users</h3>
            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <input
                type="email"
                name="email"
                value={inviteData.email}
                onChange={handleInviteInputChange}
                placeholder="Email"
                className="input-field"
                required
              />
              <select name="role" value={inviteData.role} onChange={handleInviteInputChange} className="input-field">
                <option value="branchAdmin">Branch Admin</option>
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
                <option value="parent">Parent</option>
              </select>
              <input
                type="text"
                name="branchName"
                value={inviteData.branchName}
                onChange={handleInviteInputChange}
                placeholder="Branch Name"
                className="input-field"
                required
              />
              <textarea
                name="customMessage"
                value={inviteData.customMessage}
                onChange={handleInviteInputChange}
                rows="2"
                placeholder="Optional custom message"
                className="input-field"
              />
              <button type="submit" className="btn-primary w-full">Send Invitation</button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Bulk Invite (CSV/Excel)</h4>
              <form onSubmit={handleBulkInviteSubmit} className="space-y-3">
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  className="input-field"
                  required
                />
                <select value={bulkRole} onChange={(e) => setBulkRole(e.target.value)} className="input-field">
                  <option value="">Role from file (recommended)</option>
                  <option value="branchAdmin">All Branch Admin</option>
                  <option value="teacher">All Teacher</option>
                  <option value="student">All Student</option>
                  <option value="parent">All Parent</option>
                </select>
                <textarea
                  value={bulkMessage}
                  onChange={(e) => setBulkMessage(e.target.value)}
                  rows="2"
                  placeholder="Optional custom message for all"
                  className="input-field"
                />
                <button type="submit" disabled={bulkLoading} className="btn-primary w-full">
                  {bulkLoading ? 'Processing...' : 'Upload & Send Invitations'}
                </button>
              </form>
              {bulkSummary && (
                <div className="mt-3 text-sm text-gray-700 dark:text-gray-300">
                  Total: {bulkSummary.total} | Sent: {bulkSummary.sent} | Failed: {bulkSummary.failed}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Admins Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {admins.map((admin, index) => (
            <motion.div
              key={admin._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold text-primary-600">
                      {admin.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {admin.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {admin.role}
                    </p>
                  </div>
                </div>
                <span className={`badge ${admin.isActive ? 'badge-success' : 'badge-danger'}`}>
                  {admin.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <FaEnvelope className="mr-2" />
                  <span>{admin.email}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <FaBuilding className="mr-2" />
                  <span>{admin.college}</span>
                </div>
              </div>

              {isSuperadmin && (
                <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => handleEdit(admin)}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    title="Edit Admin"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(admin._id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Admin"
                    disabled={admin._id === currentUser?._id}
                  >
                    <FaTrash />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Create/Edit Admin Modal */}
      {showModal && isSuperadmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingAdmin ? 'Edit Admin' : 'Create New Admin'}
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
                  disabled={editingAdmin}
                />
              </div>

              {!editingAdmin && (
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
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Minimum 6 characters
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  College
                </label>
                <select
                  name="college"
                  value={formData.college}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  {colleges.map(college => (
                    <option key={college.value} value={college.value}>
                      {college.label}
                    </option>
                  ))}
                </select>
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
                  {editingAdmin ? 'Update Admin' : 'Create Admin'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminAdmins
