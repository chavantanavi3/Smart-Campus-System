import { useState } from 'react'
import { FaUser } from 'react-icons/fa'

const Avatar = ({ src, name, size = 'md', shape = 'circle' }) => {
  const [error, setError] = useState(false)

  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl'
  }

  const shapes = {
    circle: 'rounded-full',
    square: 'rounded-lg'
  }

  const getInitials = () => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (src && !error) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        onError={() => setError(true)}
        className={`${sizes[size]} ${shapes[shape]} object-cover`}
      />
    )
  }

  return (
    <div
      className={`${sizes[size]} ${shapes[shape]} bg-primary-100 dark:bg-primary-900 flex items-center justify-center`}
    >
      {name ? (
        <span className="font-medium text-primary-600 dark:text-primary-300">
          {getInitials()}
        </span>
      ) : (
        <FaUser className="text-primary-600 dark:text-primary-300" />
      )}
    </div>
  )
}

export default Avatar