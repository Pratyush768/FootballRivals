import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDraft } from '../context/DraftContext'
import Scoreboard from '../components/game/Scoreboard'
import { simulateKnockout, KNOCKOUT_ROUNDS } from '../lib/simulate'
import { unlock, bumpStats } from '../lib/achievements'
import { useLiveMatch } from '../hooks/useLiveMatch'
import './Simulate.css'
import './Tournament.css'

export default function Tournament() {
  const { isComplete, avgRating, chemistry, chemistryTier, dispatch } = useDraft()
  const [data, setData]           = useState(null)   // full simulateKnockout() result
  const [roundIdx, setRoundIdx]   = useState(0)       // which round is currently revealed
  const [running, setRunning]     = useState(false)
  // Rounds whose live animation has already played — revisiting one shows
  // the final score instantly instead of re-animating it.
  const [playedRounds, setPlayedRounds] = useState(() => new Set())
  const navigate = useNavigate()

  const currentRoundRaw = data?.rounds[roundIdx]
  const isLive = currentRoundRaw && !playedRounds.has(roundIdx)
  const live = useLiveMatch(isLive ? currentRoundRaw : null, {
    onFinish: () => setPlayedRounds(prev => new Set(prev).add(roundIdx)),
  })

  if (!isComplete) {
    return (
      <div className="tourney-page">
        <div className="shell tourney-empty">
          <span className="tourney-empty-icon">🏆</span>
          <h2>Build an XI before entering the bracket.</h2>
          <p>Play vs AI takes you through a full knockout tournament — Round of 32 all the way to the Final.</p>
          <Link to="/draft" className="btn btn-primary">Go to Draft →</Link>
        </div>
      </div>
    )
  }

  async function handleStart() {
    setRunning(true)
    await new Promise(r => setTimeout(r, 700))
    const result = simulateKnockout(avgRating, chemistry)
    setData(result)
    setRoundIdx(0)
    setPlayedRounds(new Set())
    setRunning(false)

    unlock('first-xi')
    if (chemistry >= 80) unlock('high-chem')
    bumpStats({ gamesPlayed: 1 })
    if (result.rounds.some(r => r.penalties)) unlock('penalty-hero')
    if (result.rounds.some(r => r.result === 'win')) unlock('first-win')
    if (result.wonTournament) {
      unlock('champion')
      bumpStats({ wins: 1, tournamentsWon: 1 })
      if (result.rounds.every(r => r.away === 0)) {
        unlock('perfect-run')
        bumpStats({ perfectRuns: 1 })
      }
    }
  }

  function handleContinue() {
    setRoundIdx(i => i + 1)
  }

  function handleReset() {
    setData(null)
    setRoundIdx(0)
    setPlayedRounds(new Set())
  }

  function handleNewXI() {
    dispatch({ type: 'RESET' })
    navigate('/draft')
  }

  const currentRound = data?.rounds[roundIdx]
  // "Finished" = the live minute-by-minute animation for this round has
  // played out (or this round was already watched before) — used to gate
  // anything that would otherwise spoil the result before the clock hits 90'.
  const roundFinished = currentRound && (!isLive || live.finished)
  const isLastPlayed  = data && roundIdx === data.rounds.length - 1
  const stillAlive    = data && !(isLastPlayed && currentRound.result === 'loss')
  const canContinue   = data && roundFinished && stillAlive && roundIdx < data.rounds.length - 1
  const isChampion    = data?.wonTournament && isLastPlayed

  const displayHome   = isLive ? live.home     : currentRound?.home
  const displayAway   = isLive ? live.away     : currentRound?.away
  const displayEvents = isLive ? live.revealed : currentRound?.events
  const displayMinute = isLive ? live.minute   : 90

  return (
    <div className="tourney-page">
      <div className="shell tourney-shell">

        <div className="tourney-header">
          <div>
            <span className="eyebrow">Play vs AI</span>
            <h1 className="tourney-title">Knockout Bracket</h1>
            <p className="tourney-sub">Round of 32 → Round of 16 → Quarter-Final → Semi-Final → Final</p>
          </div>
          <div className="tourney-meta">
            <span className="badge badge-gold">Rating {avgRating}</span>
            <span className="badge badge-green">🔗 {chemistry}% · {chemistryTier}</span>
          </div>
        </div>

        {/* Bracket progress rail */}
        <div className="bracket-rail">
          {KNOCKOUT_ROUNDS.map((r, i) => {
            // Only reveal a round's result once it's actually been watched —
            // rounds are all pre-computed internally, but showing i > roundIdx
            // (or the current round before its clock hits 90') would spoil it.
            const revealed = data?.rounds[i] && (i < roundIdx || (i === roundIdx && roundFinished))
            const played = revealed ? data.rounds[i] : null
            const state =
              !played ? (data && i === roundIdx ? 'live' : 'pending') :
              played.result === 'win' ? 'won' : 'lost'
            const isCurrent = data && i === roundIdx
            return (
              <div key={r} className={`bracket-node bracket-${state} ${isCurrent ? 'bracket-current' : ''}`}>
                <span className="bracket-node-dot" />
                <span className="bracket-node-label">{r}</span>
                {played && (
                  <span className="bracket-node-score">
                    {played.home}–{played.away}{played.penalties ? ` (pens ${played.penalties.home}-${played.penalties.away})` : ''}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        {/* Pre-tournament */}
        {!data && (
          <div className="tourney-kickoff">
            <Scoreboard home={0} away={0} size="lg" label="Dream XI vs The World" />
            <p className="tourney-hint">
              One loss and you're out — draws are settled on penalties.
              Chemistry <strong>{chemistry}%</strong> gives your XI an extra edge.
            </p>
            <button className="btn btn-primary btn-lg" onClick={handleStart} disabled={running}>
              {running ? <><span className="auth-spinner" /> Drawing opponent…</> : '🏆 Enter the Bracket'}
            </button>
          </div>
        )}

        {/* Round result */}
        {currentRound && (
          <div className="tourney-result">
            <div className="tourney-round-card">
              <p className="eyebrow">{currentRound.round}</p>
              <h2>Dream XI vs {currentRound.opponent}</h2>
              <Scoreboard
                home={displayHome} away={displayAway} size="md" label=""
                minute={displayMinute} live={isLive && !live.finished} justScored={isLive ? live.justScored : null}
              />

              {isLive && !live.finished && (
                <button className="btn btn-ghost btn-sm sim-skip-btn" onClick={live.skip}>
                  ⏭ Skip to Full Time
                </button>
              )}

              {roundFinished && currentRound.penalties && (
                <div className="tourney-penalties">
                  🥅 Penalties: <strong>{currentRound.penalties.home}</strong> – <strong>{currentRound.penalties.away}</strong>
                </div>
              )}

              <div className="sim-ticker">
                {displayEvents.length === 0 && (
                  isLive && !live.finished
                    ? <p className="ticker-empty">Kicking off… {displayMinute}' — still 0–0.</p>
                    : <p className="ticker-empty">0–0 in regulation.</p>
                )}
                {displayEvents.map((e, i) => (
                  <div key={i} className={`ticker-event ticker-${e.side}`}>
                    <span className="ticker-minute">{e.minute}'</span>
                    <span className="ticker-dot" />
                    <span className="ticker-desc">{e.side === 'home' ? '⚽ Goal — Dream XI' : '🔴 Conceded'}</span>
                  </div>
                ))}
              </div>

              {roundFinished && (
                <div className={`tourney-outcome tourney-outcome-${currentRound.result}`}>
                  {currentRound.result === 'win'
                    ? (isChampion ? '👑 CHAMPIONS! You won the tournament!' : '✅ Through to the next round!')
                    : '❌ Eliminated — better luck next time.'}
                </div>
              )}
            </div>

            <div className="tourney-actions">
              {canContinue && (
                <button className="btn btn-primary btn-lg" onClick={handleContinue}>
                  Play {data.rounds[roundIdx + 1]?.round} →
                </button>
              )}
              {roundFinished && (!stillAlive || isChampion) && (
                <>
                  <button className="btn btn-primary" onClick={handleReset}>🔄 Play Again</button>
                  <button className="btn btn-ghost" onClick={handleNewXI}>← Build New XI</button>
                  <Link to="/profile" className="btn btn-outline">View Trophies</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
