// Top-level routing. Wraps everything in AuthProvider so useAuth() works everywhere.
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import { ROLES } from './constants'
import './App.css'

import Login from './pages/Login'
import Signup from './pages/Signup'
import ProjectOwnerDashboard from './pages/ProjectOwnerDashboard'
import CreateProject from './pages/CreateProject'
import EditProject from './pages/EditProject'
import CreateIssue from './pages/CreateIssue'
import IssueDetails from './pages/IssueDetails'
import EditIssue from './pages/EditIssue'
import AssigneeDashboard from './pages/AssigneeDashboard'
import AssigneeIssueDetails from './pages/AssigneeIssueDetails'

export default function App() {
  // AuthProvider makes the logged-in user available to every page below it.
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes can be opened without logging in. */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Project Owner routes require a logged-in user with the Owner role. */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <ProjectOwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/create-project"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <CreateProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/project/:id"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <EditProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/create-issue"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <CreateIssue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/issue/:id"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <IssueDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/issue/:id/edit"
          element={
            <ProtectedRoute allowedRole={ROLES.OWNER}>
              <EditIssue />
            </ProtectedRoute>
          }
        />

        {/* Assignee routes require a logged-in user with the Assignee role. */}
        <Route
          path="/assignee/dashboard"
          element={
            <ProtectedRoute allowedRole={ROLES.ASSIGNEE}>
              <AssigneeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignee/issue/:id"
          element={
            <ProtectedRoute allowedRole={ROLES.ASSIGNEE}>
              <AssigneeIssueDetails />
            </ProtectedRoute>
          }
        />

        {/* Unknown URLs return the user to the login page. */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  )
}
