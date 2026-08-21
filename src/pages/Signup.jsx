// Signup page: validates name, email, password, and role before creating an account.
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signupRequest } from '../services/authService'
import { ROLES } from '../constants'
import { isRequired, isValidEmail, isValidPassword } from '../utils/validators'
import { ErrorMessage, SuccessMessage } from '../components/StatusMessages'

const initialForm = { name: '', email: '', password: '', role: '' }

export default function Signup() {
  const [form, setForm] = useState(initialForm)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const errors = {
    name: isRequired(form.name),
    email: isValidEmail(form.email),
    password: isValidPassword(form.password),
    role: isRequired(form.role),
  }
  const isFormValid = Object.values(errors).every((err) => !err)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isFormValid) return
    setSubmitError('')
    setSuccess('')
    setLoading(true)
    try {
      await signupRequest(form)
      setSuccess('Account created successfully! Redirecting to login...')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Sign Up</h2>
        <ErrorMessage text={submitError} />
        <SuccessMessage text={success} />

        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Your name" />
        </div>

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
            placeholder="At least 8 characters"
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
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}
