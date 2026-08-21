// Login page: validates email/password/role, then calls the real backend.
// The backend only checks email + password; the selected role is compared
// against the account's actual role on the client for a better error message.
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loginRequest } from '../services/authService'
import { ROLES } from '../constants'
import { isValidEmail, isValidPassword, isRequired } from '../utils/validators'
import { ErrorMessage } from '../components/StatusMessages'

const initialForm = { email: '', password: '', role: '' }

export default function Login() {
  const [form, setForm] = useState(initialForm)
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // Recomputed on every render so the Login button can be disabled live.
  const errors = {
    email: isValidEmail(form.email),
    password: isValidPassword(form.password),
    role: isRequired(form.role),
  }
  const isFormValid = !errors.email && !errors.password && !errors.role

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isFormValid) return
    setSubmitError('')
    setLoading(true)
    try {
      const user = await loginRequest({
        email: form.email,
        password: form.password,
        selectedRole: form.role,
      })
      login(user)
      if (user.role === ROLES.OWNER) {
        navigate('/owner/dashboard')
      } else {
        navigate('/assignee/dashboard')
      }
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Login</h2>
        <ErrorMessage text={submitError} />

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
          />
        </div>

        <div className="form-field">
          <label htmlFor="role">Role</label>
          <select id="role" name="role" value={form.role} onChange={handleChange}>
            <option value="">Select role</option>
            <option value={ROLES.OWNER}>{ROLES.OWNER}</option>
            <option value={ROLES.ASSIGNEE}>{ROLES.ASSIGNEE}</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary" disabled={!isFormValid || loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>

        <p className="auth-hint">
          Use an account created via Sign Up, or one already in the database.
        </p>
      </form>
    </div>
  )
}