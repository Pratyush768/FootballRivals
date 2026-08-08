import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDraft } from '../context/DraftContext'
import { useAuth } from '../context/AuthContext'
import Scoreboard from '../components/game/Scoreboard'
import { simulateTournament } from '../lib/simulate'
import { useLiveMatch } from '../hooks/useLiveMatch'
import './Simulate.css'

export default function Simulate() {
  const { isComplete, avgRating, dispatch } = useDraft()
  const { isAuth } = useAuth()
  const [results, setResults]         = useState(null)
  const [activeRound, setActiveRound] = useState(0)
  const [simulating, setSimulating]   = useState(false)
  // Rounds whose live animation has already played once — switching back
  // to one of these shows the final score instantly instead of re-playing it.
  const [playedRounds, setPlayedRounds] = useState(() => new Set())
  const navigate = useNavigate()

  const current  = results?.[activeRound]
  const isLive   = current && !playedRounds.has(activeRound)

  const live = useLiveMatch(isLive ? current : null, {
    onFinish: () => setPlayedRounds(prev => new Set(prev).add(activeRound)),
  })

  if (!isComplete) {
    return (
      <div className="sim-page">
        <div className="shell sim-empty">
          <h2>Your XI isn't complete yet.</h2>
          <p>Fill all 11 shirts before running the tournament.</p>
          <Link to="/draft" className="btn btn-primary">← Back to Draft</Link>
        </div>
      </div>
    )
  }

  async function handleSimulate() {
    setSimulating(true)
    // Small delay for UX — feels like it's "calculating"
    await new Promise(r => setTimeout(r, 800))
    const res = simulateTournament(avgRating)
    setResults(res)
    setActiveRound(0)
    setPlayedRounds(new Set())
    setSimulating(false)
  }

  function handleReset() {
    dispatch({ type: 'RESET' })
    navigate('/draft')
  }

  const isUnbeaten = results?.every(r => r.home > 0 && r.away === 0)
  const isPerfect  = results?.every(r => r.home >= 7 && r.away === 0)

  // What to actually render: while a round is animating, use the live
  // ticking values; once it's finished (or was already watched), show the
  // final, fixed result.
  const displayHome   = isLive ? live.home     : current?.home
  const displayAway   = isLive ? live.away     : current?.away
  const displayEvents = isLive ? live.revealed : current?.events
  const displayMinute = isLive ? live.minute   : 90

  return (
    <div className="sim-page">
      <div className="shell sim-shell">

        <div className="sim-header">
          <h1 className="sim-title">Tournament Simulation</h1>
          <span className="badge badge-gold">Rating {avgRating}</span>
        </div>

        {/* Pre-sim state */}
        {!results && (
          <div className="sim-kickoff">
            <Scoreboard home={0} away={0} size="lg" label="Dream XI vs The World" />
            <button
              className="btn btn-primary btn-lg sim-start-btn"
              onClick={handleSimulate}
              disabled={simulating}
            >
              {simulating
                ? <><span className="auth-spinner" /> Simulating…</>
                : '⚽ Kick Off'}
            </button>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="sim-results">

            {/* Trophy / outcome — only once every round has actually finished playing */}
            {playedRounds.size === results.length && isPerfect  && <div className="sim-trophy">🏆 PERFECT RUN — 7 wins, 7 clean sheets!</div>}
            {playedRounds.size === results.length && isUnbeaten && !isPerfect && <div className="sim-trophy sim-trophy-silver">🥈 Unbeaten! No goals conceded.</div>}
            {playedRounds.size === results.length && !isUnbeaten && <div className="sim-trophy sim-trophy-loss">Conceded at least once. Try a different XI.</div>}

            {/* Round tabs */}
            <div className="sim-tabs">
              {results.map((r, i) => {
                const played = playedRounds.has(i)
                return (
                  <button
                    key={i}
                    className={`sim-tab ${activeRound === i ? 'sim-tab-active' : ''} ${!played ? 'sim-tab-unplayed' : r.home > r.away ? 'tab-win' : r.home === r.away ? 'tab-draw' : 'tab-loss'}`}
                    onClick={() => setActiveRound(i)}
                  >
                    <span className="tab-round">{r.round}</span>
                    <span className="tab-score">{played ? `${r.home}–${r.away}` : (i === activeRound ? 'Live' : '–')}</span>
                  </button>
                )
              })}
            </div>

            {/* Active round detail */}
            {current && (
              <div className="sim-round-detail">
                <div className="sim-round-header">
                  <div>
                    <p className="eyebrow">{current.round}</p>
                    <h2>Dream XI vs {current.opponent}</h2>
                  </div>
                  <Scoreboard
                    home={displayHome} away={displayAway} size="sm" label=""
                    minute={displayMinute} live={isLive && !live.finished} justScored={isLive ? live.justScored : null}
                  />
                </div>

                {isLive && !live.finished && (
                  <button className="btn btn-ghost btn-sm sim-skip-btn" onClick={live.skip}>
                    ⏭ Skip to Full Time
                  </button>
                )}

                <div className="sim-ticker">
                  {displayEvents.length === 0 && (
                    isLive && !live.finished
                      ? <p className="ticker-empty">Kicking off… {displayMinute}' — still 0–0.</p>
                      : <p className="ticker-empty">0–0 — Clean sheet, no goals scored either.</p>
                  )}
                  {displayEvents.map((e, i) => (
                    <div key={i} className={`ticker-event ticker-${e.side}`}>
                      <span className="ticker-minute">{e.minute}'</span>
                      <span className="ticker-dot" />
                      <span className="ticker-desc">
                        {e.side === 'home' ? '⚽ Goal — Dream XI' : '🔴 Conceded'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Save-progress nudge — only shown to guests */}
            {!isAuth && (
              <div className="sim-save-nudge">
                <div className="sim-save-text">
                  <strong>Want to save this result?</strong>
                  <span>Create a free account — it takes 30 seconds.</span>
                </div>
                <div className="sim-save-actions">
                  <Link to="/register" className="btn btn-primary btn-sm">
                    Sign up free
                  </Link>
                  <Link to="/login" className="btn btn-ghost btn-sm">
                    Log in
                  </Link>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="sim-actions">
              <button className="btn btn-primary" onClick={handleSimulate}>
                🔄 Simulate Again
              </button>
              <button className="btn btn-ghost" onClick={handleReset}>
                ← Build New XI
              </button>
              {isAuth && (
                <Link to="/profile" className="btn btn-outline">
                  View Profile
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
