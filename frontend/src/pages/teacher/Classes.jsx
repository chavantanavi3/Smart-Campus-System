import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  FaBook, 
  FaUsers, 
  FaClipboardList,
  FaCalendarAlt,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaEye,
  FaChartLine
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const TeacherClasses = () => {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const { data } = await teacherAPI.getClasses()
      setClasses(data.classes)
    } catch (error) {
      toast.error('Failed to fetch classes')
    } finally {
      setLoading(false)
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Classes</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            View and manage your assigned classes
          </p>
        </motion.div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {classes.map((cls, index) => (
            <motion.div
              key={cls._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                      <FaBook className="text-2xl text-primary-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {cls.name}
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {cls.branch} • Semester {cls.semester} {cls.section && `• Section ${cls.section}`}
                      </p>
                    </div>
                  </div>
                  {cls.classTeacher?._id === cls.classTeacher && (
                    <span className="badge badge-success">Class Teacher</span>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-gray-600 dark:text-gray-400 mb-1">
                      <FaUsers />
                      <span className="text-xs">Students</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {cls.stats?.totalStudents || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-gray-600 dark:text-gray-400 mb-1">
                      <FaClipboardList />
                      <span className="text-xs">Assignments</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {cls.stats?.pendingAssignments || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-gray-600 dark:text-gray-400 mb-1">
                      <FaCalendarAlt />
                      <span className="text-xs">Today</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                      {cls.stats?.todayAttendance || 0}
                    </p>
                  </div>
                </div>

                {/* Subjects Taught */}
                {cls.mySubjects?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subjects You Teach:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {cls.mySubjects.map((subject, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 text-sm rounded-full"
                        >
                          {subject.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  <Link
                    to={`/teacher/classes/${cls._id}`}
                    className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  >
                    <FaEye />
                    <span>View Details</span>
                  </Link>
                  <Link
                    to={`/teacher/attendance?class=${cls._id}`}
                    className="flex-1 btn-secondary flex items-center justify-center space-x-2"
                  >
                    <FaChartLine />
                    <span>Attendance</span>
                  </Link>
                </div>

                {/* Student List Preview */}
                {cls.students && cls.students.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Students ({cls.students.length})
                      </span>
                      <Link
                        to={`/teacher/classes/${cls._id}/students`}
                        className="text-xs text-primary-600 hover:text-primary-700"
                      >
                        View All
                      </Link>
                    </div>
                    <div className="flex -space-x-2 overflow-hidden">
                      {cls.students.slice(0, 5).map((student, idx) => (
                        <div
                          key={student._id}
                          className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 border-2 border-white dark:border-gray-800 flex items-center justify-center"
                          title={student.name}
                        >
                          {student.profilePhoto ? (
                            <img
                              src={student.profilePhoto}
                              alt={student.name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <FaUserGraduate className="text-primary-600 text-xs" />
                          )}
                        </div>
                      ))}
                      {cls.students.length > 5 && (
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                          +{cls.students.length - 5}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TeacherClasses