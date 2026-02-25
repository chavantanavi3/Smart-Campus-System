import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const AdminPayments = () => {
  const [payments, setPayments] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    from: '',
    to: '',
    search: ''
  })

  useEffect(() => {
    fetchData()
  }, [filters])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [paymentsRes, analyticsRes] = await Promise.all([
        adminAPI.getPayments(filters),
        adminAPI.getPaymentAnalytics()
      ])
      setPayments(paymentsRes.data.payments)
      setAnalytics(analyticsRes.data.analytics)
    } catch (error) {
      toast.error('Failed to fetch payment data')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters({
      ...filters,
      [name]: value
    })
  }

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment)
    setShowModal(true)
  }

  const handleDownloadReceipt = async (id) => {
    try {
      const response = await adminAPI.downloadReceipt(id)
      // Handle file download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `receipt-${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Receipt downloaded successfully')
    } catch (error) {
      toast.error('Failed to download receipt')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      success: 'green',
      pending: 'yellow',
      failed: 'red',
      refunded: 'purple'
    }
    return colors[status] || 'gray'
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'success': return <FaCheckCircle />
      case 'pending': return <FaClock />
      case 'failed': return <FaTimesCircle />
      default: return null
    }
  }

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
          <div className="flex items-center space-x-3">
            <FaCreditCard className="text-3xl text-primary-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payment Management</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Track and manage all student payments, fees, and receipts
              </p>
            </div>
          </div>
        </motion.div>

        {/* Analytics Cards */}
        {analytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(analytics.totalRevenue || 0)}
              </p>
              <p className="text-xs text-green-600 mt-2">↑ 12% from last month</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.stats?.totalPayments || 0}
              </p>
              <p className="text-xs text-gray-500 mt-2">{analytics.stats?.successfulPayments || 0} successful</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-600">
                {formatCurrency(analytics.stats?.pendingAmount || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-2">{analytics.stats?.pendingPayments || 0} pending</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Average Transaction</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(analytics.stats?.averageAmount || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Per payment</p>
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Monthly Revenue
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.monthlyRevenue || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Payment Types Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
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
                    data={analytics?.paymentsByType || []}
                    dataKey="total"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {(analytics?.paymentsByType || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="search"
                placeholder="Search by student..."
                value={filters.search}
                onChange={handleFilterChange}
                className="input-field pl-10"
              />
            </div>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="success">Success</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Types</option>
              <option value="tuition">Tuition Fee</option>
              <option value="hostel">Hostel Fee</option>
              <option value="mess">Mess Fee</option>
              <option value="library">Library Fee</option>
              <option value="exam">Exam Fee</option>
              <option value="other">Other</option>
            </select>
            <input
              type="date"
              name="from"
              value={filters.from}
              onChange={handleFilterChange}
              className="input-field"
              placeholder="From Date"
            />
            <input
              type="date"
              name="to"
              value={filters.to}
              onChange={handleFilterChange}
              className="input-field"
              placeholder="To Date"
            />
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setFilters({
                status: '',
                type: '',
                from: '',
                to: '',
                search: ''
              })}
              className="btn-secondary flex items-center space-x-2"
            >
              <FaFilter />
              <span>Clear Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Payments Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          {loading ? (
            <div className="py-20">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="table-header">Student</th>
                    <th className="table-header">Transaction ID</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Type</th>
                    <th className="table-header">Method</th>
                    <th className="table-header">Date</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {payments.map((payment, index) => (
                    <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                            <FaUserGraduate className="text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium">{payment.student?.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{payment.student?.rollNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell font-mono text-sm">{payment.transactionId}</td>
                      <td className="table-cell font-semibold">{formatCurrency(payment.amount)}</td>
                      <td className="table-cell capitalize">{payment.type}</td>
                      <td className="table-cell uppercase">{payment.paymentMethod}</td>
                      <td className="table-cell">{formatDate(payment.paymentDate)}</td>
                      <td className="table-cell">
                        <span className={`badge badge-${getStatusColor(payment.status)} flex items-center space-x-1 w-fit`}>
                          {getStatusIcon(payment.status)}
                          <span className="ml-1">{payment.status}</span>
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewDetails(payment)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => handleDownloadReceipt(payment._id)}
                            className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                          >
                            <FaFilePdf />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {payments.length === 0 && (
                <div className="text-center py-12">
                  <FaCreditCard className="text-6xl text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No payments found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try adjusting your filters
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Payment Details Modal */}
      {showModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Payment Details
            </h2>

            <div className="space-y-4">
              {/* Transaction Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Transaction Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Transaction ID</p>
                    <p className="font-mono text-gray-900 dark:text-white">{selectedPayment.transactionId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Receipt Number</p>
                    <p className="font-mono text-gray-900 dark:text-white">{selectedPayment.receiptNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Amount</p>
                    <p className="text-xl font-bold text-primary-600">{formatCurrency(selectedPayment.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                    <span className={`badge badge-${getStatusColor(selectedPayment.status)}`}>
                      {selectedPayment.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Student Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Student Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedPayment.student?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Roll Number</p>
                    <p className="text-gray-900 dark:text-white">{selectedPayment.student?.rollNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Branch</p>
                    <p className="text-gray-900 dark:text-white">{selectedPayment.student?.branch}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Semester</p>
                    <p className="text-gray-900 dark:text-white">{selectedPayment.student?.semester}</p>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Payment Type</p>
                    <p className="capitalize text-gray-900 dark:text-white">{selectedPayment.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Payment Method</p>
                    <p className="uppercase text-gray-900 dark:text-white">{selectedPayment.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                    <p className="text-gray-900 dark:text-white">{formatDate(selectedPayment.paymentDate, 'DD MMM YYYY, hh:mm A')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Academic Year</p>
                    <p className="text-gray-900 dark:text-white">{selectedPayment.academicYear}</p>
                  </div>
                </div>
                {selectedPayment.description && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
                    <p className="text-gray-900 dark:text-white">{selectedPayment.description}</p>
                    </div>
                )}
              </div>
            {/*Actions */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => handleDownloadReceipt(selectedPayment._id)}
                className="flex-1 btn-primary flex items-center justify-center space-x-2"
              >
                <FaFilePdf />
                <span>Download Receipt</span>
              </button>
              <button
              onClick={() => {
                setShowModal(false)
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
export default AdminPayments
