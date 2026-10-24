import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { ACHIEVEMENT_DEFS } from '../lib/achievements'
import './Profile.css'

export default function Profile() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get('/auth/me'), api.get('/match/history?limit=5')])
      .then(([profile, matchHistory]) => {
        if (!active) return
        updateUser(profile.user)
        setHistory(matchHistory.matches)
      })
      .catch(err => {
        if (active) setError(err.message || 'Could not load your profile.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [updateUser])

  function handleLogout() {
    logout()
    navigate('/')
  }

  const earnedIds = new Set((user?.achievements || []).map(achievement => achievement.id))
  const stats = [
    { label: 'Games Played', value: user?.stats?.gamesPlayed ?? 0 },
    { label: 'Wins', value: user?.stats?.wins ?? 0 },
    { label: 'Tournaments Won', value: user?.stats?.tournamentsWon ?? 0 },
    { label: 'Perfect Runs', value: user?.stats?.perfectRuns ?? 0 },
  ]

  return (
    <div className="profile-page">
      <div className="shell profile-shell">
        <div className="profile-hero">
          <div className="profile-avatar">
            {user?.username?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user?.username ?? 'Manager'}</h1>
            <p className="profile-handle text-muted">{user?.handle ?? '@manager'}</p>
            <div className="profile-badges">
              <span className="badge badge-gold">Active</span>
              {(user?.stats?.perfectRuns ?? 0) > 0 && (
                <span className="badge badge-green">Perfect Run</span>
              )}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm profile-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <div className="profile-stats">
          {stats.map(stat => (
            <div key={stat.label} className="profile-stat card">
              <span className="profile-stat-value">{stat.value}</span>
              <span className="profile-stat-label">{stat.label}</span>
            </div>
          ))}
        </div>

        <section className="profile-history">
          <h2 className="profile-section-title">Trophy Cabinet</h2>
          <div className="achievements-grid">
            {ACHIEVEMENT_DEFS.map(achievement => {
              const earned = earnedIds.has(achievement.id)
              return (
                <div key={achievement.id} className={`achievement-badge ${earned ? 'achievement-earned' : 'achievement-locked'}`} title={achievement.desc}>
                  <span className="achievement-icon">{earned ? achievement.icon : '🔒'}</span>
                  <span className="achievement-title">{achievement.title}</span>
                  <span className="achievement-desc">{achievement.desc}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="profile-history">
          <h2 className="profile-section-title">Recent Simulations</h2>
          {loading ? (
            <p className="text-muted">Loading match history…</p>
          ) : history.length === 0 ? (
            <p className="text-muted">Your completed simulations will appear here.</p>
          ) : (
            <div className="history-list">
              {history.map(match => {
                const lastRound = match.roundResults?.at(-1)
                const outcome = match.wonTournament ? 'win' : lastRound?.result === 'draw' ? 'draw' : 'loss'
                const homeScore = lastRound?.home ?? match.totalGoals ?? 0
                const awayScore = lastRound?.away ?? match.totalConceded ?? 0
                return (
                  <div key={match._id} className={`history-item history-${outcome}`}>
                    <div className="history-left">
                      <span className={`outcome-dot outcome-${outcome}`} />
                      <div>
                        <p className="history-opponent">vs {lastRound?.opponent ?? 'Tournament'}</p>
                        <p className="history-round text-muted">{lastRound?.label ?? 'Tournament'}</p>
                      </div>
                    </div>
                    <div className="history-right">
                      {match.isPerfect && <span className="badge badge-gold">7–0 🏆</span>}
                      <span className={`history-result result-${outcome}`}>
                        {homeScore}–{awayScore}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
