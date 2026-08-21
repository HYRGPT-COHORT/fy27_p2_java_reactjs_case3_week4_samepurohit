// Project Owner Dashboard: sidebar layout, project selector, search/filter, issue board.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProjectsByOwnerId } from '../services/projectService'
import { getIssuesByOwnerId } from '../services/issueService'
import { getAllUsers } from '../services/authService'
import { formatDate } from '../utils/dateUtils'
import { safeRegExp } from '../utils/validators'
import { PRIORITY_OPTIONS } from '../constants'
import Sidebar from '../components/Sidebar'
import ProfileCard from '../components/ProfileCard'
import IssueBoard from '../components/IssueBoard'
import { Loading, EmptyState } from '../components/StatusMessages'

export default function ProjectOwnerDashboard() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [issues, setIssues] = useState([])
  const [users, setUsers] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [search, setSearch] = useState('')
  const [assigneeFilter, setAssigneeFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      // Scoped to this owner only - never shows another owner's projects/issues.
      const [projectList, issueList, userList] = await Promise.all([
        getProjectsByOwnerId(user.id),
        getIssuesByOwnerId(user.id),
        getAllUsers(),
      ])
      setProjects(projectList)
      setIssues(issueList)
      setUsers(userList)
      // Select the first project by default once data arrives.
      if (projectList.length > 0) {
        setSelectedProjectId(projectList[0].id)
      }
      setLoading(false)
    }
    loadData()
  }, [user])

  // Looks up a user's display name from their id - issues only store assigneeId.
  const userNameById = useMemo(() => {
    const map = {}
    users.forEach((u) => {
      map[u.id] = u.name
    })
    return map
  }, [users])

  const currentProject = projects.find((p) => p.id === Number(selectedProjectId))

  const projectIssues = useMemo(
    () => issues.filter((issue) => issue.projectId === Number(selectedProjectId)),
    [issues, selectedProjectId],
  )

  // Unique assignee list for the filter dropdown, derived from the current project's issues.
  const assigneeOptions = useMemo(
    () => [...new Set(projectIssues.map((issue) => issue.assigneeId))],
    [projectIssues],
  )

  const filteredIssues = useMemo(() => {
    return projectIssues.filter((issue) => {
      let matchesSearch = true
      if (search.trim()) {
        const regex = safeRegExp(search)
        // If the user typed an invalid pattern, fall back to showing no filtering crash -
        // simply skip the search filter instead of throwing.
        matchesSearch = regex ? regex.test(issue.summary) || regex.test(issue.description) : true
      }
      const matchesAssignee = assigneeFilter ? issue.assigneeId === Number(assigneeFilter) : true
      const matchesPriority = priorityFilter ? issue.priority === Number(priorityFilter) : true
      return matchesSearch && matchesAssignee && matchesPriority
    })
  }, [projectIssues, search, assigneeFilter, priorityFilter])

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          <Loading text="Loading dashboard..." />
        </main>
      </div>
    )
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <ProfileCard
          user={user}
          stats={[
            { label: 'Projects', value: projects.length },
            { label: 'Issues', value: issues.length },
          ]}
        />

        {projects.length === 0 ? (
          <EmptyState
            text="No Projects Available"
            actionLabel="Create Project"
            linkTo="/owner/create-project"
          />
        ) : (
          <>
            <div className="dashboard-toolbar">
              <div className="form-field">
                <label htmlFor="project-select">Project</label>
                <select
                  id="project-select"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                >
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              {currentProject && (
                <div className="project-dates">
                  <span>Start: {formatDate(currentProject.startDate)}</span>
                  <span>End: {formatDate(currentProject.endDate)}</span>
                  <Link to={`/owner/project/${currentProject.id}`}>Edit</Link>
                </div>
              )}
            </div>

            <div className="dashboard-filters">
              <div className="form-field">
                <label htmlFor="search">Search issues</label>
                <input
                  id="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by summary or description"
                />
              </div>

              <div className="form-field">
                <label htmlFor="assignee-filter">Assignee</label>
                <select
                  id="assignee-filter"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                >
                  <option value="">All assignees</option>
                  {assigneeOptions.map((id) => (
                    <option key={id} value={id}>
                      {userNameById[id] || `User #${id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="priority-filter">Priority</label>
                <select
                  id="priority-filter"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="">All priorities</option>
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredIssues.length === 0 ? (
              <EmptyState text="No issues match your search/filters." />
            ) : (
              <IssueBoard
                issues={filteredIssues.map((issue) => ({
                  ...issue,
                  assigneeName: userNameById[issue.assigneeId] || `User #${issue.assigneeId}`,
                }))}
                getDetailsPath={(id) => `/owner/issue/${id}`}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
