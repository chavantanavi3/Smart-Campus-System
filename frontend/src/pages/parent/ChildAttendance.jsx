import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'
import { 
  FaCalendarAlt, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaClock,
  FaDownload,
  FaUserGraduate,
  FaArrowLeft
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate } from '../../utils/helpers'
import {
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { Link } from 'react-router-dom'

const ChildAttendance = () => {
  const { childId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    month: new Date().toISOString().slice(0, 7),
    subject: ''
  })

  useEffect(() => {
    fetchAttendance()
  }, [childId, filter])

  const fetchAttendance = async () => {
    try {
      const { data } = await parentAPI.getChildAttendance(childId, filter)
      setData(data)
    } catch (error) {
      console.error('Failed to fetch attendance:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'present': return <FaCheckCircle className="text-green-600" />
      case 'absent': return <FaTimesCircle className="text-red-600" />
      case 'late': return <FaClock className="text-yellow-600" />
      default: return null
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return 'green'
      case 'absent': return 'red'
      case 'late': return 'yellow'
      default: return 'gray'
    }
  }

  const handleExport = () => {
    const csv = [
      ['Date', 'Subject', 'Status'],
      ...data.attendance.map(a => [
        formatDate(a.date),
        a.subject,
        a.status
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance_${childId}_${filter.month}.csv`
    a.click()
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
                Attendance: {data?.child?.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {data?.child?.branch} • Semester {data?.child?.semester} • Roll No: {data?.child?.rollNumber}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Overall Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Overall Attendance</p>
            <p className="text-3xl font-bold text-primary-600">
              {data?.summary?.overallPercentage || 0}%
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {data?.summary?.presentClasses || 0} out of {data?.summary?.totalClasses || 0} classes
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Present</p>
            <p className="text-3xl font-bold text-green-600">
              {data?.summary?.presentClasses || 0}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Absent</p>
            <p className="text-3xl font-bold text-red-600">
              {data?.summary?.absentClasses || 0}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Late</p>
            <p className="text-3xl font-bold text-yellow-600">
              {data?.summary?.lateClasses || 0}
            </p>
          </div>
        </motion.div>

        {/* Monthly Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Attendance Trend
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={Object.entries(data?.summary?.monthlySummary || {}).map(([month, data]) => ({
                month,
                percentage: data.percentage
              }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="percentage" stroke="#3b82f6" name="Attendance %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Subject-wise */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Subject-wise Attendance
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(data?.summary?.subjectWise || {}).map(([subject, stats]) => (
              <div key={subject} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900 dark:text-white">{subject}</span>
                  <span className={`text-lg font-bold ${
                    stats.percentage >= 75 ? 'text-green-600' :
                    stats.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {stats.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full ${
                      stats.percentage >= 75 ? 'bg-green-600' :
                      stats.percentage >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Present: {stats.present}</span>
                  <span>Total: {stats.total}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Attendance Records
            </h3>
            <button
              onClick={handleExport}
              className="btn-secondary flex items-center space-x-2"
            >
              <FaDownload />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Month
              </label>
              <input
                type="month"
                value={filter.month}
                onChange={(e) => setFilter({ ...filter, month: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Filter by Subject
              </label>
              <select
                value={filter.subject}
                onChange={(e) => setFilter({ ...filter, subject: e.target.value })}
                className="input-field"
              >
                <option value="">All Subjects</option>
                {Object.keys(data?.summary?.subjectWise || {}).map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Attendance Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Subject</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {data?.attendance?.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="table-cell">{formatDate(record.date)}</td>
                    <td className="table-cell font-medium">{record.subject}</td>
                    <td className="table-cell">
                      <span className={`badge badge-${getStatusColor(record.status)} flex items-center space-x-1 w-fit`}>
                        {getStatusIcon(record.status)}
                        <span className="ml-1 capitalize">{record.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data?.attendance?.length === 0 && (
              <div className="text-center py-12">
                <FaCalendarAlt className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No attendance records found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your filters
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default ChildAttendance