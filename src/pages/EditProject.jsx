// Edit Project page: view/update an existing project, or delete it.
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProjectById, updateProject, deleteProject } from '../services/projectService'
import { isValidProjectName, isRequired, isEndDateValid } from '../utils/validators'
import { SuccessMessage, ErrorMessage, Loading } from '../components/StatusMessages'
import Sidebar from '../components/Sidebar'

export default function EditProject() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [success, setSuccess] = useState('')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    getProjectById(id).then((data) => {
      setProject(data)
      setForm(data)
      setLoading(false)
    })
  }, [id])

  if (loading || !form) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          <Loading text="Loading project..." />
        </main>
      </div>
    )
  }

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
    setForm(project)
    setSubmitError('')
    setSuccess('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isFormValid) return
    setSubmitError('')
    setSuccess('')
    setSaving(true)
    try {
      const updated = await updateProject(id, form)
      setProject(updated)
      setForm(updated)
      setSuccess('Project updated successfully!')
    } catch (err) {
      setSubmitError(err.message || 'Failed to update project. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return
    setSubmitError('')
    setDeleting(true)
    try {
      await deleteProject(id)
      navigate('/owner/dashboard')
    } catch (err) {
      setSubmitError(err.message || 'Failed to delete project. Please try again.')
      setDeleting(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <form className="page-form" onSubmit={handleSubmit}>
          <h2>Edit Project</h2>
          <ErrorMessage text={submitError} />
          <SuccessMessage text={success} />

          <div className="form-field">
            <label htmlFor="name">Project Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Website Revamp" />
            {errors.name && <span className="field-error">{errors.name}</span>}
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
            <button type="submit" className="btn btn-primary" disabled={!isFormValid || saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Reset
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Project'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
