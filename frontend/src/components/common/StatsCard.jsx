import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const StatsCard = ({ title, value, icon: Icon, color = 'primary', link, trend, trendValue }) => {
  const colors = {
    primary: {
      bg: 'bg-primary-100 dark:bg-primary-900/20',
      text: 'text-primary-600',
      icon: 'text-primary-600'
    },
    green: {
      bg: 'bg-green-100 dark:bg-green-900/20',
      text: 'text-green-600',
      icon: 'text-green-600'
    },
    yellow: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/20',
      text: 'text-yellow-600',
      icon: 'text-yellow-600'
    },
    red: {
      bg: 'bg-red-100 dark:bg-red-900/20',
      text: 'text-red-600',
      icon: 'text-red-600'
    },
    purple: {
      bg: 'bg-purple-100 dark:bg-purple-900/20',
      text: 'text-purple-600',
      icon: 'text-purple-600'
    }
  }

  const CardContent = () => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 ${colors[color].bg} rounded-lg`}>
          <Icon className={`text-2xl ${colors[color].icon}`} />
        </div>
        {trend && (
          <span className={`text-sm font-semibold ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
        {value}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm">
        {title}
      </p>
      {trendValue && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          {trendValue}
        </p>
      )}
    </motion.div>
  )

  if (link) {
    return (
      <Link to={link}>
        <CardContent />
      </Link>
    )
  }

  return <CardContent />
}

export default StatsCard