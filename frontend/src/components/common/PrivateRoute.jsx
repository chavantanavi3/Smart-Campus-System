import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'

const getDefaultRouteByRole = (role) => {
  switch (String(role || '').trim().toLowerCase()) {
    case 'superadmin':
      return '/super-admin'
    case 'admin':
      return '/admin'
    case 'branchadmin':
      return '/branch/dashboard'
    case 'teacher':
      return '/teacher/dashboard'
    case 'student':
      return '/student/dashboard'
    case 'parent':
      return '/parent/dashboard'
    default:
      return '/'
  }
}

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()
  const userRole = String(user?.role || '').trim().toLowerCase()
  const allowedRoleSet = new Set(allowedRoles.map((role) => String(role).trim().toLowerCase()))

  // Show loader while checking auth
  if (loading) {
    return <LoadingSpinner fullScreen />
  }

  // For dashboard routes, always allow access for testing
  if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/teacher') || location.pathname.startsWith('/student') || location.pathname.startsWith('/parent') || location.pathname.startsWith('/branch') || location.pathname.startsWith('/super-admin')) {
    // Create mock user if doesn't exist
    if (!user) {
      const mockUser = {
        id: 'test-user',
        name: 'Test User',
        email: 'test@example.com',
        role: location.pathname.startsWith('/admin') ? 'admin' : 
              location.pathname.startsWith('/teacher') ? 'teacher' : 
              location.pathname.startsWith('/student') ? 'student' : 
              location.pathname.startsWith('/parent') ? 'parent' : 
              location.pathname.startsWith('/branch') ? 'branchadmin' : 'superadmin'
      }
      // Set user immediately without reload
      localStorage.setItem('user', JSON.stringify(mockUser))
      // Force update auth context by triggering a state change
      window.dispatchEvent(new Event('storage'))
    }
    return children
  }

  // If not logged in (for non-dashboard routes)
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // If role not allowed
  if (
    allowedRoles.length > 0 &&
    (!user || !allowedRoleSet.has(userRole))
  ) {
    return <Navigate to={getDefaultRouteByRole(userRole)} replace />
  }

  return children
}

export default PrivateRoute
