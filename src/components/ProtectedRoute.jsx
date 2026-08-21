// Guards routes that require a logged-in user. Optionally restricts by role.
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRole }) {
  // Get the currently logged-in user from the shared authentication context.
  const { user: currentUser } = useAuth()

  // Visitors must log in before they can open a protected page.
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  // A logged-in user is redirected if their role cannot access this page.
  if (allowedRole && currentUser.role !== allowedRole) {
    return <Navigate to="/login" replace />
  }

  // Render the requested page after all access checks pass.
  return children
}
