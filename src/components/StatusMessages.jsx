// Small components used to display consistent UI states across pages.
export function Loading({ text = 'Loading...' }) {
  // A default message is used when the parent does not provide custom text.
  return <div className="state-message">{text}</div>
}

export function EmptyState({ text, actionLabel, linkTo }) {
  // Show an optional navigation link when both its label and destination exist.
  return (
    <div className="state-message empty-state">
      <p>{text}</p>
      {linkTo && actionLabel && (
        <a className="btn btn-primary" href={linkTo}>
          {actionLabel}
        </a>
      )}
    </div>
  )
}

export function SuccessMessage({ text }) {
  // Returning null tells React to render nothing when there is no message.
  if (!text) return null
  return <div className="alert alert-success">{text}</div>
}

export function ErrorMessage({ text }) {
  // Error messages use the same conditional-rendering pattern as success messages.
  if (!text) return null
  return <div className="alert alert-error">{text}</div>
}
