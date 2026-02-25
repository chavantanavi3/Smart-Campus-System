import { motion } from 'framer-motion'

const Skeleton = ({ className = '', width, height, circle = false }) => {
  const style = {
    width: width,
    height: circle ? width : height,
    borderRadius: circle ? '50%' : undefined
  }

  return (
    <motion.div
      className={`bg-gray-200 dark:bg-gray-700 ${className}`}
      style={style}
      animate={{
        opacity: [0.7, 1, 0.7]
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "linear"
      }}
    />
  )
}

export default Skeleton