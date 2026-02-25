import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaTrophy, 
  FaMedal, 
  FaStar,
  FaRocket,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaArrowUp,
  FaGift,
  FaAward
} from 'react-icons/fa'
import { studentAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate } from '../../utils/helpers'

const StudentGamification = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGamificationData()
  }, [])

  const fetchGamificationData = async () => {
    try {
      const { data } = await studentAPI.getPoints()
      setData(data)
    } catch (error) {
      console.error('Failed to fetch gamification data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getLevelColor = (level) => {
    const colors = ['bronze', 'gray', 'blue', 'purple', 'yellow']
    return colors[Math.min(level - 1, colors.length - 1)] || 'yellow'
  }

  const getLevelIcon = (level) => {
    if (level >= 5) return <FaTrophy className="text-yellow-500" />
    if (level >= 3) return <FaMedal className="text-blue-500" />
    return <FaStar className="text-gray-500" />
  }

  const getProgressToNextLevel = () => {
    if (!data?.nextBadge) return 100
    const currentLevelPoints = (data.level - 1) * 100
    const nextLevelPoints = data.level * 100
    const progress = ((data.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100
    return Math.min(progress, 100)
  }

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
          <div className="flex items-center space-x-3">
            <FaTrophy className="text-3xl text-yellow-500" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gamification</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Earn points, unlock badges, and track your achievements
              </p>
            </div>
          </div>
        </motion.div>

        {/* Level & Points Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-8 mb-8 text-white"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center">
                {getLevelIcon(data?.level || 1)}
              </div>
              <div>
                <p className="text-sm text-primary-100">Current Level</p>
                <p className="text-4xl font-bold">Level {data?.level || 1}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-primary-100">Total Points</p>
              <p className="text-4xl font-bold">{data?.points || 0}</p>
            </div>
          </div>

          {/* Progress to next level */}
          {data?.nextBadge && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>Progress to {data.nextBadge.name}</span>
                <span>{data.points % 100}/100</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${getProgressToNextLevel()}%` }}
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Badges Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Your Badges
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {data?.badges?.map((badge, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg text-center transition-all ${
                  badge.achieved
                    ? 'bg-primary-50 dark:bg-primary-900/20'
                    : 'bg-gray-50 dark:bg-gray-700 opacity-50'
                }`}
              >
                <div className="text-4xl mb-2">{badge.icon}</div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                  {badge.name}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {badge.achieved ? 'Achieved' : `${badge.threshold} points needed`}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Next Reward & Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Next Reward */}
          {data?.nextBadge && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center space-x-3 mb-6">
                <FaGift className="text-2xl text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Next Reward
                </h2>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 rounded-xl">
                <div className="text-6xl mb-4">{data.nextBadge.icon}</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {data.nextBadge.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {data.nextBadge.pointsNeeded} more points needed
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${((data.points % 100) / 100) * 100}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <FaClock className="text-2xl text-primary-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
            </div>

            <div className="space-y-4">
              {data?.activities?.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {activity.type === 'assignment' ? (
                      <FaCheckCircle className="text-green-600" />
                    ) : (
                      <FaCalendarAlt className="text-blue-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(activity.date)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-green-600">
                    +{activity.points}
                  </span>
                </div>
              ))}

              {data?.activities?.length === 0 && (
                <div className="text-center py-8">
                  <FaStar className="text-4xl text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No activity yet. Start earning points!
                  </p>
                </div>
              )}
            </div>

            {data?.activities?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Total Points Earned</span>
                  <span className="font-bold text-primary-600">{data.points}</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Leaderboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FaArrowUp className="text-2xl text-primary-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Leaderboard
              </h2>
            </div>
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View Full Leaderboard
            </button>
          </div>

          <div className="space-y-3">
            {/* Sample leaderboard data - In real app, fetch from API */}
            {[1, 2, 3, 4, 5].map((position) => (
              <div
                key={position}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                    position === 1 ? 'bg-yellow-100 text-yellow-600' :
                    position === 2 ? 'bg-gray-300 text-gray-600' :
                    position === 3 ? 'bg-orange-100 text-orange-600' :
                    'bg-gray-200 dark:bg-gray-600 text-gray-500'
                  }`}>
                    {position}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {position === 1 ? 'You' : `Student ${position}`}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {position === 1 ? 'Computer Science' : 'Information Technology'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <FaStar className="text-yellow-500" />
                  <span className="font-bold text-gray-900 dark:text-white">
                    {position === 1 ? data?.points : 1500 - position * 100}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default StudentGamification