import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaUniversity, 
  FaBuilding,
  FaUsers,
  FaUserShield,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaSearch,
  FaFilter,
  FaEye,
  FaChartLine,
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock,
  FaDownload,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaArrowUp,
  FaArrowDown,
  FaMapMarkerAlt,
  FaCalendarAlt
} from 'react-icons/fa'
import { superAdminAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatNumber } from '../../utils/helpers'
import {
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const AllColleges = () => {
  const [colleges, setColleges] = useState([])
  const [filteredColleges, setFilteredColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' })
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedCollege, setSelectedCollege] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetchColleges()
  }, [])

  useEffect(() => {
    filterAndSortColleges()
  }, [colleges, searchTerm, sortConfig, filterStatus])

  const fetchColleges = async () => {
    try {
      const { data } = await superAdminAPI.getColleges()
      setColleges(data.colleges)
      setFilteredColleges(data.colleges)
      
      // Calculate stats
      const totalStudents = data.colleges.reduce((acc, c) => acc + (c.students || 0), 0)
      const totalTeachers = data.colleges.reduce((acc, c) => acc + (c.teachers || 0), 0)
      const totalAdmins = data.colleges.reduce((acc, c) => acc + (c.adminCount || 0), 0)
      const activeColleges = data.colleges.filter(c => c.status === 'active').length
      
      setStats({
        totalColleges: data.colleges.length,
        totalStudents,
        totalTeachers,
        totalAdmins,
        activeColleges,
        inactiveColleges: data.colleges.length - activeColleges
      })
    } catch (error) {
      console.error('Failed to fetch colleges:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortColleges = () => {
    let filtered = [...colleges]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(college => 
        college.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        college.location?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(college => college.status === filterStatus)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortConfig.key]
      let bValue = b[sortConfig.key]

      // Handle numeric values
      if (sortConfig.key === 'students' || sortConfig.key === 'teachers' || 
          sortConfig.key === 'adminCount' || sortConfig.key === 'classes') {
        aValue = aValue || 0
        bValue = bValue || 0
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1
      }
      return 0
    })

    setFilteredColleges(filtered)
  }

  const requestSort = (key) => {
    let direction = 'asc'
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400" />
    return sortConfig.direction === 'asc' 
      ? <FaSortUp className="text-primary-600" /> 
      : <FaSortDown className="text-primary-600" />
  }

  const handleExport = () => {
    const csv = [
      ['College Name', 'Location', 'Status', 'Students', 'Teachers', 'Admins', 'Classes', 'Last Active'],
      ...filteredColleges.map(c => [
        c.name,
        c.location || 'N/A',
        c.status || 'active',
        c.students || 0,
        c.teachers || 0,
        c.adminCount || 0,
        c.classes || 0,
        c.lastActive ? new Date(c.lastActive).toLocaleDateString() : 'N/A'
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `colleges_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899']

  if (loading) return <LoadingSpinner fullScreen />

  // Prepare chart data
  const topColleges = [...filteredColleges]
    .sort((a, b) => (b.students || 0) - (a.students || 0))
    .slice(0, 10)
    .map(c => ({ name: c.name, students: c.students || 0 }))

  const statusData = [
    { name: 'Active', value: stats?.activeColleges || 0 },
    { name: 'Inactive', value: stats?.inactiveColleges || 0 }
  ]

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
              <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <FaUniversity className="text-2xl text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  All Colleges
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Manage and monitor all colleges in the system
                </p>
              </div>
            </div>
            <button
              onClick={handleExport}
              className="mt-4 md:mt-0 btn-secondary flex items-center space-x-2"
            >
              <FaDownload />
              <span>Export CSV</span>
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <FaBuilding className="text-2xl text-blue-600" />
              </div>
              <span className="text-blue-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalColleges || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Colleges</p>
            <div className="flex items-center mt-2 text-xs">
              <span className="text-green-600 flex items-center mr-3">
                <FaCheckCircle className="mr-1" /> {stats?.activeColleges || 0} Active
              </span>
              <span className="text-red-600 flex items-center">
                <FaExclamationTriangle className="mr-1" /> {stats?.inactiveColleges || 0} Inactive
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <FaUserGraduate className="text-2xl text-green-600" />
              </div>
              <span className="text-green-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalStudents || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Students</p>
            <p className="text-xs text-gray-500 mt-2">
              Avg {(stats?.totalStudents / stats?.totalColleges || 0).toFixed(0)} per college
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <FaChalkboardTeacher className="text-2xl text-purple-600" />
              </div>
              <span className="text-purple-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalTeachers || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Teachers</p>
            <p className="text-xs text-gray-500 mt-2">
              Student-Teacher Ratio: {(stats?.totalStudents / stats?.totalTeachers || 0).toFixed(1)}:1
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <FaUserShield className="text-2xl text-yellow-600" />
              </div>
              <span className="text-yellow-600 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              {formatNumber(stats?.totalAdmins || 0)}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">College Admins</p>
            <p className="text-xs text-gray-500 mt-2">
              {stats?.totalAdmins > 0 ? 'All colleges have admins' : 'Some colleges missing admins'}
            </p>
          </div>
        </motion.div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Top Colleges by Students */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Top 10 Colleges by Student Count
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topColleges} layout="vertical" margin={{ left: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={100} />
                  <Tooltip />
                  <Bar dataKey="students" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* College Status Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              College Status Distribution
            </h3>
            <div className="h-80 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search colleges by name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setSearchTerm('')
                  setFilterStatus('all')
                }}
                className="btn-secondary flex items-center justify-center space-x-2"
              >
                <FaFilter />
                <span>Clear Filters</span>
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {filteredColleges.length} colleges found
              </span>
            </div>
          </div>
        </motion.div>

        {/* Colleges Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th 
                    className="table-header cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => requestSort('name')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>College Name</span>
                      {getSortIcon('name')}
                    </div>
                  </th>
                  <th className="table-header">Location</th>
                  <th className="table-header">Status</th>
                  <th 
                    className="table-header cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => requestSort('students')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Students</span>
                      {getSortIcon('students')}
                    </div>
                  </th>
                  <th 
                    className="table-header cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => requestSort('teachers')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Teachers</span>
                      {getSortIcon('teachers')}
                    </div>
                  </th>
                  <th 
                    className="table-header cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => requestSort('adminCount')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Admins</span>
                      {getSortIcon('adminCount')}
                    </div>
                  </th>
                  <th 
                    className="table-header cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => requestSort('classes')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Classes</span>
                      {getSortIcon('classes')}
                    </div>
                  </th>
                  <th className="table-header">Last Active</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredColleges.map((college, index) => (
                  <motion.tr
                    key={college.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <td className="table-cell">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                          <FaBuilding className="text-primary-600" />
                        </div>
                        <span className="font-medium">{college.name}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-1">
                        <FaMapMarkerAlt className="text-gray-400" size={12} />
                        <span>{college.location || 'Pune'}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${
                        college.status === 'active' ? 'badge-success' : 'badge-danger'
                      }`}>
                        {college.status || 'active'}
                      </span>
                    </td>
                    <td className="table-cell font-medium">{formatNumber(college.students || 0)}</td>
                    <td className="table-cell">{formatNumber(college.teachers || 0)}</td>
                    <td className="table-cell">{college.adminCount || 0}</td>
                    <td className="table-cell">{formatNumber(college.classes || 0)}</td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-1">
                        <FaClock className="text-gray-400" size={12} />
                        <span className="text-sm">
                          {college.lastActive 
                            ? new Date(college.lastActive).toLocaleDateString()
                            : 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => {
                          setSelectedCollege(college)
                          setShowDetailsModal(true)
                        }}
                        className='p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors'
                        title='View Details'
                        >
                        <FaEye />
                        </button>
                        </td>
                        </motion.tr>
                        ))}
                        </tbody>
                        </table>
                        {filteredColleges.length=== 0 && (
<div className="text-center py-12">
<FaBuilding className="text-6x1 text-gray-400 mx-auto mb-4" />
<h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
No colleges found
</h3>
<p className="text-gray-600 dark:text-gray-400">
Try adjusting your search or filters
</p>
</div>
)}
</div>

