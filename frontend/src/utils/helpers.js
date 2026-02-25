export const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  if (hour < 20) return 'Good Evening'
  return 'Good Night'
}

export const getStatusColor = (status) => {
  const colors = {
    present: 'green',
    absent: 'red',
    late: 'yellow',
    pending: 'yellow',
    approved: 'green',
    rejected: 'red',
    active: 'green',
    inactive: 'gray',
    success: 'green',
    failed: 'red',
    submitted: 'blue',
    graded: 'purple'
  }
  return colors[status?.toLowerCase()] || 'gray'
}

export const getRandomColor = () => {
  const colors = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
    '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key]
    if (!result[groupKey]) {
      result[groupKey] = []
    }
    result[groupKey].push(item)
    return result
  }, {})
}

export const sortBy = (array, key, direction = 'asc') => {
  return [...array].sort((a, b) => {
    if (direction === 'asc') {
      return a[key] > b[key] ? 1 : -1
    }
    return a[key] < b[key] ? 1 : -1
  })
}

export const filterBy = (array, key, value) => {
  return array.filter(item => item[key] === value)
}

export const searchInArray = (array, searchTerm, fields) => {
  if (!searchTerm) return array
  const term = searchTerm.toLowerCase()
  return array.filter(item => {
    return fields.some(field => {
      return item[field]?.toString().toLowerCase().includes(term)
    })
  })
}

export const downloadFile = (url, filename) => {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy:', err)
    return false
  }
}

export const generateId = () => {
  return Math.random().toString(36).substr(2, 9)
}

export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Format Date
export const formatDate = (date, format = 'DD MMM YYYY') => {
  if (!date) return '-'
  const d = new Date(date)

  if (format === 'MMM YYYY') {
    return d.toLocaleString('default', { month: 'short', year: 'numeric' })
  }

  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Format Currency
export const formatCurrency = (amount) => {
  if (!amount) return '₹0'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount)
}

// Format Number
export const formatNumber = (num) => {
  if (!num) return '0'
  return new Intl.NumberFormat('en-IN').format(num)
}

// Time Ago
export const timeAgo = (date) => {
  if (!date) return '-'
  const seconds = Math.floor((new Date() - new Date(date)) / 1000)

  const intervals = {
    year: 31536000,
    month: 2592000,
    day: 86400,
    hour: 3600,
    minute: 60
  }

  for (const key in intervals) {
    const interval = Math.floor(seconds / intervals[key])
    if (interval >= 1) {
      return `${interval} ${key}${interval > 1 ? 's' : ''} ago`
    }
  }

  return 'Just now'
}

// Format Time
export const formatTime = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}
