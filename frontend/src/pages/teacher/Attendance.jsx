import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { 
  FaCheckCircle, 
  FaTimesCircle, 
  FaClock,
  FaUserGraduate,
  FaCalendarAlt,
  FaSave,
  FaExclamationTriangle
} from 'react-icons/fa'
import { teacherAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

const TeacherAttendance = () => {
  const [searchParams] = useSearchParams()
  const classId = searchParams.get('class')

  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState(classId || '')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [students, setStudents] = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [existingAttendance, setExistingAttendance] = useState(null)

  useEffect(() => {
    fetchClasses()
  }, [])

  useEffect(() => {
    if (selectedClass && selectedSubject && selectedDate) {
      fetchStudents()
      fetchExistingAttendance()
    }
  }, [selectedClass, selectedSubject, selectedDate])

  const fetchClasses = async () => {
    try {
      const { data } = await teacherAPI.getClasses()
      setClasses(data.classes)
      if (classId && data.classes.length > 0) {
        const cls = data.classes.find(c => c._id === classId)
        if (cls && cls.mySubjects?.length > 0) {
          setSelectedSubject(cls.mySubjects[0].name)
        }
      }
    } catch (error) {
      toast.error('Failed to fetch classes')
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      const { data } = await teacherAPI.getClassDetails(selectedClass)
      setStudents(data.class.students || [])
      
      // Initialize attendance object
      const initialAttendance = {}
      data.class.students.forEach(student => {
        initialAttendance[student._id] = 'present'
      })
      setAttendance(initialAttendance)
    } catch (error) {
      toast.error('Failed to fetch students')
    }
  }

  const fetchExistingAttendance = async () => {
    try {
      const { data } = await teacherAPI.getClassAttendance(selectedClass, {
        subject: selectedSubject,
        date: selectedDate.toISOString().split('T')[0]
      })
      
      if (data.attendance && Object.keys(data.attendance).length > 0) {
        setExistingAttendance(data.attendance)
        // Pre-fill attendance if exists
        const existing = {}
        students.forEach(student => {
          const record = data.attendance[student._id]
          existing[student._id] = record ? record.status : 'present'
        })
        setAttendance(existing)
      } else {
        setExistingAttendance(null)
      }
    } catch (error) {
      console.error('Failed to fetch existing attendance:', error)
    }
  }

  const handleStatusChange = (studentId, status) => {
    setAttendance({
      ...attendance,
      [studentId]: status
    })
  }

  const handleMarkAll = (status) => {
    const newAttendance = {}
    students.forEach(student => {
      newAttendance[student._id] = status
    })
    setAttendance(newAttendance)
  }

  const handleSubmit = async () => {
    if (!selectedClass || !selectedSubject) {
      toast.error('Please select class and subject')
      return
    }

    setSaving(true)
    try {
      const attendanceData = Object.entries(attendance).map(([studentId, status]) => ({
        studentId,
        status
      }))

      await teacherAPI.markAttendance({
        classId: selectedClass,
        subject: selectedSubject,
        date: selectedDate,
        attendance: attendanceData
      })

      toast.success(existingAttendance ? 'Attendance updated successfully' : 'Attendance marked successfully')
      fetchExistingAttendance()
    } catch (error) {
      toast.error('Failed to mark attendance')
    } finally {
      setSaving(false)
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

  const getStatusCount = () => {
    const counts = { present: 0, absent: 0, late: 0 }
    Object.values(attendance).forEach(status => {
      counts[status]++
    })
    return counts
  }

  const counts = getStatusCount()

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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mark Attendance</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Select class and subject to mark student attendance
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="input-field"
              >
                <option value="">Choose a class</option>
                {classes.map(cls => (
                  <option key={cls._id} value={cls._id}>
                    {cls.name} - {cls.branch} Sem {cls.semester}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="input-field"
                disabled={!selectedClass}
              >
                <option value="">Choose a subject</option>
                {selectedClass && classes
                  .find(c => c._id === selectedClass)
                  ?.mySubjects?.map(subject => (
                    <option key={subject.name} value={subject.name}>
                      {subject.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Date
              </label>
              <DatePicker
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                dateFormat="MMMM d, yyyy"
                className="input-field"
                maxDate={new Date()}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedClass('')
                  setSelectedSubject('')
                  setSelectedDate(new Date())
                }}
                className="btn-secondary w-full"
              >
                Clear
              </button>
            </div>
          </div>

          {existingAttendance && (
            <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center space-x-2">
              <FaExclamationTriangle className="text-yellow-600" />
              <span className="text-sm text-yellow-800 dark:text-yellow-200">
                Attendance already exists for this date. You can update it.
              </span>
            </div>
          )}
        </motion.div>

        {/* Attendance Summary */}
        {selectedClass && selectedSubject && students.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-6">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Present</span>
                  <p className="text-2xl font-bold text-green-600">{counts.present}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Absent</span>
                  <p className="text-2xl font-bold text-red-600">{counts.absent}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Late</span>
                  <p className="text-2xl font-bold text-yellow-600">{counts.late}</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleMarkAll('present')}
                  className="px-4 py-2 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/40 transition-colors text-sm font-medium"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => handleMarkAll('absent')}
                  className="px-4 py-2 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors text-sm font-medium"
                >
                  Mark All Absent
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Students List */}
        {selectedClass && selectedSubject && (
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
                    <th className="table-header">Student</th>
                    <th className="table-header">Roll No</th>
                    <th className="table-header">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {students.map((student, index) => (
                    <tr key={student._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                            {student.profilePhoto ? (
                              <img
                                src={student.profilePhoto}
                                alt={student.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <FaUserGraduate className="text-primary-600" />
                            )}
                          </div>
                          <span className="font-medium">{student.name}</span>
                        </div>
                      </td>
                      <td className="table-cell">{student.rollNumber}</td>
                      <td className="table-cell">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => handleStatusChange(student._id, 'present')}
                            className={`p-2 rounded-lg transition-colors ${
                              attendance[student._id] === 'present'
                                ? 'bg-green-100 text-green-600 dark:bg-green-900/20'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'
                            }`}
                          >
                            <FaCheckCircle />
                          </button>
                          <button
                            onClick={() => handleStatusChange(student._id, 'absent')}
                            className={`p-2 rounded-lg transition-colors ${
                              attendance[student._id] === 'absent'
                                ? 'bg-red-100 text-red-600 dark:bg-red-900/20'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'
                            }`}
                          >
                            <FaTimesCircle />
                          </button>
                          <button
                            onClick={() => handleStatusChange(student._id, 'late')}
                            className={`p-2 rounded-lg transition-colors ${
                              attendance[student._id] === 'late'
                                ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400'
                            }`}
                          >
                            <FaClock />
                          </button>
                          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                            {getStatusIcon(attendance[student._id])}
                            <span className="ml-1 capitalize">{attendance[student._id]}</span>
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {students.length === 0 && (
                <div className="text-center py-12">
                  <FaUserGraduate className="text-6xl text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No students found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    This class has no students enrolled
                  </p>
                </div>
              )}
            </div>

            {/* Save Button */}
            {students.length > 0 && (
              <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="w-full btn-primary flex items-center justify-center space-x-2 py-3"
                >
                  {saving ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <FaSave />
                      <span>{existingAttendance ? 'Update Attendance' : 'Save Attendance'}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default TeacherAttendance