{/* Table Footer */}

<div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
<p className="text-sm text-gray-700 dark:text-gray-300">
Showing <span className="font-medium">{filteredColleges.length}</span> of{''}
<span className="font-medium">{colleges.length}</span> colleges
</p>
<div className="flex space-x-2">
<button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm disabled: opacity-50">
Previous
</button>
<button className="px-3 py-1 bg-primary-600 text-white rounded-md text-sm">1</button>
<button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
2</button>
<button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
3</button>
<button className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm disabled: opacity-50">
Next</button>
</div>
</div>
</motion.div>

{/* Quick Stats Summary */}
<motion.div
initial={{ opacity: 0, y: 20}}
animate={{ opacity: 1, y: 0}}
transition={{ duration: 0.5, delay: 0.5}}
className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
<div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-x1 shadow-lg p-6 text-white">
<h3 className="text-lg font-semibold mb-2">Top Performing College</h3>
{filteredColleges.length > 0 && (
<>
<p className="text-2x1 font-bold mb-1">{filteredColleges [0]?.name}</p>
<p className="text-blue-100">
{filteredColleges [0]?.students || 0} Students {filteredColleges [0]?.teachers || 0} Teachers</p></>)}
</div>
<div className="bg-gradient-to-br from-green-500 to-green-600 rounded-x1 shadow-lg p-6 text-white">
<h3 className="text-lg font-semibold mb-2">Average Per College</h3>
<p className="text-2x1 font-bold mb-1">
{(stats?.totalStudents / stats?.totalColleges || 0).toFixed(0)} Students</p>
<p className="text-green-100">
{(stats?.totalTeachers / stats?.totalColleges || 0).toFixed(0)} Teachers</p>
</div>
<div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-x1 shadow-lg p-6 text-white">
<h3 className="text-lg font-semibold mb-2">Completion Rate</h3>
<p className="text-2x1 font-bold mb-1">
{((stats?.activeColleges / stats?.totalColleges)* 100 || 0).toFixed(1)}%</p>
<p className="text-purple-100">
(stats?.activeColleges) of {stats?.totalColleges} colleges active</p>
</div>
</motion.div>
</div>

