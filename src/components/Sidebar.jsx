// Sidebar navigation used on the Project Owner Dashboard.
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  // logout clears the user session; navigate changes the current page.
  const { logout } = useAuth()
  const navigateToPage = useNavigate()

  // End the session first, then return the user to the login page.
  function logOutAndReturnToLogin() {
    logout()
    navigateToPage('/login')
  }

  // Render the navigation links available to a Project Owner.
  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">Issue Tracker</h2>
      <nav>
        <Link to="/owner/dashboard">Dashboard</Link>
        <Link to="/owner/create-project">Create Project</Link>
        <Link to="/owner/create-issue">Create Issue</Link>
        <button className="sidebar-logout" onClick={logOutAndReturnToLogin}>
          Logout
        </button>
      </nav>
    </aside>
  )
}