import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUtensils, 
  FaCoffee,
  FaSun,
  FaCookieBite,
  FaMoon,
  FaPlus,
  FaMinus,
  FaShoppingCart,
  FaHistory,
  FaCheckCircle,
  FaTimesCircle,
  FaClock
} from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDate, formatCurrency } from '../../utils/helpers'

const StudentMess = () => {
  const [menu, setMenu] = useState({})
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }))
  const [cart, setCart] = useState({
    breakfast: [],
    lunch: [],
    snacks: [],
    dinner: []
  })
  const [showCart, setShowCart] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [menuData, ordersData] = await Promise.all([
        fetchMenu(),
        studentAPI.getMessOrders()
      ])
      setOrders(ordersData.data.orders || [])
    } catch (error) {
      toast.error('Failed to fetch mess data')
    } finally {
      setLoading(false)
    }
  }

  const fetchMenu = async () => {
    const menuData = {}
    for (const day of days) {
      try {
        const { data } = await studentAPI.getMessMenu(day)
        menuData[day] = data.menu || {
          breakfast: [],
          lunch: [],
          snacks: [],
          dinner: [],
          specialItems: []
        }
      } catch (error) {
        console.error(`Failed to fetch menu for ${day}:`, error)
      }
    }
    setMenu(menuData)
  }

  const addToCart = (mealType, item) => {
    setCart(prev => ({
      ...prev,
      [mealType]: [...prev[mealType], item]
    }))
    toast.success(`Added ${item} to cart`)
  }

  const removeFromCart = (mealType, index) => {
    setCart(prev => ({
      ...prev,
      [mealType]: prev[mealType].filter((_, i) => i !== index)
    }))
  }

  const getCartTotal = () => {
    let total = 0
    Object.values(cart).forEach(items => {
      total += items.length * 50 // Assume each item costs ₹50
    })
    return total
  }

  const getCartItemCount = () => {
    return Object.values(cart).reduce((acc, items) => acc + items.length, 0)
  }

  const handlePlaceOrder = async () => {
    const items = []
    Object.entries(cart).forEach(([mealType, mealItems]) => {
      mealItems.forEach(item => {
        items.push({
          name: item,
          quantity: 1,
          price: 50
        })
      })
    })

    if (items.length === 0) {
      toast.error('Cart is empty')
      return
    }

    setOrderLoading(true)
    try {
      await studentAPI.createMessOrder({
        date: new Date(),
        mealType: 'custom',
        items,
        totalAmount: getCartTotal()
      })
      toast.success('Order placed successfully!')
      setCart({ breakfast: [], lunch: [], snacks: [], dinner: [] })
      setShowCart(false)
      fetchData()
    } catch (error) {
      toast.error('Failed to place order')
    } finally {
      setOrderLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'confirmed': return <FaCheckCircle className="text-green-600" />
      case 'served': return <FaCheckCircle className="text-blue-600" />
      case 'cancelled': return <FaTimesCircle className="text-red-600" />
      default: return <FaClock className="text-yellow-600" />
    }
  }

  const MealSection = ({ title, icon: Icon, mealType, items }) => (
    <div className="mb-6">
      <div className="flex items-center space-x-2 mb-3">
        <Icon className="text-primary-600" />
        <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
          >
            <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
            <button
              onClick={() => addToCart(mealType, item)}
              className="p-1 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/20 rounded transition-colors"
              disabled={cart[mealType].includes(item)}
            >
              <FaPlus size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )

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
              <FaUtensils className="text-3xl text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mess Pre-Order</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Pre-order your meals and avoid the queue
                </p>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex space-x-3">
              <button
                onClick={() => setShowHistory(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <FaHistory />
                <span>Order History</span>
              </button>
              <button
                onClick={() => setShowCart(true)}
                className="btn-primary flex items-center space-x-2 relative"
              >
                <FaShoppingCart />
                <span>Cart</span>
                {getCartItemCount() > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {getCartItemCount()}
                  </span>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Day Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {days.map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedDay === day
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Today's Menu */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Menu for {selectedDay}
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <MealSection title="Breakfast" icon={FaCoffee} mealType="breakfast" items={menu[selectedDay]?.breakfast || []} />
              <MealSection title="Lunch" icon={FaSun} mealType="lunch" items={menu[selectedDay]?.lunch || []} />
            </div>
            <div>
              <MealSection title="Snacks" icon={FaCookieBite} mealType="snacks" items={menu[selectedDay]?.snacks || []} />
              <MealSection title="Dinner" icon={FaMoon} mealType="dinner" items={menu[selectedDay]?.dinner || []} />
            </div>
          </div>

          {menu[selectedDay]?.specialItems?.length > 0 && (
            <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                Today's Specials
              </h3>
              <div className="flex flex-wrap gap-2">
                {menu[selectedDay].specialItems.map((item, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200 rounded-full text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Your Cart
            </h2>

            <div className="space-y-4">
              {Object.entries(cart).map(([mealType, items]) => (
                items.length > 0 && (
                  <div key={mealType}>
                    <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2 capitalize">
                      {mealType}
                    </h3>
                    <div className="space-y-2">
                      {items.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                        >
                          <span className="text-gray-700 dark:text-gray-300">{item}</span>
                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-medium">₹50</span>
                            <button
                              onClick={() => removeFromCart(mealType, index)}
                              className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                            >
                              <FaMinus size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))}

              {getCartItemCount() === 0 && (
                <div className="text-center py-8">
                  <FaShoppingCart className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Your cart is empty
                  </p>
                </div>
              )}

              {getCartItemCount() > 0 && (
                <>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium text-gray-900 dark:text-white">Subtotal</span>
                      <span className="font-bold text-primary-600">{formatCurrency(getCartTotal())}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      * Each item is ₹50
                    </p>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={handlePlaceOrder}
                      disabled={orderLoading}
                      className="flex-1 btn-primary flex items-center justify-center space-x-2"
                    >
                      {orderLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <FaShoppingCart />
                          <span>Place Order</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setShowCart(false)}
                      className="flex-1 btn-secondary"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Order History Modal */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Order History
            </h2>

            <div className="space-y-4">
              {orders.length > 0 ? (
                orders.map((order, index) => (
                  <div
                    key={order._id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(order.status)}
                        <span className={`badge badge-${
                          order.status === 'confirmed' ? 'success' : 
                          order.status === 'served' ? 'info' :
                          order.status === 'cancelled' ? 'danger' : 'warning'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="space-y-1 mb-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            {item.name} x{item.quantity}
                          </span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
                      <span className="font-medium text-gray-900 dark:text-white">Total</span>
                      <span className="font-bold text-primary-600">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <FaHistory className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No orders yet
                  </p>
                </div>
              )}

              <button
                onClick={() => setShowHistory(false)}
                className="w-full btn-secondary mt-4"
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

export default StudentMess