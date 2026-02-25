import moment from 'moment'

export const formatDate = (date, format = 'DD MMM YYYY') => {
  return moment(date).format(format)
}

export const formatDateTime = (date, format = 'DD MMM YYYY, hh:mm A') => {
  return moment(date).format(format)
}

export const formatTime = (time, format = 'hh:mm A') => {
  return moment(time, 'HH:mm').format(format)
}

export const timeAgo = (date) => {
  return moment(date).fromNow()
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0
  }).format(amount)
}

export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num)
}

export const formatPercentage = (value, total) => {
  if (total === 0) return '0%'
  return `${((value / total) * 100).toFixed(1)}%`
}

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const truncateText = (text, length = 50) => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

export const getInitials = (name) => {
  if (!name) return 'U'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export const titleCase = (str) => {
  if (!str) return ''
  return str.split(' ').map(word => capitalize(word)).join(' ')
}

export const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
}