// Assignee Issue Details: read-only issue info, only status can change.
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getIssueById, updateIssue } from '../services/issueService'
import { STATUS_OPTIONS, PRIORITY, ISSUE_TYPE } from '../constants'
import { SuccessMessage, ErrorMessage, Loading } from '../components/StatusMessages'

export default function AssigneeIssueDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [issue, setIssue] = useState(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const issueData = await getIssueById(id)
      setIssue(issueData)
      setStatus(issueData.status)
      setLoading(false)
    }
    loadData()
  }, [id])

  if (loading || !issue) {
    return (
      <div className="assignee-layout">
        <main className="dashboard-content">
          <Loading text="Loading issue..." />
        </main>
      </div>
    )
  }

  // Only enabled once the user actually changes the status dropdown.
  const hasStatusChanged = Number(status) !== Number(issue.status)

  async function handleSave() {
    if (!hasStatusChanged) return
    setSubmitError('')
    setSuccess('')
    setSaving(true)
    try {
      // The backend expects the full issue payload on update, even though only
      // the status actually changes here.
      const updated = await updateIssue(id, { ...issue, status: Number(status) })
      setIssue(updated)
      setStatus(updated.status)
      setSuccess('Status updated successfully!')
    } catch (err) {
      setSubmitError(err.message || 'Failed to update status. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="assignee-layout">
      <header className="assignee-topbar">
        <h2>Issue Tracker</h2>
        <button className="btn btn-secondary" onClick={() => navigate('/assignee/dashboard')}>
          Back to Dashboard
        </button>
      </header>
      <main className="dashboard-content">
        <div className="page-form">
          <h2>Issue Details</h2>
          <ErrorMessage text={submitError} />
          <SuccessMessage text={success} />

          <div className="issue-readonly">
            <p><strong>Summary:</strong> {issue.summary}</p>
            <p><strong>Description:</strong> {issue.description}</p>
            <p><strong>Type:</strong> {ISSUE_TYPE[issue.type]}</p>
            <p><strong>Priority:</strong> {PRIORITY[issue.priority]}</p>
            <p><strong>Tags:</strong> {issue.tags}</p>
            <p><strong>Story Point:</strong> {issue.storyPoint}</p>
            <p><strong>Sprint:</strong> {issue.sprint}</p>
          </div>

          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" disabled={!hasStatusChanged || saving} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save Updates'}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
