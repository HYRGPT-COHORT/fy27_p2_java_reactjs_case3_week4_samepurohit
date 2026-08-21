// Read-only Issue Details page for Project Owners.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getIssueById } from '../services/issueService'
import { getProjectsByOwnerId } from '../services/projectService'
import { getAllUsers } from '../services/authService'
import { ISSUE_TYPE, PRIORITY, STATUS } from '../constants'
import { formatDate } from '../utils/dateUtils'
import { ErrorMessage, Loading } from '../components/StatusMessages'
import Sidebar from '../components/Sidebar'

export default function IssueDetails() {
  // Read the issue ID from the URL and the logged-in owner from AuthContext.
  const { id: issueId } = useParams()
  const { user: currentUser } = useAuth()

  // State stores the loaded issue, related display names, and page status.
  const [issue, setIssue] = useState(null)
  const [projectName, setProjectName] = useState('')
  const [assigneeName, setAssigneeName] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadingError, setLoadingError] = useState('')

  // Load the issue and the names needed to present its project and assignee.
  useEffect(() => {
    async function loadIssueDetails() {
      setIsLoading(true)
      setLoadingError('')

      try {
        // Promise.all starts these independent API requests at the same time.
        const [loadedIssue, ownersProjects, allUsers] = await Promise.all([
          getIssueById(issueId),
          getProjectsByOwnerId(currentUser.id),
          getAllUsers(),
        ])

        // The issue is shown only if it belongs to one of this owner's projects.
        const matchingProject = ownersProjects.find(
          (project) => Number(project.id) === Number(loadedIssue.projectId),
        )
        if (!matchingProject) {
          throw new Error('This issue is not part of one of your projects.')
        }

        // Find the assignee's readable name because the issue stores only their ID.
        const matchingAssignee = allUsers.find(
          (person) => Number(person.id) === Number(loadedIssue.assigneeId),
        )

        setIssue(loadedIssue)
        setProjectName(matchingProject.name)
        setAssigneeName(matchingAssignee?.name || `User #${loadedIssue.assigneeId}`)
      } catch (requestError) {
        setLoadingError(requestError.message || 'Failed to load issue details.')
      } finally {
        setIsLoading(false)
      }
    }

    loadIssueDetails()
  }, [issueId, currentUser])

  // Display a loading message while the API requests are running.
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

  // Convert comma-separated tags into an array so each tag can have its own badge.
  const issueTags = issue?.tags
    ? (Array.isArray(issue.tags) ? issue.tags : issue.tags.split(','))
        .map((tag) => tag.trim())
        .filter(Boolean)
    : []

  // Render either an error panel or the complete issue details.
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        {loadingError || !issue ? (
          <div className="issue-details-panel">
            <ErrorMessage text={loadingError || 'Issue not found.'} />
            <Link className="btn btn-secondary issue-details-back" to="/owner/dashboard">Back to Dashboard</Link>
          </div>
        ) : (
          <article className="issue-details-panel">
            {/* The header contains the issue identity and page actions. */}
            <div className="issue-details-header">
              <div>
                <span className="issue-details-key">Issue #{issue.id}</span>
                <h1>{issue.summary}</h1>
                <span className="issue-details-project">{projectName}</span>
              </div>
              <div className="issue-details-actions">
                <Link className="btn btn-secondary" to="/owner/dashboard">Back</Link>
                <Link className="btn btn-primary" to={`/owner/issue/${issue.id}/edit`}>Edit Issue</Link>
              </div>
            </div>

            <p className="issue-details-description">{issue.description || 'No description provided.'}</p>

            {/* The grid presents the main issue fields in label-value pairs. */}
            <div className="issue-details-grid">
              <div className="issue-detail-item"><span>Type</span><strong>{ISSUE_TYPE[issue.type]}</strong></div>
              <div className="issue-detail-item"><span>Status</span><strong className={`badge badge-status-${issue.status}`}>{STATUS[issue.status]}</strong></div>
              <div className="issue-detail-item"><span>Priority</span><strong className={`badge badge-priority-${issue.priority}`}>{PRIORITY[issue.priority]}</strong></div>
              <div className="issue-detail-item"><span>Assignee</span><strong>{assigneeName}</strong></div>
              <div className="issue-detail-item"><span>Story Points</span><strong>{issue.storyPoint ?? 'Not set'}</strong></div>
              <div className="issue-detail-item"><span>Sprint</span><strong>{issue.sprint ?? 'Not set'}</strong></div>
              <div className="issue-detail-item"><span>Creation Date</span><strong>{formatDate(issue.createdAt) || 'Not available'}</strong></div>
              <div className="issue-detail-item"><span>Last Updated</span><strong>{formatDate(issue.updatedAt) || 'Not available'}</strong></div>
            </div>

            {/* Each tag is displayed separately for easier scanning. */}
            <div className="issue-details-tags">
              <span>Tags</span>
              <div>
                {issueTags.length > 0
                  ? issueTags.map((tag) => <span className="issue-tag" key={tag}>{tag}</span>)
                  : <strong>No tags</strong>}
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
