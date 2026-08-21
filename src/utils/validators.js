// Simple validation helpers used by every form in the app.
// Each function returns an error string, or an empty string when the value is valid.

export function isRequired(value) {
  if (value === null || value === undefined) return 'This field is required'
  if (typeof value === 'string' && value.trim() === '') return 'This field is required'
  return ''
}

export function isValidEmail(email) {
  if (!email) return 'Email is required'
  // Basic, beginner-friendly email pattern - good enough for client-side checks.
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(email)) return 'Enter a valid email address'
  return ''
}

export function isValidPassword(password) {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  return ''
}

export function maxLength(value, max, fieldName = 'This field') {
  if (value && value.length > max) return `${fieldName} must be at most ${max} characters`
  return ''
}

// Only letters, numbers, spaces and - / | . are allowed for project names.
export function isValidProjectName(value) {
  const requiredError = isRequired(value)
  if (requiredError) return requiredError
  if (value.length > 150) return 'Project name must be at most 150 characters'
  const allowedPattern = /^[a-zA-Z0-9\s\-/|.]+$/
  if (!allowedPattern.test(value)) {
    return 'Only letters, numbers, spaces and - / | . are allowed'
  }
  return ''
}

// Checks whether a number is prime (used for story point validation).
function isPrime(number) {
  const n = Number(number)
  if (!Number.isInteger(n) || n < 2) return false
  for (let i = 2; i <= Math.sqrt(n); i += 1) {
    if (n % i === 0) return false
  }
  return true
}

export function isValidStoryPoint(value) {
  if (value === '' || value === null || value === undefined) return 'Story point is required'
  if (!isPrime(value)) return 'Story point must be a prime number (2, 3, 5, 7, 11...)'
  return ''
}

export function isPositiveNumber(value) {
  const n = Number(value)
  if (value === '' || value === null || value === undefined) return 'This field is required'
  if (!Number.isFinite(n) || n <= 0) return 'Must be a positive number'
  return ''
}

// Safely builds a RegExp from user input so a typo (like an unclosed bracket)
// never crashes the search feature.
export function safeRegExp(pattern, flags = 'i') {
  try {
    return new RegExp(pattern, flags)
  } catch {
    return null
  }
}

export function isEndDateValid(startDate, endDate) {
  if (!endDate) return 'End date is required'
  if (!startDate) return ''
  if (new Date(endDate) < new Date(startDate)) return 'End date cannot be before start date'
  return ''
}
