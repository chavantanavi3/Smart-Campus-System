import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaBook,
  FaUsers,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaBell,
  FaFileAlt,
  FaMoneyBillWave,
  FaTimes,
  FaCheck
} from "react-icons/fa";
import { teacherAPI } from "../../services/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatDate, formatTime } from "../../utils/helpers";

const MetricCard = ({ to, title, value, subtitle, icon: Icon, tone }) => (
  <Link to={to} className="block">
    <motion.div
      whileHover={{ y: -2 }}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 ${tone}`}
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className="text-2xl text-primary-600" />
        <span className="text-xs text-gray-500 dark:text-gray-400">View</span>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
      <p className="text-sm text-gray-700 dark:text-gray-300">{title}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
    </motion.div>
  </Link>
);

const TeacherDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [fees, setFees] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await teacherAPI.getDashboard();
        setData(res.data?.data || {});
        // Also load fees
        try {
          const feesRes = await teacherAPI.getFees();
          setFees(feesRes.data?.fees || []);
        } catch (feeError) {
          // Demo fees if API fails
          setFees([
            { _id: "1", title: "Teacher Development Fee", amount: 1000, type: "development", description: "Professional development program", dueDate: "2024-01-15", status: "pending" },
            { _id: "2", title: "Lab Maintenance Fee", amount: 500, type: "lab", description: "Science lab equipment maintenance", dueDate: "2024-01-20", status: "pending" },
            { _id: "3", title: "Library Access Fee", amount: 300, type: "library", description: "Library resources and access", dueDate: "2024-01-25", status: "paid" }
          ]);
        }
      } catch (_error) {
        setData({});
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handlePaymentSuccess = (feeId) => {
    setFees(prev => prev.map(fee => 
      fee._id === feeId ? { ...fee, status: 'paid' } : fee
    ))
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const todaySchedule = data?.todaySchedule || [];
  const attendance = data?.attendanceSummary || {};

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
          <p className="text-primary-100">
            {data?.user?.name || "Teacher"} | {data?.user?.branch || "Branch"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <MetricCard
            to="/teacher/classes"
            title="Total Classes"
            value={data?.totalClasses || 0}
            subtitle="Assigned classes"
            icon={FaBook}
            tone="border-blue-500"
          />
          <MetricCard
            to="/teacher/classes"
            title="Students Enrolled"
            value={data?.totalStudents || 0}
            subtitle="Across your classes"
            icon={FaUsers}
            tone="border-green-500"
          />
          <MetricCard
            to="/teacher/assignments"
            title="Pending Assignments"
            value={data?.pendingGrading || 0}
            subtitle="Need grading"
            icon={FaClipboardList}
            tone="border-yellow-500"
          />
          <MetricCard
            to="/teacher/attendance"
            title="Today's Schedule"
            value={todaySchedule.length}
            subtitle="Classes planned today"
            icon={FaClock}
            tone="border-purple-500"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Teacher Schedule</h2>
              <Link className="text-sm text-primary-600" to="/teacher/classes">
                View Classes
              </Link>
            </div>
            <div className="space-y-3">
              {todaySchedule.length ? (
                todaySchedule.map((item, idx) => (
                  <div key={`${item.classId}-${idx}`} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-gray-900 dark:text-white">{item.subject}</p>
                      <span className="text-xs text-gray-500 dark:text-gray-300">Period {item.period}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {item.className} | {item.branch} Sem {item.semester}
                      {item.section ? ` | Section ${item.section}` : ""}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatTime(item.startTime)} - {formatTime(item.endTime)}
                    </p>
                    <Link to={`/teacher/attendance?class=${item.classId}`} className="inline-block mt-3 btn-primary">
                      Mark Attendance
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No schedule for today.</p>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Attendance Overview</h2>
              <Link className="text-sm text-primary-600" to="/teacher/attendance">
                Open Attendance
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Marked Today</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{attendance.total || 0}</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-xs text-green-700 dark:text-green-300">Present</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">{attendance.present || 0}</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-xs text-red-700 dark:text-red-300">Absent</p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-300">{attendance.absent || 0}</p>
              </div>
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-xs text-yellow-700 dark:text-yellow-300">Late</p>
                <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{attendance.late || 0}</p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/teacher/attendance" className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 text-center">
                <FaCheckCircle className="mx-auto text-primary-600 text-2xl mb-2" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Mark Attendance</span>
              </Link>
              <Link to="/teacher/assignments" className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 text-center">
                <FaFileAlt className="mx-auto text-primary-600 text-2xl mb-2" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Manage Assignments</span>
              </Link>
              <Link to="/teacher/classes" className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 text-center">
                <FaUsers className="mx-auto text-primary-600 text-2xl mb-2" />
                <span className="text-sm text-gray-700 dark:text-gray-300">My Classes</span>
              </Link>
              <Link to="/teacher/complaints" className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 text-center">
                <FaBell className="mx-auto text-primary-600 text-2xl mb-2" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Complaints</span>
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Recent Notices</h2>
            <div className="space-y-3">
              {(data?.recentNotices || []).length ? (
                (data.recentNotices || []).map((notice) => (
                  <div key={notice._id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-medium text-gray-900 dark:text-white">{notice.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">{notice.content}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatDate(notice.createdAt)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No recent notices.</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Pending Fees</h2>
              <FaMoneyBillWave className="text-green-500" />
            </div>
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
  );
};

export default TeacherDashboard;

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
