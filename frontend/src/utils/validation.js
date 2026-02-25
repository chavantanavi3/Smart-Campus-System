export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePhone = (phone) => {
  const re = /^[6-9]\d{9}$/
  return re.test(phone)
}

export const validatePassword = (password) => {
  return password.length >= 6
}

export const validateRollNumber = (rollNumber) => {
  const re = /^[A-Z0-9]{2,20}$/i
  return re.test(rollNumber)
}

export const validateEmployeeId = (employeeId) => {
  const re = /^[A-Z0-9/]{3,20}$/i
  return re.test(employeeId)
}

export const validateRequired = (value) => {
  return value && value.trim().length > 0
}

export const validateMinLength = (value, min) => {
  return value && value.length >= min
}

export const validateMaxLength = (value, max) => {
  return !value || value.length <= max
}

export const validateNumber = (value) => {
  return !isNaN(value) && parseFloat(value) > 0
}

export const validateSemester = (semester) => {
  return semester >= 1 && semester <= 8
}

export const validateMarks = (marks, total) => {
  return marks >= 0 && marks <= total
}