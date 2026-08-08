import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { ACHIEVEMENT_DEFS, getUnlocked, getStats } from '../lib/achievements'
import './Profile.css'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const unlocked   = getUnlocked()
  const localStats = getStats()

  function handleLogout() {
    logout()
    navigate('/')
  }

  // Mock history — replace with real API call later
  const history = [
    { id:1, result:'7–0', outcome:'win',  opponent:'Germany 1974',   round:'Final',       isPerfect:true  },
    { id:2, result:'3–1', outcome:'win',  opponent:'Brazil 1970',    round:'Semi-Final',  isPerfect:false },
    { id:3, result:'2–2', outcome:'draw', opponent:'France 1998',    round:'Group Stage', isPerfect:false },
    { id:4, result:'1–3', outcome:'loss', opponent:'Argentina 2022', round:'Quarter-Final',isPerfect:false},
  ]

  const stats = [
    { label:'Games Played',      value: user?.stats?.gamesPlayed     ?? localStats.gamesPlayed ?? 4 },
    { label:'Wins',              value: user?.stats?.wins            ?? localStats.wins ?? 2 },
    { label:'Tournaments Won',   value: user?.stats?.tournamentsWon  ?? localStats.tournamentsWon ?? 0 },
    { label:'Perfect Runs',      value: user?.stats?.perfectRuns     ?? localStats.perfectRuns ?? 1 },
  ]

  return (
    <div className="profile-page">
      <div className="shell profile-shell">

        {/* Hero */}
        <div className="profile-hero">
          <div className="profile-avatar">
            {user?.username?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user?.username ?? 'Manager'}</h1>
            <p className="profile-handle text-muted">{user?.handle ?? '@manager'}</p>
            <div className="profile-badges">
              <span className="badge badge-gold">⚡ Active</span>
              {(user?.stats?.perfectRuns ?? 1) > 0 && (
                <span className="badge badge-green">🏆 Perfect Run</span>
              )}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm profile-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* Stats grid */}
        <div className="profile-stats">
          {stats.map(s => (
            <div key={s.label} className="profile-stat card">
              <span className="profile-stat-value">{s.value}</span>
              <span className="profile-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Trophy cabinet — unique feature, tracked locally */}
        <section className="profile-history">
          <h2 className="profile-section-title">Trophy Cabinet</h2>
          <div className="achievements-grid">
            {ACHIEVEMENT_DEFS.map(a => {
              const earned = unlocked.includes(a.id)
              return (
                <div key={a.id} className={`achievement-badge ${earned ? 'achievement-earned' : 'achievement-locked'}`} title={a.desc}>
                  <span className="achievement-icon">{earned ? a.icon : '🔒'}</span>
                  <span className="achievement-title">{a.title}</span>
                  <span className="achievement-desc">{a.desc}</span>
                </div>
              )
            })}
          </div>
        </section>

        {/* Match history */}
        <section className="profile-history">
          <h2 className="profile-section-title">Recent Simulations</h2>
          <div className="history-list">
            {history.map(m => (
              <div key={m.id} className={`history-item history-${m.outcome}`}>
                <div className="history-left">
                  <span className={`outcome-dot outcome-${m.outcome}`} />
                  <div>
                    <p className="history-opponent">vs {m.opponent}</p>
                    <p className="history-round text-muted">{m.round}</p>
                  </div>
                </div>
                <div className="history-right">
                  {m.isPerfect && <span className="badge badge-gold">7–0 🏆</span>}
                  <span className={`history-result result-${m.outcome}`}>{m.result}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}
