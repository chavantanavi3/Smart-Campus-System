import { motion } from 'framer-motion'
import { FaInbox } from 'react-icons/fa'

const EmptyState = ({ 
  icon: Icon = FaInbox, 
  title = 'No data found', 
  description = 'There are no items to display at the moment.',
  action,
  actionText = 'Create New'
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-12 px-4"
    >
      <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
        <Icon className="text-4xl text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
        {description}
      </p>
      {action && (
        <button
          onClick={action}
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {actionText}
        </button>
      )}
    </motion.div>
  )
}

export default EmptyState