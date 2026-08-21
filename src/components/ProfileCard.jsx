// Shows the logged-in user's name, role, email, and dashboard statistics.
export default function ProfileCard({ user, stats = [] }) {
  // Do not render the card until a logged-in user is available.
  if (!user) return null

  // Display the user's identity and any dashboard totals passed through stats.
  return (
    <div className="profile-card">
      {/* Basic profile information for the logged-in user. */}
      <div>
        <h3>{user.name}</h3>
        <p className="profile-role">{user.role}</p>
        <p className="profile-email">{user.email}</p>
      </div>

      {/* Each statistics object becomes one label and value pair. */}
      <div className="profile-stats">
        {stats.map((profileStatistic) => (
          <div key={profileStatistic.label} className="profile-stat">
            <span className="profile-stat-value">{profileStatistic.value}</span>
            <span className="profile-stat-label">{profileStatistic.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
