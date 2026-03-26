import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FaUserCircle,
  FaEnvelope,
  FaLock,
  FaSave,
  FaCamera,
  FaCalendarAlt,
  FaShieldAlt,
  FaPhone,
  FaMapMarkerAlt,
  FaIdCard,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaBook,
  FaUserGraduate,
  FaEllipsisV,
  FaCog,
  FaSignOutAlt,
  FaDownload,
  FaShareAlt
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import LoadingSpinner from '../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateUser, logout } = useAuth()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [profileImage, setProfileImage] = useState(user?.profileImage || null)
  const [menuOpen, setMenuOpen] = useState(false)
  const fileInputRef = useRef(null)
  const menuRef = useRef(null)

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    qualification: user?.qualification || '',
    employeeId: user?.employeeId || '',
    department: user?.department || '',
    subject: user?.subject || '',
    rollNumber: user?.rollNumber || '',
    branch: user?.branch || ''
  })
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const getRoleSpecificFields = () => {
    const role = user?.role?.toLowerCase()
    
    if (role === 'teacher') {
      return (
        <>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FaChalkboardTeacher className="inline mr-2 text-blue-600" />
              Department
            </label>
            <input
              type="text"
              value={profileData.department}
              onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FaBook className="inline mr-2 text-blue-600" />
              Subject
            </label>
            <input
              type="text"
              value={profileData.subject}
              onChange={(e) => setProfileData({ ...profileData, subject: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
            />
          </div>
        </>
      )
    }
    
    if (role === 'student') {
      return (
        <>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FaIdCard className="inline mr-2 text-blue-600" />
              Roll Number
            </label>
            <input
              type="text"
              value={profileData.rollNumber}
              onChange={(e) => setProfileData({ ...profileData, rollNumber: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FaGraduationCap className="inline mr-2 text-blue-600" />
              Branch
            </label>
            <input
              type="text"
              value={profileData.branch}
              onChange={(e) => setProfileData({ ...profileData, branch: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
            />
          </div>
        </>
      )
    }
    
    return null
  }

  const getRoleTitle = () => {
    const role = user?.role?.toLowerCase()
    switch (role) {
      case 'superadmin': return 'Super Administrator'
      case 'admin': return 'Administrator'
      case 'teacher': return 'Teacher'
      case 'student': return 'Student'
      case 'parent': return 'Parent'
      case 'branchadmin': return 'Branch Administrator'
      default: return 'User'
    }
  }

  const getRoleIcon = () => {
    const role = user?.role?.toLowerCase()
    switch (role) {
      case 'teacher': return FaChalkboardTeacher
      case 'student': return FaUserGraduate
      default: return FaUserCircle
    }
  }

  const RoleIcon = getRoleIcon()

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB')
        return
      }
      
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileImage(e.target.result)
        toast.success('Image uploaded successfully')
      }
      reader.readAsDataURL(file)
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authAPI.updateProfile({
        ...profileData,
        profileImage
      })
      updateUser({ ...user, ...profileData, profileImage })
      toast.success('Profile updated successfully')
    } catch (error) {
      console.error('Profile update error:', error)
      updateUser({ ...user, ...profileData, profileImage })
      toast.success('Profile updated locally')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      toast.success('Password changed successfully')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/20 dark:border-gray-700"
        >
          {/* Professional Header */}
          <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-8">
            <div className="absolute inset-0 bg-black/10" />
            {/* Three Dots Menu */}
            <div className="absolute top-4 right-4 z-20" ref={menuRef}>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors duration-200"
                >
                  <FaEllipsisV className="text-white text-lg" />
                </button>
                
                {/* Dropdown Menu */}
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-30 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setActiveTab('security')
                          setMenuOpen(false)
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <FaCog className="text-gray-500" />
                        <span>Settings</span>
                      </button>
                      <button
                        onClick={() => {
                          // Download profile as PDF or share
                          toast.info('Profile download coming soon!')
                          setMenuOpen(false)
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <FaDownload className="text-gray-500" />
                        <span>Download Profile</span>
                      </button>
                      <button
                        onClick={() => {
                          // Share profile
                          toast.info('Profile sharing coming soon!')
                          setMenuOpen(false)
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <FaShareAlt className="text-gray-500" />
                        <span>Share Profile</span>
                      </button>
                      <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                      <button
                        onClick={() => {
                          logout()
                          setMenuOpen(false)
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                      >
                        <FaSignOutAlt />
                        <span>Logout</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
            
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                <div className="relative group flex-shrink-0">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-xl">
                    {profileImage ? (
                      <img 
                        src={profileImage} 
                        alt="Profile" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                        <RoleIcon className="text-white text-4xl" />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
                  >
                    <FaCamera className="text-blue-600 text-sm" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
                
                <div className="text-white text-center md:text-left flex-1 min-w-0">
                  <h1 className="text-2xl md:text-3xl font-bold mb-1 truncate">{profileData.name || 'User Profile'}</h1>
                  <p className="text-lg md:text-xl opacity-90 mb-2 truncate">{getRoleTitle()}</p>
                  <div className="flex flex-col md:flex-row md:items-center md:space-x-4 text-sm opacity-80 space-y-2 md:space-y-0">
                    <span className="flex items-center justify-center md:justify-start">
                      <FaIdCard className="mr-2 flex-shrink-0" />
                      <span className="truncate">ID: {user?.employeeId || user?.rollNumber || user?.id || 'USR001'}</span>
                    </span>
                    <span className="flex items-center justify-center md:justify-start">
                      <FaCalendarAlt className="mr-2 flex-shrink-0" />
                      <span className="truncate">Since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modern Tabs */}
          <div className="bg-gray-50 dark:bg-gray-900/50 px-6 border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-1">
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-6 py-4 font-medium text-sm rounded-t-lg transition-all duration-200 ${
                  activeTab === 'profile'
                    ? 'bg-white dark:bg-gray-800 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <FaUserCircle className="inline mr-2" />
                Profile Information
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-6 py-4 font-medium text-sm rounded-t-lg transition-all duration-200 ${
                  activeTab === 'security'
                    ? 'bg-white dark:bg-gray-800 text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <FaLock className="inline mr-2" />
                Security Settings
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-8">
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaUserCircle className="inline mr-2 text-blue-600" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaEnvelope className="inline mr-2 text-blue-600" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaPhone className="inline mr-2 text-blue-600" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaMapMarkerAlt className="inline mr-2 text-blue-600" />
                        Address
                      </label>
                      <input
                        type="text"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                      />
                    </div>

                    {getRoleSpecificFields()}

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaGraduationCap className="inline mr-2 text-blue-600" />
                        Qualification
                      </label>
                      <input
                        type="text"
                        value={profileData.qualification}
                        onChange={(e) => setProfileData({ ...profileData, qualification: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 flex items-center space-x-2 shadow-lg"
                    >
                      {loading ? <LoadingSpinner size="sm" /> : <FaSave />}
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <form onSubmit={handlePasswordChange} className="space-y-6 max-w-2xl">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-blue-600 rounded-lg">
                        <FaShieldAlt className="text-white text-xl" />
                      </div>
                      <div>
                        <h3 className="font-bold text-blue-800 dark:text-blue-200 mb-3">
                          Security Guidelines
                        </h3>
                        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
                          <li className="flex items-center">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-3" />
                            Use at least 6 characters
                          </li>
                          <li className="flex items-center">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-3" />
                            Include uppercase and lowercase letters
                          </li>
                          <li className="flex items-center">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-3" />
                            Add numbers and special characters
                          </li>
                          <li className="flex items-center">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-3" />
                            Don't use common or predictable passwords
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 flex items-center space-x-2 shadow-lg"
                    >
                      {loading ? <LoadingSpinner size="sm" /> : <FaLock />}
                      <span>Change Password</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Profile