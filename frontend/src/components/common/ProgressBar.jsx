import { motion } from 'framer-motion'

const ProgressBar = ({ value, max = 100, color = 'primary', showLabel = true, size = 'md', animated = true }) => {
  const percentage = Math.min((value / max) * 100, 100)

  const colors = {
    primary: 'bg-primary-600',
    green: 'bg-green-600',
    yellow: 'bg-yellow-600',
    red: 'bg-red-600',
    blue: 'bg-blue-600',
    purple: 'bg-purple-600'
  }

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4'
  }

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {percentage.toFixed(1)}%
          </span>
        </div>
      )}
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ${sizes[size]}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: animated ? 0.5 : 0 }}
          className={`${colors[color]} ${sizes[size]} rounded-full`}
        />
      </div>
    </div>
  )
}

export default ProgressBar