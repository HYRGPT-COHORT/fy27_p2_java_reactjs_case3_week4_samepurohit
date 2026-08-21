// Assignee Dashboard: profile info, assigned issue count, search, and status board.
// No sidebar for assignees - just a simple top bar with logout.
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getIssuesByAssigneeId } from '../services/issueService'
import { safeRegExp } from '../utils/validators'
import ProfileCard from '../components/ProfileCard'
import IssueBoard from '../components/IssueBoard'
import { Loading, EmptyState } from '../components/StatusMessages'

export default function AssigneeDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [myIssues, setMyIssues] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const issueList = await getIssuesByAssigneeId(user.id)
      setMyIssues(issueList)
      setLoading(false)
    }
    loadData()
  }, [user])

  const filteredIssues = useMemo(() => {
    if (!search.trim()) return myIssues
    const regex = safeRegExp(search)
    if (!regex) return myIssues
    return myIssues.filter((issue) => regex.test(issue.summary) || regex.test(issue.description))
  }, [myIssues, search])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="assignee-layout">
      <header className="assignee-topbar">
        <h2>Issue Tracker</h2>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>
      <main className="dashboard-content">
        <ProfileCard user={user} stats={[{ label: 'Assigned Issues', value: myIssues.length }]} />

        <div className="form-field">
          <label htmlFor="search">Search issues</label>
          <input
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by summary or description"
          />
        </div>

        {loading ? (
          <Loading text="Loading issues..." />
        ) : filteredIssues.length === 0 ? (
          <EmptyState text="No issues assigned to you yet." />
        ) : (
          <IssueBoard
            issues={filteredIssues.map((issue) => ({ ...issue, assigneeName: user.name }))}
            getDetailsPath={(id) => `/assignee/issue/${id}`}
          />
        )}
      </main>
    </div>
  )
}
