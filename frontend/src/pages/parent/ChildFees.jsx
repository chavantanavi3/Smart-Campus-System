import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { 
  FaCreditCard, 
  FaDownload,
  FaArrowLeft,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaRupeeSign,
  FaHistory,
  FaFileInvoice
} from 'react-icons/fa'
import { parentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, formatCurrency } from '../../utils/helpers'
import {
  PieChart, Pie, Cell,
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const ChildFees = () => {
  const { childId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [showReceiptModal, setShowReceiptModal] = useState(false)

  useEffect(() => {
    fetchFees()
  }, [childId])

  const fetchFees = async () => {
    try {
      const { data } = await parentAPI.getChildFees(childId)
      setData(data)
    } catch (error) {
      console.error('Failed to fetch fees:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment)
    setShowReceiptModal(true)
  }

  const handleDownloadReceipt = () => {
    // In a real app, this would generate a PDF
    toast.success('Receipt downloaded successfully')
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'success': return <FaCheckCircle className="text-green-600" />
      case 'pending': return <FaClock className="text-yellow-600" />
      case 'failed': return <FaExclamationTriangle className="text-red-600" />
      default: return null
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'success': return 'green'
      case 'pending': return 'yellow'
      case 'failed': return 'red'
      default: return 'gray'
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  // Prepare chart data
  const pieData = Object.entries(data?.paymentsByType || {}).map(([type, stats]) => ({
    name: type,
    value: stats.paid
  }))

  const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6']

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
                Fees & Payments: {data?.child?.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Track fee payments and dues
              </p>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Paid</p>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(data?.fees?.summary?.totalPaid || 0)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending Dues</p>
            <p className="text-3xl font-bold text-yellow-600">
              {formatCurrency(data?.fees?.summary?.totalPending || 0)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Payments</p>
            <p className="text-3xl font-bold text-primary-600">
              {data?.fees?.summary?.completedCount || 0}
            </p>
          </div>
        </motion.div>

        {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Payment Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Payment Distribution
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {data?.fees?.definitions?.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Assigned Fees</h3>
                <div className="space-y-3">
                  {data.fees.definitions.map((fee) => (
                    <div
                      key={fee._id}
                      className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{fee.title}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{fee.description || '—'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-red-600 dark:text-red-400">₹{fee.amount}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {fee.dueDate ? `Due: ${new Date(fee.dueDate).toLocaleDateString()}` : 'No due date'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Payment History Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Payment History
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.fees?.payments?.slice(-6) || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="paymentDate" tickFormatter={(date) => formatDate(date, 'MMM DD')} />
                  <YAxis />
                  <Tooltip labelFormatter={(label) => formatDate(label)} />
                  <Bar dataKey="amount" fill="#3b82f6" name="Amount" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Payment by Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Payment by Type
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(data?.paymentsByType || {}).map(([type, stats]) => (
              <div key={type} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3 capitalize">
                  {type} Fee
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Total:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(stats.total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Paid:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(stats.paid)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Pending:</span>
                    <span className="font-medium text-yellow-600">
                      {formatCurrency(stats.pending)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${(stats.paid / stats.total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Payment History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <FaHistory />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Payment History
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Transaction ID</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Description</th>
                  <th className="table-header">Amount</th>
                  <th className="table-header">Method</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {data?.fees?.payments?.map((payment) => (
                  <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="table-cell">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="table-cell font-mono text-sm">
                      {payment.transactionId}
                    </td>
                    <td className="table-cell capitalize">
                      {payment.type}
                    </td>
                    <td className="table-cell">
                      {payment.description || '-'}
                    </td>
                    <td className="table-cell font-bold text-primary-600">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="table-cell capitalize">
                      {payment.paymentMethod}
                    </td>
                    <td className="table-cell">
                      <span className={`badge badge-${getStatusColor(payment.status)} flex items-center space-x-1 w-fit`}>
                        {getStatusIcon(payment.status)}
                        <span className="ml-1 capitalize">{payment.status}</span>
                      </span>
                    </td>
                    <td className="table-cell">
                      {payment.status === 'success' && (
                        <button
                          onClick={() => handleViewReceipt(payment)}
                          className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        >
                          <FaFileInvoice />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data?.fees?.payments?.length === 0 && (
              <div className="text-center py-12">
                <FaCreditCard className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No payment history
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Payments will appear here once made
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Receipt Modal */}
      {showReceiptModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Receipt</h2>
              <p className="text-gray-600 dark:text-gray-400">BSP College of Engineering</p>
            </div>

            <div className="space-y-4">
              {/* Receipt Header */}
              <div className="flex justify-between items-start pb-4 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Receipt No.</p>
                  <p className="font-mono font-medium text-gray-900 dark:text-white">
                    {selectedPayment.receiptNumber}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatDate(selectedPayment.paymentDate, 'DD MMM YYYY')}
                  </p>
                </div>
              </div>

              {/* Student Details */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Student Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Name</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {data?.child?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Roll Number</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {data?.child?.rollNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Branch</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {data?.child?.branch}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Semester</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {data?.child?.semester}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Transaction ID</span>
                    <span className="font-mono font-medium text-gray-900 dark:text-white">
                      {selectedPayment.transactionId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Payment Type</span>
                    <span className="capitalize font-medium text-gray-900 dark:text-white">
                      {selectedPayment.type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Payment Method</span>
                    <span className="capitalize font-medium text-gray-900 dark:text-white">
                      {selectedPayment.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Description</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedPayment.description || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">Total Amount</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {formatCurrency(selectedPayment.amount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  This is a computer generated receipt. No signature required.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={handleDownloadReceipt}
                    className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  >
                    <FaDownload />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowReceiptModal(false)
                      setSelectedPayment(null)
                    }}
                    className="flex-1 btn-secondary"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ChildFees
