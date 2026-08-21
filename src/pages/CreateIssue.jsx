// Create Issue page: validated form with Create/Reset buttons.
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createIssue } from '../services/issueService'
import { getProjectsByOwnerId } from '../services/projectService'
import { getAllUsers } from '../services/authService'
import {
  ISSUE_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
} from '../constants'
import { isRequired, maxLength, isValidStoryPoint, isPositiveNumber } from '../utils/validators'
import { SuccessMessage, ErrorMessage } from '../components/StatusMessages'
import FormField from '../components/FormField'
import Sidebar from '../components/Sidebar'

const initialForm ={
  summary: '',
  type: '',
  projectId: '',
  description: '',
  priority: '',
  assigneeId: '',
  tags: '',
  storyPoint: '',
  sprint: '',
}

export default function CreateIssue() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [assignees, setAssignees] = useState([])
  const [form, setForm] = useState(initialForm)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getProjectsByOwnerId(user.id).then(setProjects)
    getAllUsers().then((users) => setAssignees(users.filter((u) => u.role === 'ASSIGNEE')))
  }, [user])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const errors = {
    summary: isRequired(form.summary) || maxLength(form.summary, 150, 'Summary'),
    type: isRequired(form.type),
    projectId: isRequired(form.projectId),
    description: isRequired(form.description) || maxLength(form.description, 1000, 'Description'),
    priority: isRequired(form.priority),
    assigneeId: isRequired(form.assigneeId),
    tags: maxLength(form.tags, 100, 'Tags'),
    storyPoint: isValidStoryPoint(form.storyPoint),
    sprint: isPositiveNumber(form.sprint),
  }
  const isFormValid = Object.values(errors).every((err) => !err)

  function handleReset() {
    setForm(initialForm)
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
      await createIssue({
        ...form,
        type: Number(form.type),
        priority: Number(form.priority),
        storyPoint: Number(form.storyPoint),
        sprint: Number(form.sprint),
      })
      setSuccess('Issue created successfully!')
      setForm(initialForm)
    } catch (err) {
      setSubmitError(err.message || 'Failed to create issue. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const projectOptions = projects.map((p) => ({ value: p.id, label: p.name }))
  const assigneeOptions = assignees.map((u) => ({ value: u.id, label: u.name }))

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <form className="page-form" onSubmit={handleSubmit}>
          <h2>Create Issue</h2>
          <ErrorMessage text={submitError} />
          <SuccessMessage text={success} />

          <FormField label="Summary" name="summary" value={form.summary} onChange={handleChange} error={errors.summary} />
          <FormField
            label="Type"
            name="type"
            as="select"
            options={ISSUE_TYPE_OPTIONS}
            value={form.type}
            onChange={handleChange}
            error={errors.type}
          />
          <FormField
            label="Project"
            name="projectId"
            as="select"
            options={projectOptions}
            value={form.projectId}
            onChange={handleChange}
            error={errors.projectId}
          />
          <FormField
            label="Description"
            name="description"
            as="textarea"
            value={form.description}
            onChange={handleChange}
            error={errors.description}
          />
          <FormField
            label="Priority"
            name="priority"
            as="select"
            options={PRIORITY_OPTIONS}
            value={form.priority}
            onChange={handleChange}
            error={errors.priority}
          />
          <FormField label="Assignee" name="assigneeId" as="select" options={assigneeOptions} value={form.assigneeId} onChange={handleChange} error={errors.assigneeId} />
          <FormField label="Tags" name="tags" value={form.tags} onChange={handleChange} error={errors.tags} placeholder="comma,separated,tags" />
          <FormField label="Story Point" name="storyPoint" type="number" value={form.storyPoint} onChange={handleChange} error={errors.storyPoint} />
          <FormField label="Sprint" name="sprint" type="number" value={form.sprint} onChange={handleChange} error={errors.sprint} />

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