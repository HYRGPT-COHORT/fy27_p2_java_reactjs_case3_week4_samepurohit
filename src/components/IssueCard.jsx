// Renders one issue as a card. Used inside the Kanban-style board on both dashboards.
import { Link } from 'react-router-dom'
import { PRIORITY, ISSUE_TYPE } from '../constants'

export default function IssueCard({ issue, detailsPath }) {
  // The whole card is a link so clicking anywhere opens this issue's details.
  return (
    <Link to={detailsPath} className="issue-card">
      {/* Type and priority badges help users scan the board quickly. */}
      <div className="issue-card-header">
        <span className={`badge badge-type-${issue.type}`}>{ISSUE_TYPE[issue.type]}</span>
        <span className={`badge badge-priority-${issue.priority}`}>{PRIORITY[issue.priority]}</span>
      </div>
      <h4 className="issue-card-summary">{issue.summary}</h4>
      <p className="issue-card-description">{issue.description}</p>

      {/* The footer shows who owns the work and its estimated story points. */}
      <div className="issue-card-footer">
        <span>{issue.assigneeName || `User #${issue.assigneeId}`}</span>
        <span>SP: {issue.storyPoint}</span>
      </div>
    </Link>
  )
}