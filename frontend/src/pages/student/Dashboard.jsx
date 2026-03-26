import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  FaBell,
  FaBook,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaCreditCard,
  FaFileAlt,
  FaGraduationCap,
  FaMapMarkerAlt,
  FaMedal,
  FaExclamationTriangle,
  FaUtensils,
  FaMoneyBillWave,
  FaTimes,
  FaCheck,
  FaCalendarCheck
} from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { commonAPI, studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const StudentDashboard = () => {
  const { user, updateUser } = useAuth()
  const { mood, changeMood } = useTheme()
  const [dashboardData, setDashboardData] = useState(null)
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [fees, setFees] = useState([])
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedFee, setSelectedFee] = useState(null)

  useEffect(() => {
    const run = async () => {
      await Promise.all([fetchDashboardData(), fetchPolls(), fetchFees()])
    }
    run()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data } = await studentAPI.getDashboard()
      setDashboardData(data?.data || {})
    } catch (error) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const fetchFees = async () => {
    try {
      const { data } = await studentAPI.getFees()
      setFees(data?.fees || [])
    } catch (error) {
      // Demo fees if API fails
      setFees([
        { _id: "1", title: "Mid-Term Exam Fee", amount: 500, type: "exam", description: "Mid-term examination fee", dueDate: "2024-01-15", status: "pending" },
        { _id: "2", title: "Library Fee", amount: 200, type: "library", description: "Annual library membership", dueDate: "2024-01-20", status: "pending" },
        { _id: "3", title: "Sports Fee", amount: 300, type: "sports", description: "Sports equipment and facilities", dueDate: "2024-01-25", status: "paid" }
      ])
    }
  }

  const handlePaymentSuccess = (feeId) => {
    setFees(prev => prev.map(fee => 
      fee._id === feeId ? { ...fee, status: 'paid' } : fee
    ))
  }

  const fetchPolls = async () => {
    try {
      const { data } = await commonAPI.getPolls()
      setPolls(data?.polls || [])
    } catch {
      setPolls([])
    }
  }

  const handleMoodChange = async (newMood) => {
    changeMood(newMood)
    try {
      await studentAPI.updateProfile({ mood: newMood })
      updateUser({ mood: newMood })
      toast.success('Mood updated')
    } catch {
      toast.error('Mood update failed')
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const getMoodMessage = () => {
    switch (mood) {
      case 'happy':
        return 'Great to see you smiling!'
      case 'calm':
        return 'Stay relaxed and focused.'
      case 'serious':
        return 'Time to focus and achieve.'
      default:
        return 'Have a productive day!'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const attendance = dashboardData?.attendance || {}
  const upcomingAssignments = dashboardData?.assignments?.upcoming || []
  const upcomingEvents = dashboardData?.events || []
  const student = dashboardData?.user || user || {}

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 mb-8 text-white"
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                {getGreeting()}, {student?.name?.split(' ')[0] || 'Student'}!
              </h1>
              <p className="text-lg text-primary-100">{getMoodMessage()}</p>
              <div className="flex items-center mt-4 space-x-2">
                <FaGraduationCap className="text-2xl" />
                <span className="text-lg">
                  {student?.branch || 'N/A'} - Semester {student?.semester || 'N/A'}
                </span>
              </div>
            </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Attendance" value={`${attendance?.percentage || 0}%`} subtitle={`${attendance?.present || 0}/${attendance?.total || 0} classes`} icon={FaCheckCircle} tone="green" />
          <StatCard title="Pending Assignments" value={upcomingAssignments.length} subtitle="Due soon" icon={FaClock} tone="yellow" />
          <StatCard title="Gamification Points" value={dashboardData?.user?.points || 0} subtitle="XP" icon={FaMedal} tone="purple" />
          <StatCard title="Upcoming Events" value={upcomingEvents.length} subtitle="Campus schedule" icon={FaCalendarAlt} tone="blue" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Section title="Upcoming Assignments" icon={FaBook} link="/student/assignments">
              {upcomingAssignments.length ? (
                upcomingAssignments.map((assignment) => (
                  <div key={assignment._id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-semibold text-gray-900 dark:text-white">{assignment.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {assignment.subject} | Due {new Date(assignment.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No pending assignments.</p>
              )}
            </Section>

            <Section title="Upcoming Events" icon={FaCalendarAlt} link="/student/events">
              {upcomingEvents.length ? (
                upcomingEvents.map((event) => (
                  <div key={event._id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-semibold text-gray-900 dark:text-white">{event.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {event.venue || 'Campus'} | {new Date(event.startDate).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No upcoming events.</p>
              )}
            </Section>

            <Section title="Recent Notices" icon={FaBell}>
              {dashboardData?.notices?.length ? (
                dashboardData.notices.map((notice) => (
                  <div key={notice._id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-semibold text-gray-900 dark:text-white">{notice.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {notice.content?.replace(/<[^>]+>/g, '')}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No notices available.</p>
              )}
            </Section>

            <Section title="Pending Fees" icon={FaMoneyBillWave}>
              {fees.filter(fee => fee.status === 'pending').length > 0 ? (
                <div className="space-y-3">
                  {fees.filter(fee => fee.status === 'pending').map((fee) => (
                    <div key={fee._id} className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-700">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{fee.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{fee.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-red-600 dark:text-red-400">₹{fee.amount}</p>
                          <p className="text-xs text-gray-500">Due: {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString() : 'No due date'}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                          {fee.type}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedFee(fee)
                            setShowPaymentModal(true)
                          }}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Pay Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaMoneyBillWave className="text-4xl text-green-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">No pending fees</p>
                  <p className="text-sm text-gray-500">All fees are paid up to date!</p>
                </div>
              )}
            </Section>

            {polls.length > 0 && (
              <Section title="Active Polls" icon={FaBell}>
                {polls.slice(0, 2).map((poll) => (
                  <PollCard key={poll._id} poll={poll} />
                ))}
              </Section>
            )}
          </div>

          <div className="space-y-8">
            <Section title="Quick Actions" icon={FaChartLine}>
              <div className="grid grid-cols-2 gap-4">
                <QuickLink to="/student/attendance" icon={FaChartLine} label="Attendance" />
                <QuickLink to="/student/marks" icon={FaFileAlt} label="Marks" />
                <QuickLink to="/student/mess" icon={FaUtensils} label="Mess" />
                <QuickLink to="/student/payments" icon={FaCreditCard} label="Payments" />
                <QuickLink to="/student/complaints" icon={FaExclamationTriangle} label="Complaints" />
              </div>
            </Section>

            <Section title="Safety" icon={FaMapMarkerAlt}>
              <button
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      async (position) => {
                        await studentAPI.updateLocation({
                          latitude: position.coords.latitude,
                          longitude: position.coords.longitude,
                        })
                        toast.success('Location shared successfully')
                      },
                      () => toast.error('Unable to fetch location')
                    )
                  }
                }}
                className="w-full py-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                Share Location
              </button>
              <div className="mt-4">
                <p className="text-xs text-gray-500">Use floating SOS button for emergency alert.</p>
              </div>
            </Section>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal 
        show={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)} 
        fee={selectedFee}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  )
}

const StatCard = ({ title, value, subtitle, icon: Icon, tone }) => {
  const toneMap = {
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600',
    blue: 'bg-blue-100 text-blue-600',
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${toneMap[tone] || toneMap.blue}`}>
          <Icon className="text-2xl" />
        </div>
      </div>
    </div>
  )
}

const Section = ({ title, icon: Icon, link, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="card"
  >
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-2">
        <Icon className="text-primary-600" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      </div>
      {link ? <Link to={link} className="text-sm text-primary-600">View all</Link> : null}
    </div>
    <div className="space-y-3">{children}</div>
  </motion.div>
)

const QuickLink = ({ to, icon: Icon, label }) => (
  <Link
    to={to}
    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
  >
    <Icon className="text-2xl text-primary-600 mx-auto mb-2" />
    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
  </Link>
)

const PollCard = ({ poll }) => {
  const [selectedOption, setSelectedOption] = useState(null)
  const [voted, setVoted] = useState(false)

  const handleVote = async () => {
    if (selectedOption === null) return
    try {
      await commonAPI.votePoll(poll._id, { optionIndex: selectedOption })
      setVoted(true)
      toast.success('Vote recorded successfully')
    } catch {
      toast.error('Failed to submit vote')
    }
  }

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-3">{poll.title}</h3>
      {!voted ? (
        <>
          <div className="space-y-2 mb-4">
            {(poll.options || []).map((option, index) => (
              <label
                key={index}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer"
              >
                <input
                  type="radio"
                  name={`poll-${poll._id}`}
                  value={index}
                  onChange={() => setSelectedOption(index)}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {typeof option === 'string' ? option : option?.text}
                </span>
              </label>
            ))}
          </div>
          <button
            onClick={handleVote}
            disabled={selectedOption === null}
            className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            Vote
          </button>
        </>
      ) : (
        <div className="text-center text-green-600 dark:text-green-400">Thank you for voting!</div>
      )}
    </div>
  )
}

// Payment Modal
const PaymentModal = ({ show, onClose, fee, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('card')

  const handlePayment = async () => {
    setLoading(true)
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast.success('Payment successful!')
      onPaymentSuccess(fee._id)
      onClose()
    } catch (error) {
      toast.error('Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!show || !fee) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Fee Payment</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes />
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h4 className="font-semibold text-gray-900 dark:text-white">{fee.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">{fee.description}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-500">Amount:</span>
              <span className="text-xl font-bold text-green-600">₹{fee.amount}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Method
            </label>
            <div className="space-y-2">
              <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="text-gray-900 dark:text-white">Credit/Debit Card</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="text-gray-900 dark:text-white">UPI</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="netbanking"
                  checked={paymentMethod === 'netbanking'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="text-gray-900 dark:text-white">Net Banking</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePayment}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Processing...' : `Pay ₹${fee.amount}`}
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard
