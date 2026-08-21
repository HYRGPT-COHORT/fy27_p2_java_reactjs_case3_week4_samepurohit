// Edit Issue page for Project Owners: validated form for all issue fields.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getIssueById, updateIssue } from '../services/issueService'
import { getProjectsByOwnerId } from '../services/projectService'
import { getAllUsers } from '../services/authService'
import { ISSUE_TYPE_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants'
import { isRequired, maxLength, isValidStoryPoint, isPositiveNumber } from '../utils/validators'
import { SuccessMessage, ErrorMessage, Loading } from '../components/StatusMessages'
import FormField from '../components/FormField'
import Sidebar from '../components/Sidebar'

export default function EditIssue() {
  // Read the issue ID from the URL and the logged-in owner from AuthContext.
  const { id: issueId } = useParams()
  const { user: currentUser } = useAuth()

  // Keep the saved issue separate from the form so Reset can restore it.
  const [savedIssue, setSavedIssue] = useState(null)
  const [issueForm, setIssueForm] = useState(null)

  // These lists provide the choices shown in the Project and Assignee fields.
  const [ownersProjects, setOwnersProjects] = useState([])
  const [availableAssignees, setAvailableAssignees] = useState([])

  // Page status controls loading, saving, success, and error messages.
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [formError, setFormError] = useState('')

  // Load the issue and dropdown data when the page opens or the URL changes.
  useEffect(() => {
    async function loadIssueForEditing() {
      setIsLoading(true)

      try {
        // These API calls are independent, so Promise.all runs them together.
        const [loadedIssue, projectList, userList] = await Promise.all([
          getIssueById(issueId),
          getProjectsByOwnerId(currentUser.id),
          getAllUsers(),
        ])

        // Do not allow an owner to edit an issue from somebody else's project.
        const issueBelongsToOwner = projectList.some(
          (project) => Number(project.id) === Number(loadedIssue.projectId),
        )
        if (!issueBelongsToOwner) {
          throw new Error('This issue is not part of one of your projects.')
        }

        // Store the loaded values and keep only users who can be assignees.
        setSavedIssue(loadedIssue)
        setIssueForm(loadedIssue)
        setOwnersProjects(projectList)
        setAvailableAssignees(userList.filter((person) => person.role === 'ASSIGNEE'))
      } catch (requestError) {
        setFormError(requestError.message || 'Failed to load issue.')
      } finally {
        setIsLoading(false)
      }
    }

    loadIssueForEditing()
  }, [issueId, currentUser])

  // Show a simple page shell while the API calls are running.
  if (isLoading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          <Loading text="Loading issue..." />
        </main>
      </div>
    )
  }

  // If loading failed, show the error instead of trying to render an empty form.
  if (!issueForm) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          <div className="page-form">
            <ErrorMessage text={formError} />
            <Link to="/owner/dashboard">Back to Dashboard</Link>
          </div>
        </main>
      </div>
    )
  }

  // Update only the field that the user changed.
  function handleFormFieldChange(event) {
    const { name, value } = event.target
    setIssueForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  // Each property contains either an error message or an empty value.
  const validationErrors = {
    summary: isRequired(issueForm.summary) || maxLength(issueForm.summary, 150, 'Summary'),
    description: isRequired(issueForm.description) || maxLength(issueForm.description, 1000, 'Description'),
    projectId: isRequired(issueForm.projectId),
    type: isRequired(issueForm.type),
    priority: isRequired(issueForm.priority),
    assigneeId: isRequired(issueForm.assigneeId),
    sprint: isPositiveNumber(issueForm.sprint),
    status: isRequired(issueForm.status),
    tags: maxLength(issueForm.tags, 100, 'Tags'),
    storyPoint: isValidStoryPoint(issueForm.storyPoint),
  }
  const isFormValid = Object.values(validationErrors).every((errorMessage) => !errorMessage)

  // Restore the last values received from the backend.
  function resetIssueForm() {
    setIssueForm(savedIssue)
    setFormError('')
    setSuccessMessage('')
  }

  // Validate and send the edited issue to the backend.
  async function saveIssueChanges(event) {
    event.preventDefault()
    if (!isFormValid) return

    setFormError('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      // Select and number inputs return strings, so numeric fields are converted here.
      const updatedIssue = await updateIssue(issueId, {
        ...issueForm,
        type: Number(issueForm.type),
        priority: Number(issueForm.priority),
        status: Number(issueForm.status),
        storyPoint: Number(issueForm.storyPoint),
        sprint: Number(issueForm.sprint),
      })

      setSavedIssue(updatedIssue)
      setIssueForm(updatedIssue)
      setSuccessMessage('Issue updated successfully!')
    } catch (requestError) {
      setFormError(requestError.message || 'Failed to update issue. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  // FormField expects dropdown choices in the { value, label } format.
  const projectOptions = ownersProjects.map((project) => ({ value: project.id, label: project.name }))
  const assigneeOptions = availableAssignees.map((person) => ({ value: person.id, label: person.name }))

  // Render the complete edit form after all required data is available.
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <form className="page-form" onSubmit={saveIssueChanges}>
          {/* Page title and navigation back to the read-only details page. */}
          <div className="edit-issue-heading">
            <h2>Edit Issue</h2>
            <Link to={`/owner/issue/${issueId}`}>View Details</Link>
          </div>
          <ErrorMessage text={formError} />
          <SuccessMessage text={successMessage} />

          {/* Reusable FormField components keep labels, inputs, and errors consistent. */}
          <FormField label="Summary" name="summary" value={issueForm.summary} onChange={handleFormFieldChange} error={validationErrors.summary} />
          <FormField label="Description" name="description" as="textarea" value={issueForm.description} onChange={handleFormFieldChange} error={validationErrors.description} />
          <FormField label="Project" name="projectId" as="select" options={projectOptions} value={issueForm.projectId} onChange={handleFormFieldChange} error={validationErrors.projectId} />
          <FormField label="Type" name="type" as="select" options={ISSUE_TYPE_OPTIONS} value={issueForm.type} onChange={handleFormFieldChange} error={validationErrors.type} />
          <FormField label="Priority" name="priority" as="select" options={PRIORITY_OPTIONS} value={issueForm.priority} onChange={handleFormFieldChange} error={validationErrors.priority} />
          <FormField label="Assignee" name="assigneeId" as="select" options={assigneeOptions} value={issueForm.assigneeId} onChange={handleFormFieldChange} error={validationErrors.assigneeId} />
          <FormField label="Status" name="status" as="select" options={STATUS_OPTIONS} value={issueForm.status} onChange={handleFormFieldChange} error={validationErrors.status} />
          <FormField label="Tags" name="tags" value={issueForm.tags} onChange={handleFormFieldChange} error={validationErrors.tags} />
          <FormField label="Story Point" name="storyPoint" type="number" value={issueForm.storyPoint} onChange={handleFormFieldChange} error={validationErrors.storyPoint} />
          <FormField label="Sprint" name="sprint" type="number" value={issueForm.sprint} onChange={handleFormFieldChange} error={validationErrors.sprint} />

          {/* Save submits the form; Reset restores the last saved backend values. */}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={!isFormValid || isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetIssueForm}>Reset</button>
          </div>
        </form>
      </main>
    </div>
  )
}