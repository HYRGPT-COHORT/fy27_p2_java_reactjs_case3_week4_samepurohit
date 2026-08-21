import { STATUS, STATUS_ORDER } from '../constants'
import IssueCard from './IssueCard'

export default function IssueBoard({ issues, getDetailsPath }) {
  // Create one board column for each status in the order defined in constants.
  return (
    <div className="issue-board">
      {STATUS_ORDER.map((statusCode) => {
        // Keep only the issues that belong in the current status column.
        const issuesInThisColumn = issues.filter((issue) => issue.status === statusCode)

        return (
          <div key={statusCode} className="issue-column">
            <h4 className="issue-column-title">
              {STATUS[statusCode]} ({issuesInThisColumn.length})
            </h4>

            {/* Show a message when this status does not contain any issues. */}
            {issuesInThisColumn.length === 0 && <p className="issue-column-empty">No issues</p>}

            {/* Turn every issue into a clickable card. */}
            {issuesInThisColumn.map((issue) => (
              <IssueCard key={issue.id} issue={issue} detailsPath={getDetailsPath(issue.id)} />
            ))}
          </div>
        )
      })}
    </div>
  )
}