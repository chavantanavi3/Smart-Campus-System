// frontend/src/pages/student/Dashboard.jsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { studentAPI, commonAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { 
  FaCalendarAlt, 
  FaBook, 
  FaChartLine, 
  FaClipboardList,
  FaUtensils,
  FaCreditCard,
  FaBell,
  FaMedal,
  FaMapMarkerAlt,
  FaExclamationTriangle,
  FaRobot,
  FaGraduationCap,
  FaCheckCircle,
  FaClock,
  FaFileAlt
} from 'react-icons/fa'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import ChatBot from '../../components/student/ChatBot'
import SOSButton from '../../components/student/SOSButton'

const StudentDashboard = () => {
  const { user, updateUser } = useAuth()
  const { mood, changeMood } = useTheme()
  const [dashboardData, setDashboardData] = useState(null)
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    fetchDashboardData()
    fetchPolls()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data } = await studentAPI.getDashboard()
      setDashboardData(data.data)
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const fetchPolls = async () => {
    try {
      const { data } = await commonAPI.getPolls()
      setPolls(data.polls)
    } catch (error) {
      console.error('Failed to fetch polls:', error)
    }
  }

  const handleMoodChange = async (newMood) => {
    changeMood(newMood)
    try {
      await studentAPI.updateProfile({ mood: newMood })
      updateUser({ mood: newMood })
      toast.success('Mood updated!')
    } catch (error) {
      console.error('Failed to update mood:', error)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const getMoodMessage = () => {
    switch(mood) {
      case 'happy': return "Great to see you smiling! 😊"
      case 'calm': return "Stay relaxed and focused 🌿"
      case 'serious': return "Time to focus and achieve! 💪"
      default: return "Have a productive day! ✨"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 mb-8 text-white"
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                {getGreeting()}, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-lg text-primary-100">
                {getMoodMessage()}
              </p>
              <div className="flex items-center mt-4 space-x-2">
                <FaGraduationCap className="text-2xl" />
                <span className="text-lg">{user?.branch} - Semester {user?.semester}</span>
              </div>
            </div>
            
            {/* Mood Selector */}
            <div className="mt-4 lg:mt-0">
              <p className="text-sm text-primary-100 mb-2">How are you feeling today?</p>
              <div className="flex space-x-2">
                {['happy', 'calm', 'serious', 'neutral'].map((m) => (
                  <button
                    key={m}
                    onClick={() => handleMoodChange(m)}
                    className={`px-4 py-2 rounded-lg capitalize transition-all ${
                      mood === m
                        ? 'bg-white text-primary-600 font-semibold'
                        : 'bg-primary-400 text-white hover:bg-primary-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Attendance</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardData?.attendance?.percentage || 0}%
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {dashboardData?.attendance?.present || 0}/{dashboardData?.attendance?.total || 0} classes
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <FaCheckCircle className="text-2xl text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Pending Assignments</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardData?.upcomingAssignments?.length || 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">Due this week</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                <FaClock className="text-2xl text-yellow-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Gamification Points</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardData?.points || 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">XP Points</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                <FaMedal className="text-2xl text-purple-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Upcoming Events</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {dashboardData?.upcomingEvents?.length || 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">This month</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <FaCalendarAlt className="text-2xl text-blue-600" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Assignments & Events */}
          <div className="lg:col-span-2 space-y-8">
            {/* Upcoming Assignments */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <FaBook className="text-2xl text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Upcoming Assignments
                  </h2>
                </div>
                <Link
                  to="/student/assignments"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  View All
                </Link>
              </div>

              <div className="space-y-4">
                {dashboardData?.upcomingAssignments?.length > 0 ? (
                  dashboardData.upcomingAssignments.map((assignment) => (
                    <div
                      key={assignment._id}
                      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {assignment.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {assignment.subject} - {assignment.class?.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                          Pending
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                    No pending assignments. Great job! 🎉
                  </p>
                )}
              </div>
            </motion.div>

            {/* Upcoming Events */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <FaCalendarAlt className="text-2xl text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Upcoming Events
                  </h2>
                </div>
                <Link
                  to="/student/events"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  View All
                </Link>
              </div>

              <div className="space-y-4">
                {dashboardData?.upcomingEvents?.length > 0 ? (
                  dashboardData.upcomingEvents.map((event) => (
                    <div
                      key={event._id}
                      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 text-center">
                          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex flex-col items-center justify-center">
                            <span className="text-xs font-semibold text-primary-600">
                              {new Date(event.startDate).toLocaleDateString('en-US', { month: 'short' })}
                            </span>
                            <span className="text-lg font-bold text-primary-600">
                              {new Date(event.startDate).getDate()}
                            </span>
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {event.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {event.venue}
                          </p>
                          <span className="text-xs text-gray-500 dark:text-gray-400 mt-2 block">
                            {event.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                    No upcoming events
                  </p>
                )}
              </div>
            </motion.div>

            {/* Active Polls */}
            {polls.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="card"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <FaClipboardList className="text-2xl text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Active Polls
                  </h2>
                </div>

                <div className="space-y-4">
                  {polls.slice(0, 2).map((poll) => (
                    <PollCard key={poll._id} poll={poll} />
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Quick Actions & Notifications */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="card"
            >
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/student/attendance"
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <FaChartLine className="text-2xl text-primary-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Attendance
                  </span>
                </Link>
                <Link
                  to="/student/marks"
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <FaFileAlt className="text-2xl text-primary-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Marks
                  </span>
                </Link>
                <Link
                  to="/student/mess"
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <FaUtensils className="text-2xl text-primary-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Mess Order
                  </span>
                </Link>
                <Link
                  to="/student/payments"
                  className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <FaCreditCard className="text-2xl text-primary-600 mx-auto mb-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Payments
                  </span>
                </Link>
              </div>
            </motion.div>

            {/* Recent Notifications */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <FaBell className="text-2xl text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Notifications
                  </h2>
                </div>
                <button className="text-sm text-primary-600 hover:text-primary-700">
                  View All
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Assignment submission deadline tomorrow
                  </p>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                    2 hours ago
                  </span>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Your mess order has been confirmed
                  </p>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                    5 hours ago
                  </span>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    New notice: Campus maintenance this weekend
                  </p>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                    Yesterday
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Location & SOS */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <FaMapMarkerAlt className="text-2xl text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Safety</h2></div></div>
                  <div className="space-y-4">
                    <button
                    onClick={() => {
                        if (navigator.geolocation) {
                            navigator.geolocation.getCurrentPosition(
                                async (position) => {
                                await studentAPI.updateLocation({
                                latitude: position.coords.latitude,
                                longitude: position.coords.longitude
                                })
                                toast.success('Location shared successfully')
                                },
                                () => toast.error('Unable to get location'))}}}
    className="w-full py-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2">
           <FaMapMarkerAlt />
           <span>Share Location</span>
           </button>

           <SOSButton />
           </div>
           </motion.div>
           </div>
           </div>
    {/* Chat Bot */}
     <ChatBot isopen={showChat} onToggle={() => setShowChat(!showChat)} />
    </div>
     </div>
  )}

// Poll Card Component
        const PollCard = ({ poll }) => {
        const [selectedOption, setSelectedOption] = useState(null)
        const [voted, setVoted]= useState(false)

        const handleVote = async () => {
        if (selectedOption === null) return
         try {
            await commonAPI.votePoll(poll._id, { optionIndex: selectedOption })
            setVoted(true)
            toast.success('Vote recorded successfully!')
        } catch (error) {
            toast.error('Failed to submit vote')
        }
    }

          return (
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                {poll.title}
                </h3>
                {!voted ? (<>
                <div className="space-y-2 mb-4">
                    {poll.options.map((option, index) => (
                        <label
                        key={index}
                        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer">
                            <input
                            type="radio"
                            name={`poll-${poll._id}`}
                            value={index}
                            onChange={() => setSelectedOption(index)}
                            className="w-4 h-4 text-primary-600"/>
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                {option.text}
                                </span>
                                </label>
                            ))}
                            </div>
                            <button
                            onClick={handleVote}
                            disabled={selectedOption === null}
                            className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled: opacity-50 disabled:cursor-not-allowed">
                                Vote
                                </button>
                                </>
                                ):(
                                <div className="text-center text-green-600 dark:text-green-400">Thank you for voting!</div>
                                    )}
                                 </div>
                                )}
 export default StudentDashboard