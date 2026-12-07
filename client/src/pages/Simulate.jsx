import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDraft } from '../context/DraftContext'
import { simulateTournament } from '../lib/simulate'
import Scoreboard from '../components/game/Scoreboard'
import MatchExperience from '../components/game/MatchExperience'
import './Auth.css'
import './Simulate.css'

export default function Simulate() {
  const { isComplete, avgRating, chemistry, dispatch } = useDraft()
  const [results, setResults] = useState(null)
  const [activeRound, setActiveRound]= useState(0)
  const [completedRounds, setCompletedRounds] = useState(() => new Set())
  const [simulating, setSimulating]  = useState(false)
  const navigate = useNavigate()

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
    await new Promise(resolve => window.setTimeout(resolve, 180))
    setResults(simulateTournament(avgRating, chemistry))
    setActiveRound(0)
    setCompletedRounds(new Set())
    setSimulating(false)
  }

  function handleReset() {
    dispatch({ type: 'RESET' })
    navigate('/draft')
  }

  const current = results?.[activeRound]
  const allRoundsWatched = Boolean(results?.length && completedRounds.size === results.length)
  const isUnbeaten = results?.every(r => r.result !== 'loss' && r.away === 0)
  const isPerfect  = results?.length === 7 && results.every(r => r.home === 7 && r.away === 0)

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

            {/* Trophy / outcome */}
            {allRoundsWatched && isPerfect  && <div className="sim-trophy">🏆 PERFECT RUN — 7 wins, 7 clean sheets!</div>}
            {allRoundsWatched && isUnbeaten && !isPerfect && <div className="sim-trophy sim-trophy-silver">🥈 Unbeaten! No goals conceded.</div>}
            {allRoundsWatched && !isUnbeaten && <div className="sim-trophy sim-trophy-loss">Conceded at least once. Try a different XI.</div>}
            {!allRoundsWatched && <p className="sim-replay-progress">Watch each fixture to see how your tournament unfolds · {completedRounds.size}/{results.length} played</p>}

            {/* Round tabs */}
            <div className="sim-tabs">
              {results.map((round, index) => {
                const hasPlayed = completedRounds.has(index)
                const roundStatus = hasPlayed
                  ? round.result === 'win' ? 'tab-win' : round.result === 'draw' ? 'tab-draw' : 'tab-loss'
                  : ''
                return (
                  <button
                    key={index}
                    className={`sim-tab ${activeRound === index ? 'sim-tab-active' : ''} ${roundStatus}`}
                    onClick={() => setActiveRound(index)}
                  >
                    <span className="tab-round">{round.stage === 'group' ? `GROUP ${index + 1}` : round.label}</span>
                    <span className="tab-score">
                      {hasPlayed ? `${round.home}–${round.away}` : activeRound === index ? 'LIVE' : 'NEXT'}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Active round detail */}
            {current && (
              <div className="sim-round-detail">
                <div className="sim-round-header">
                  <div>
                    <p className="eyebrow">{current.label}</p>
                    <h2>Dream XI vs {current.opponent}</h2>
                  </div>
                </div>

                <MatchExperience
                  key={`quick-${activeRound}`}
                  match={current}
                  roundLabel={current.label}
                  awayName={current.opponent}
                  autoPlay={!completedRounds.has(activeRound)}
                  onComplete={() => setCompletedRounds(previous => previous.has(activeRound) ? previous : new Set(previous).add(activeRound))}
                />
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
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
