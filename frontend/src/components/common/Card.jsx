import { motion } from 'framer-motion'

const Card = ({ children, className = '', onClick, hoverable = true, padded = true }) => {
  return (
    <motion.div
      whileHover={hoverable ? { scale: 1.02 } : undefined}
      onClick={onClick}
      className={`
        bg-white dark:bg-gray-800 rounded-xl shadow-lg
        ${padded ? 'p-6' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${hoverable ? 'hover:shadow-xl transition-all' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}

export default Card