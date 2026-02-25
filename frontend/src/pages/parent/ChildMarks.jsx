import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { 
  FaStar, 
  FaDownload,
  FaArrowLeft,
  FaUserGraduate,
  FaChartLine,
  FaCheckCircle,
  FaExclamationTriangle,
  FaEye,
  FaComment
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate } from '../../utils/helpers'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const ChildMarks = () => {
  const { childId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchMarks()
  }, [childId])

  const fetchMarks = async () => {
    try {
      const { data } = await parentAPI.getChildMarks(childId)
      setData(data)
    } catch (error) {
      console.error('Failed to fetch marks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csv = [
      ['Subject', 'Assignment', 'Marks Obtained', 'Total Marks', 'Percentage', 'Teacher', 'Date'],
      ...data.marks.map(m => [
        m.subject,
        m.assignment,
        m.obtainedMarks,
        m.totalMarks,
        `${m.percentage.toFixed(1)}%`,
        m.teacher,
        formatDate(m.submittedDate)
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `marks_${childId}_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const getPerformanceColor = (percentage) => {
    if (percentage >= 75) return 'text-green-600'
    if (percentage >= 60) return 'text-yellow-600'
    if (percentage >= 40) return 'text-orange-600'
    return 'text-red-600'
  }

  const getPerformanceBadge = (percentage) => {
    if (percentage >= 75) return 'success'
    if (percentage >= 60) return 'warning'
    if (percentage >= 40) return 'warning'
    return 'danger'
  }

  if (loading) return <LoadingSpinner fullScreen />

  // Prepare chart data
  const subjectRadarData = Object.entries(data?.subjectAverages || {}).map(([subject, stats]) => ({
    subject,
    average: stats.average,
    fullMark: 100
  }))

  const assignmentData = data?.marks?.map(m => ({
    name: m.assignment.substring(0, 15) + '...',
    obtained: m.obtainedMarks,
    total: m.totalMarks,
    percentage: m.percentage
  })) || []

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
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Academic Performance: {data?.child?.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {data?.child?.branch} • Semester {data?.child?.semester} • Roll No: {data?.child?.rollNumber}
              </p>
            </div>
            <button
              onClick={handleExport}
              className="btn-secondary flex items-center space-x-2"
            >
              <FaDownload />
              <span>Export Marks</span>
            </button>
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
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Overall Average</p>
            <p className={`text-3xl font-bold ${getPerformanceColor(data?.overallStats?.averagePercentage || 0)}`}>
              {data?.overallStats?.averagePercentage?.toFixed(1) || 0}%
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Assignments</p>
            <p className="text-3xl font-bold text-primary-600">
              {data?.overallStats?.totalAssignments || 0}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Highest Score</p>
            <p className="text-3xl font-bold text-green-600">
              {data?.overallStats?.highestScore?.toFixed(1) || 0}%
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Lowest Score</p>
            <p className="text-3xl font-bold text-red-600">
              {data?.overallStats?.lowestScore?.toFixed(1) || 0}%
            </p>
          </div>
        </motion.div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Subject Performance Radar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Subject-wise Performance
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={subjectRadarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar 
                    name="Performance" 
                    dataKey="average" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.6} 
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Assignment Scores */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Assignment Scores
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assignmentData.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="obtained" fill="#3b82f6" name="Obtained" />
                  <Bar dataKey="total" fill="#94a3b8" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Subject-wise Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Subject-wise Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(data?.subjectAverages || {}).map(([subject, stats]) => (
              <div
                key={subject}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  setSelectedSubject({ name: subject, ...stats })
                  setShowDetailsModal(true)
                }}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900 dark:text-white">{subject}</span>
                  <span className={`text-lg font-bold ${getPerformanceColor(stats.average)}`}>
                    {stats.average.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full ${
                      stats.average >= 75 ? 'bg-green-600' :
                      stats.average >= 60 ? 'bg-yellow-600' :
                      stats.average >= 40 ? 'bg-orange-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${stats.average}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Assignments: {stats.assignments?.length || 0}</span>
                  <span>Avg: {stats.average.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Marks Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Detailed Marks
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="table-header">Subject</th>
                  <th className="table-header">Assignment</th>
                  <th className="table-header">Marks</th>
                  <th className="table-header">Percentage</th>
                  <th className="table-header">Teacher</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {data?.marks?.map((mark, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="table-cell font-medium">{mark.subject}</td>
                    <td className="table-cell">{mark.assignment}</td>
                    <td className="table-cell">
                      <span className="font-bold text-primary-600">{mark.obtainedMarks}</span>
                      /{mark.totalMarks}
                    </td>
                    <td className="table-cell">
                      <span className={`badge badge-${getPerformanceBadge(mark.percentage)}`}>
                        {mark.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="table-cell">{mark.teacher}</td>
                    <td className="table-cell">{formatDate(mark.submittedDate)}</td>
                    <td className="table-cell">
                      {mark.feedback && (
                        <button
                          onClick={() => {
                            setSelectedSubject(mark)
                            setShowDetailsModal(true)
                          }}
                          className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        >
                          <FaComment />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data?.marks?.length === 0 && (
              <div className="text-center py-12">
                <FaStar className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No marks found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Grades will appear here once assignments are graded
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Feedback Modal */}
      {showDetailsModal && selectedSubject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Teacher's Feedback
            </h2>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <FaComment className="text-primary-600" />
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedSubject.assignment || selectedSubject.name}
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  {selectedSubject.feedback || 'No feedback provided'}
                </p>
                {selectedSubject.teacher && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                    - {selectedSubject.teacher}
                  </p>
                )}
              </div>

              <button
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedSubject(null)
                }}
                className="w-full btn-secondary"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ChildMarks