// Create Project page: validated form with Create/Reset buttons.
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createProject } from '../services/projectService'
import { isValidProjectName, isRequired, isEndDateValid } from '../utils/validators'
import { SuccessMessage, ErrorMessage } from '../components/StatusMessages'
import Sidebar from '../components/Sidebar'

function buildInitialForm() {
  return { name: '', startDate: '', endDate: '' }
}

export default function CreateProject() {
  const { user } = useAuth()
  const [form, setForm] = useState(buildInitialForm)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const errors = {
    name: isValidProjectName(form.name),
    startDate: isRequired(form.startDate),
    endDate: isEndDateValid(form.startDate, form.endDate),
  }
  const isFormValid = Object.values(errors).every((err) => !err)

  function handleReset() {
    setForm(buildInitialForm())
    setSubmitError('')
    setSuccess('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isFormValid) return
    setSubmitError('')
    setSuccess('')
    setLoading(true)
    try {
      await createProject({ ...form, ownerId: user.id })
      setSuccess('Project created successfully!')
      setForm(buildInitialForm())
    } catch (err) {
      setSubmitError(err.message || 'Failed to create project. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <form className="page-form" onSubmit={handleSubmit}>
          <h2>Create Project</h2>
          <ErrorMessage text={submitError} />
          <SuccessMessage text={success} />

          <div className="form-field">
            <label htmlFor="name">Project Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Website Revamp" />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="owner">Project Owner</label>
            <input id="owner" name="owner" value={user?.name || ''} disabled />
          </div>

          <div className="form-field">
            <label htmlFor="startDate">Start Date</label>
            <input id="startDate" name="startDate" type="date" value={form.startDate} onChange={handleChange} />
            {errors.startDate && <span className="field-error">{errors.startDate}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="endDate">End Date</label>
            <input id="endDate" name="endDate" type="date" value={form.endDate} onChange={handleChange} />
            {errors.endDate && <span className="field-error">{errors.endDate}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={!isFormValid || loading}>
              {loading ? 'Creating...' : 'Create'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
