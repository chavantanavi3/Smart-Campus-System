import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaStar, 
  FaChartLine,
  FaDownload,
  FaEye,
  FaComment
} from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate } from '../../utils/helpers'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const StudentMarks = () => {
  const [marks, setMarks] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedMark, setSelectedMark] = useState(null)

  useEffect(() => {
    fetchMarks()
  }, [])

  const fetchMarks = async () => {
    try {
      const { data } = await studentAPI.getMarks()
      setMarks(data.marks)
      setStatistics(data.statistics)
    } catch (error) {
      console.error('Failed to fetch marks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csv = [
      ['Subject', 'Assignment', 'Marks Obtained', 'Total Marks', 'Percentage', 'Teacher', 'Date'],
      ...marks.map(m => [
        m.subject,
        m.assignment,
        m.obtainedMarks,
        m.totalMarks,
        `${m.percentage.toFixed(1)}%`,
        m.teacher,
        formatDate(m.gradedDate)
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `marks_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (loading) return <LoadingSpinner fullScreen />

  const subjectData = Object.entries(statistics?.subjectWise || {}).map(([subject, data]) => ({
    subject,
    average: data.average,
    fullMark: 100
  }))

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
              <FaStar className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Marks</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  View your academic performance and grades
                </p>
              </div>
            </div>
            <button
              onClick={handleExport}
              className="mt-4 md:mt-0 btn-secondary flex items-center space-x-2"
            >
              <FaDownload />
              <span>Export Marks</span>
            </button>
          </div>
        </motion.div>

        {/* Overall Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Average Percentage</p>
            <p className="text-3xl font-bold text-primary-600">
              {statistics?.averagePercentage?.toFixed(1) || 0}%
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Assignments</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {statistics?.totalAssignments || 0}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Highest Score</p>
            <p className="text-3xl font-bold text-green-600">
              {statistics?.highestScore?.toFixed(1) || 0}%
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Lowest Score</p>
            <p className="text-3xl font-bold text-red-600">
              {statistics?.lowestScore?.toFixed(1) || 0}%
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
                <RadarChart data={subjectData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar name="Performance" dataKey="average" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Marks Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Marks Distribution
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={marks}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="assignment" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="obtainedMarks" fill="#3b82f6" name="Obtained" />
                  <Bar dataKey="totalMarks" fill="#94a3b8" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Marks Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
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
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {marks.map((mark, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="table-cell font-medium">{mark.subject}</td>
                    <td className="table-cell">{mark.assignment}</td>
                    <td className="table-cell">
                      <span className="font-bold text-primary-600">{mark.obtainedMarks}</span>
                      /{mark.totalMarks}
                    </td>
                    <td className="table-cell">
                      <span className={`badge badge-${mark.percentage >= 75 ? 'success' : mark.percentage >= 40 ? 'warning' : 'danger'}`}>
                        {mark.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="table-cell">{mark.teacher}</td>
                    <td className="table-cell">{formatDate(mark.gradedDate)}</td>
                    <td className="table-cell">
                      <button
                        onClick={() => {
                          setSelectedMark(mark)
                          setShowDetailsModal(true)
                        }}
                        className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {marks.length === 0 && (
              <div className="text-center py-12">
                <FaStar className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No marks found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Your grades will appear here once assignments are graded
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Mark Details Modal */}
      {showDetailsModal && selectedMark && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Assignment Details
            </h2>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  {selectedMark.assignment}
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Subject:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{selectedMark.subject}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Marks:</span>
                    <span className="font-medium text-primary-600">
                      {selectedMark.obtainedMarks}/{selectedMark.totalMarks}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Percentage:</span>
                    <span className={`font-medium ${
                      selectedMark.percentage >= 75 ? 'text-green-600' : 
                      selectedMark.percentage >= 40 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {selectedMark.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Teacher:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{selectedMark.teacher}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Graded on:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedMark.gradedDate)}
                    </span>
                  </div>
                </div>
              </div>

              {selectedMark.feedback && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FaComment className="text-primary-600" />
                    <span className="font-medium text-gray-900 dark:text-white">Feedback</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedMark.feedback}
                  </p>
                </div>
              )}

              <button
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedMark(null)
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

export default StudentMarks