import { motion, AnimatePresence } from 'framer-motion'
import { FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaTimes } from 'react-icons/fa'
import { useState } from 'react'

const Alert = ({ type = 'info', title, message, dismissible = true, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(true)

  const types = {
    info: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-800 dark:text-blue-200',
      icon: FaInfoCircle,
      iconColor: 'text-blue-600'
    },
    success: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-200 dark:border-green-800',
      text: 'text-green-800 dark:text-green-200',
      icon: FaCheckCircle,
      iconColor: 'text-green-600'
    },
    warning: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      text: 'text-yellow-800 dark:text-yellow-200',
      icon: FaExclamationTriangle,
      iconColor: 'text-yellow-600'
    },
    error: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-200',
      icon: FaTimesCircle,
      iconColor: 'text-red-600'
    }
  }

  const currentType = types[type]

  const handleDismiss = () => {
    setIsVisible(false)
    onDismiss?.()
  }

  if (!isVisible) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={`${currentType.bg} ${currentType.border} border rounded-lg p-4 relative`}
      >
        <div className="flex items-start space-x-3">
          <currentType.icon className={`${currentType.iconColor} text-xl flex-shrink-0 mt-0.5`} />
          <div className="flex-1">
            {title && (
              <h4 className={`font-semibold ${currentType.text} mb-1`}>
                {title}
              </h4>
            )}
            <p className={`text-sm ${currentType.text}`}>
              {message}
            </p>
          </div>
          {dismissible && (
            <button
              onClick={handleDismiss}
              className={`${currentType.text} hover:opacity-75 transition-opacity`}
            >
              <FaTimes />
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export default Alert