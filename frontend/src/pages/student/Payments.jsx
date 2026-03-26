import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCreditCard, 
  FaHistory,
  FaDownload,
  FaEye,
  FaRupeeSign,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaUniversity,
  FaMobile,
  FaWallet
} from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, formatCurrency } from '../../utils/helpers'
import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const StudentPayments = () => {
  const [payments, setPayments] = useState([])
  const [totals, setTotals] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    type: 'tuition',
    description: '',
    paymentMethod: 'card'
  })

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const { data } = await studentAPI.getPayments()
      setPayments(data.payments)
      setTotals(data.totals)
    } catch (error) {
      toast.error('Failed to fetch payment history')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const loadRazorpayScript = () => {
    if (window.Razorpay) return Promise.resolve(true)
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID
      if (!keyId) {
        toast.error('Razorpay Key ID missing in frontend env')
        return
      }

      const loaded = await loadRazorpayScript()
      if (!loaded) {
        toast.error('Failed to load Razorpay')
        return
      }

      setProcessing(true)
      const { data } = await studentAPI.createPaymentOrder(formData)

      const options = {
        key: keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'ShikshaSetu',
        description: formData.description || `${formData.type} payment`,
        order_id: data.order.id,
        method: {
          card: true,
          upi: true,
          netbanking: true,
          wallet: true,
        },
        handler: async (response) => {
          try {
            const verifyRes = await studentAPI.verifyPayment({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              paymentRecordId: data.paymentId,
            })
            toast.success('Payment successful!')
            setShowPaymentModal(false)
            setFormData({
              amount: '',
              type: 'tuition',
              description: '',
              paymentMethod: 'card'
            })
            fetchPayments()

            // Show receipt
            const receiptRes = await studentAPI.getReceipt(verifyRes.data.payment._id)
            setSelectedPayment(receiptRes.data.receipt)
            setShowReceiptModal(true)
          } catch (err) {
            toast.error(err.response?.data?.message || 'Payment verification failed')
          } finally {
            setProcessing(false)
          }
        },
        modal: {
          ondismiss: async () => {
            await studentAPI.markPaymentFailed({
              paymentRecordId: data.paymentId,
              reason: 'Checkout dismissed'
            })
            setProcessing(false)
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed')
      setProcessing(false)
    }
  }

  const handleViewReceipt = async (payment) => {
    try {
      const { data } = await studentAPI.getReceipt(payment._id)
      setSelectedPayment(data.receipt)
      setShowReceiptModal(true)
    } catch (error) {
      toast.error('Failed to load receipt')
    }
  }

  const handleDownloadReceipt = () => {
    // In a real app, this would generate a PDF
    toast.success('Receipt downloaded successfully')
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'success': return <FaCheckCircle className="text-green-600" />
      case 'pending': return <FaClock className="text-yellow-600" />
      case 'failed': return <FaTimesCircle className="text-red-600" />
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

  const getPaymentMethodIcon = (method) => {
    switch(method) {
      case 'card': return <FaCreditCard />
      case 'upi': return <FaMobile />
      case 'netbanking': return <FaUniversity />
      case 'wallet': return <FaWallet />
      default: return <FaCreditCard />
    }
  }

  // Prepare chart data
  const monthlyData = payments.reduce((acc, payment) => {
    if (payment.status === 'success') {
      const month = formatDate(payment.paymentDate, 'MMM YYYY')
      acc[month] = (acc[month] || 0) + payment.amount
    }
    return acc
  }, {})

  const chartData = Object.entries(monthlyData).map(([month, amount]) => ({
    month,
    amount
  }))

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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-3">
              <FaCreditCard className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payments</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Make payments and view transaction history
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
            >
              <FaCreditCard />
              <span>Make Payment</span>
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Paid</p>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(totals?.totalAmount || 0)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Transactions</p>
            <p className="text-3xl font-bold text-primary-600">
              {totals?.totalPayments || 0}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">
              {payments.filter(p => p.status === 'pending').length}
            </p>
          </div>
        </motion.div>

        {/* Chart */}
        {chartData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Payment History
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#3b82f6" name="Amount" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Payment History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <FaHistory />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Transaction History</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="table-header">Transaction ID</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Description</th>
                  <th className="table-header">Amount</th>
                  <th className="table-header">Method</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {payments.map((payment, index) => (
                  <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="table-cell font-mono text-sm">
                      {payment.transactionId}
                    </td>
                    <td className="table-cell">
                      {formatDate(payment.paymentDate)}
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
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        {getPaymentMethodIcon(payment.paymentMethod)}
                        <span className="capitalize">{payment.paymentMethod}</span>
                      </div>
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
                          <FaEye />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {payments.length === 0 && (
              <div className="text-center py-12">
                <FaCreditCard className="text-6xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No transactions found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Make your first payment to get started
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Make Payment
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Type
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="tuition">Tuition Fee</option>
                  <option value="hostel">Hostel Fee</option>
                  <option value="mess">Mess Fee</option>
                  <option value="library">Library Fee</option>
                  <option value="exam">Exam Fee</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter amount"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="2"
                  className="input-field"
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="card">Credit/Debit Card</option>
                  <option value="upi">UPI</option>
                  <option value="netbanking">Net Banking</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 btn-secondary"
                  disabled={processing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                  disabled={processing}
                >
                  {processing ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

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
              <p className="text-gray-600 dark:text-gray-400">{selectedPayment.college?.name}</p>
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
                    {formatDate(selectedPayment.date, 'DD MMM YYYY')}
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
                      {selectedPayment.student?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Roll Number</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedPayment.student?.rollNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Branch</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedPayment.student?.branch}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Semester</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedPayment.student?.semester}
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
                      {selectedPayment.payment?.type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Payment Method</span>
                    <span className="capitalize font-medium text-gray-900 dark:text-white">
                      {selectedPayment.payment?.method}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Description</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedPayment.payment?.description || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">Total Amount</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {formatCurrency(selectedPayment.payment?.amount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    This is a system generated receipt and does not require a physical signature.
                </p>
                <div className='flex space-x-3'></div>
                <button
                  onClick = {handleDownloadReceipt}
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
            </motion.div>
        </div>
                )}
    </div>
  )
}
export default StudentPayments 