{/* College Details Modal */}
{showDetailsModal && selectedCollege && (
<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
<motion.div
initial={{ scale: 0.9, opacity: 0 }}
animate={{ scale: 1, opacity: 1}}
className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2x1 w-full max-h-[90vh] overflow-y-auto">
<div className="flex items-center justify-between mb-4">
<div className="flex items-center space-x-3">
<div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-x1 flex items-center justify-center">
<FaBuilding className="text-2x1 text-primary-600" />
</div>
<h2 className="text-2x1 font-bold text-gray-900 dark:text-white">
{selectedCollege.name}
</h2>
</div>
<button
onClick={() => setShowDetailsModal(false)}
className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
<FaTimes size={24} />
</button>
</div>
<div className="space-y-6">

{/* College Info */}
<div className="grid grid-cols-2 gap-4">
<div className="bg-gray-50 dark:bg-gray-700 rounded-1g p-4">
<p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Location</p>
<p className="font-medium text-gray-900 dark:text-white flex items-center">
<FaMapMarkerAlt className="mr-2 text-primary-600" />
{selectedCollege.location || 'Pune, Maharashtra'}
</p>
</div>
<div className="bg-gray-50 dark:bg-gray-700 rounded-1g p-4">
<p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Status</p>
<p className="font-medium">
<span className={`badge ${selectedCollege.status=== 'active'? 'badge-success':
'badge-danger'
}`}>
{selectedCollege.status || 'active'}
</span>
</p>
</div>
</div>

{/* Stats Grid */}
<div className="grid grid-cols-2 md:grid-cols-4 gap-4" >
<div className="bg-blue-50 dark:bg-blue-900/20 rounded-1g p-4 text-center">
<FaUserGraduate className="text-2x1 text-blue-600 mx-auto mb-2" />
<p className="text-2x1 font-bold text-blue-600">
{formatNumber(selectedCollege.students || 0)}
</p>
<p className="text-xs text-gray-600 dark:text-gray-400">Students</p>
</div>
<div className="bg-green-50 dark:bg-green-900/20 rounded-1g p-4 text-center">
<FaChalkboardTeacher className="text-2x1 text-green-600 mx-auto mb-2" />
<p className="text-2x1 font-bold text-green-600">
{formatNumber(selectedCollege.teachers || 0)}
</p>
<p className="text-xs text-gray-600 dark:text-gray-400">Teachers</p>
</div>
<div className="bg-purple-50 dark:bg-purple-900/20 rounded-1g p-4 text-center">
<FaUserShield className="text-2x1 text-purple-600 mx-auto mb-2" />
<p className="text-2x1 font-bold text-purple-600">
{selectedCollege.adminCount || 0}
</p>
<p className="text-xs text-gray-600 dark:text-gray-400">Admins</p>
</div>
<div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-1g p-4 text-center">
<FaBuilding className="text-2x1 text-yellow-600 mx-auto mb-2" />
<p className="text-2x1 font-bold text-yellow-600">
{formatNumber(selectedCollege.classes || 0)}</p>
<p className="text-xs text-gray-600 dark:text-gray-400">Classes</p>
</div>
</div>

{/* Additional Details */}
<div className="bg-gray-50 dark:bg-gray-700 rounded-1g p-4">
<h3 className="font-semibold text-gray-900 dark:text-white mb-2">College Details</h3>
<div className="space-y-2">
<div className="flex justify-between">
<span className="text-gray-600 dark:text-gray-400">Established</span>
<span className="font-medium text-gray-900 dark:text-white">{selectedCollege.established || 2005}</span>
</div>
<div className='flex justify-between'>
<span className="text-gray-600 dark:text-gray-400">Last Active</span>
<span className="font-medium text-gray-900 dark:text-white">{selectedCollege.lastActive ? new Date(selectedCollege.lastActive).toLocaleString() : 'N/A'}</span>
</div>
<div className="flex justify-between">
<span className="text-gray-600 dark:text-gray-400">Total Users</span>
<span className="font-medium text-gray-900 dark:text-white">{formatNumber((selectedCollege.students || 0) + (selectedCollege.teachers || 0))}</span>
</div>
</div>
</div>

{/* Admin List (if any) */}
{selectedCollege.admins && selectedCollege.admins.length > 0 &&(
<div className="bg-gray-50 dark:bg-gray-700 rounded-1g p-4">
<h3 className="font-semibold text-gray-900 dark:text-white mb-3">College Administrators</h3>
<div className="space-y-2">
{selectedCollege.admins.map((admin, idx) => (
<div key={idx} className="flex items-center justify-between">
<div className="flex items-center space-x-2">
<div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
<span className="text-sm text-primary-600 font-bold">
{admin.name?.charAt(0)}
</span>
</div>
<div>
<p className="font-medium text-gray-900 dark:text-white">
{admin.name}
</p>
<p className="text-xs text-gray-500 dark:text-gray-400">
{admin.email}
</p>
</div>
</div>

<span className={`badge ${admin.status === 'active'? 'badge-success': 'badge-danger'}`}>
{admin.status || 'active'}
</span>
</div>
))}
</div>
</div>
)}

{/* Action Buttons */}
<div className="flex space-x-3 pt-4">
<Link
to={`/super-admin/colleges/${selectedCollege.name}`}
className="flex-1 btn-primary flex items-center justify-center space-x-2">
<FaEye />
<span>View Full Details</span>
</Link>
<Link
to={`/super-admin/college-admins?college=${selectedCollege.name}`}
className="flex-1 btn-secondary flex items-center justify-center space-x-2">
<FaUserShield />
<span>Manage Admins</span>
</Link>
</div>
</div>
</motion.div>
</div>
)}
</div>
)}
export default AllColleges