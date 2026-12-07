import { useEffect, useRef, useState } from 'react'
import './MatchExperience.css'

const HOME_PLAYERS = [
  [8, 50], [24, 18], [24, 39], [24, 61], [24, 82],
  [44, 27], [44, 50], [44, 73], [64, 30], [64, 70], [84, 50],
]

const AWAY_PLAYERS = [
  [92, 50], [76, 18], [76, 39], [76, 61], [76, 82],
  [56, 27], [56, 50], [56, 73], [36, 30], [36, 70], [16, 50],
]

export default function MatchExperience({
  match,
  roundLabel,
  homeName = 'Dream XI',
  awayName = 'The World',
  autoPlay = true,
  onComplete,
  postMatchMessage,
}) {
  const events = Array.isArray(match.events) ? match.events : []
  const penalties = match.penalties
  const totalKicks = (penalties?.home?.length ?? 0) + (penalties?.away?.length ?? 0)
  const [minute, setMinute] = useState(autoPlay ? 0 : 90)
  const [phase, setPhase] = useState(autoPlay ? 'playing' : 'finished')
  const [kickIndex, setKickIndex] = useState(autoPlay ? 0 : totalKicks)
  const [penaltyBeat, setPenaltyBeat] = useState('ready')
  const [goalMoment, setGoalMoment] = useState(null)
  const completionNotified = useRef(!autoPlay)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (phase === 'finished' && !completionNotified.current) {
      completionNotified.current = true
      onCompleteRef.current?.()
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'half-time' && phase !== 'full-time' && phase !== 'penalties') return undefined

    let timer
    if (phase === 'playing') {
      if (minute >= 90) {
        timer = setTimeout(() => setPhase('full-time'), 480)
      } else {
        timer = setTimeout(() => {
          const nextMinute = minute + 1
          setMinute(nextMinute)
          if (nextMinute === 45) setPhase('half-time')
        }, 85)
      }
    } else if (phase === 'half-time') {
      timer = setTimeout(() => setPhase('playing'), 760)
    } else if (phase === 'full-time') {
      timer = setTimeout(() => setPhase(penalties ? 'penalties' : 'finished'), penalties ? 1100 : 650)
    } else if (kickIndex >= totalKicks) {
      timer = setTimeout(() => setPhase('finished'), penaltyBeat === 'result' ? 850 : 650)
    } else if (penaltyBeat === 'ready') {
      timer = setTimeout(() => setPenaltyBeat('strike'), 900)
    } else if (penaltyBeat === 'strike') {
      timer = setTimeout(() => {
        setKickIndex(index => index + 1)
        setPenaltyBeat('result')
      }, 240)
    } else {
      timer = setTimeout(() => setPenaltyBeat('ready'), 720)
    }

    return () => clearTimeout(timer)
  }, [phase, minute, kickIndex, totalKicks, penalties, penaltyBeat])

  const visibleEvents = events.filter(event => event.minute <= minute)
  const homeScore = visibleEvents.filter(event => event.side === 'home').length
  const awayScore = visibleEvents.filter(event => event.side === 'away').length
  const homeKicksShown = Math.ceil(kickIndex / 2)
  const awayKicksShown = Math.floor(kickIndex / 2)
  const homePenaltyScore = (penalties?.home ?? []).slice(0, homeKicksShown).reduce((sum, scored) => sum + Number(scored), 0)
  const awayPenaltyScore = (penalties?.away ?? []).slice(0, awayKicksShown).reduce((sum, scored) => sum + Number(scored), 0)
  const lastKickIndex = kickIndex - 1
  const lastKickSide = lastKickIndex < 0 ? null : lastKickIndex % 2 === 0 ? 'home' : 'away'
  const lastKickScored = lastKickSide === 'home'
    ? penalties?.home?.[Math.floor(lastKickIndex / 2)]
    : penalties?.away?.[Math.floor(lastKickIndex / 2)]
  const activeKickSide = kickIndex % 2 === 0 ? 'home' : 'away'
  const activeKickScored = activeKickSide === 'home'
    ? penalties?.home?.[Math.floor(kickIndex / 2)]
    : penalties?.away?.[Math.floor(kickIndex / 2)]
  const activeShooter = phase === 'penalties' && penaltyBeat !== 'result' && kickIndex < totalKicks
    ? (kickIndex % 2 === 0 ? homeName : awayName)
    : null
  const shotSide = penaltyBeat === 'result' ? lastKickSide : activeKickSide
  const shotScored = penaltyBeat === 'result' ? lastKickScored : activeKickScored
  const latestEvent = visibleEvents.at(-1)
  const clockPhase = phase === 'playing'
    ? minute < 45 ? 'FIRST HALF' : 'SECOND HALF'
    : phase === 'paused' ? 'PAUSED'
      : phase === 'half-time' ? 'HALF-TIME'
        : phase === 'full-time' ? 'FULL TIME'
          : phase === 'penalties' ? 'PENALTY SHOOTOUT'
            : 'FULL TIME'

  useEffect(() => {
    if (phase !== 'playing') return undefined
    const eventIndex = events.findIndex(event => event.minute === minute)
    if (eventIndex === -1) return undefined
    const event = events[eventIndex]
    setGoalMoment({ ...event, id: eventIndex })
  }, [minute, events, phase])

  useEffect(() => {
    if (!goalMoment) return undefined
    const timer = setTimeout(() => setGoalMoment(null), 1700)
    return () => clearTimeout(timer)
  }, [goalMoment])

  function handlePause() {
    setPhase(current => current === 'paused' ? 'playing' : 'paused')
  }

  function handleSkip() {
    setMinute(90)
    setKickIndex(totalKicks)
    setPhase('finished')
  }

  function handleReplay() {
    completionNotified.current = false
    setMinute(0)
    setKickIndex(0)
    setPenaltyBeat('ready')
    setGoalMoment(null)
    setPhase('playing')
  }

  const matchMessage = postMatchMessage || (
    penalties
      ? `${penalties.winner === 'home' ? homeName : awayName} wins on penalties.`
      : match.result === 'draw'
        ? 'Full time — the match ends level.'
        : `${match.result === 'win' ? homeName : awayName} wins at full time.`
  )
  const homeWon = penalties?.winner ? penalties.winner === 'home' : match.result === 'win'

  return (
    <section className="match-experience" aria-label={`${roundLabel || 'Match'} live replay`}>
      <div className={`match-arena match-phase-${phase}`}>
        <div className="match-arena-header">
          <div className="match-arena-kicker">
            <span className={`match-live-indicator ${phase === 'playing' ? 'is-live' : ''}`} />
            <span>{phase === 'playing' ? 'LIVE MATCH' : 'MATCH CENTRE'}</span>
            {roundLabel && <span className="match-round-chip">{roundLabel}</span>}
          </div>
          <div className={`match-clock match-clock-${phase}`} role="timer" aria-label={`Match clock: minute ${minute}`}>
            <span>{clockPhase}</span>
            <strong>{String(minute).padStart(2, '0')}<small>'</small></strong>
          </div>
        </div>

        <div className="match-scoreline">
          <div className="match-team match-team-home">
            <span className="match-team-crest">XI</span>
            <span><small>HOME</small><strong>{homeName}</strong></span>
          </div>
          <div className="match-live-score" aria-label={`${homeScore} to ${awayScore}`}>
            <span key={`home-${homeScore}`} className="match-score-number">{homeScore}</span>
            <span className="match-score-divider">:</span>
            <span key={`away-${awayScore}`} className="match-score-number">{awayScore}</span>
          </div>
          <div className="match-team match-team-away">
            <span><small>AWAY</small><strong>{awayName}</strong></span>
            <span className="match-team-crest match-team-crest-away">VS</span>
          </div>
        </div>

        <div className="match-field" aria-label="Animated top-down match view">
          <span className="match-field-boundary" />
          <span className="match-field-halfway" />
          <span className="match-field-circle" />
          <span className="match-field-spot" />
          <span className="match-field-box match-field-box-home" />
          <span className="match-field-box match-field-box-away" />
          {HOME_PLAYERS.map(([x, y], index) => (
            <span key={`home-${index}`} className="match-player match-player-home" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
          {AWAY_PLAYERS.map(([x, y], index) => (
            <span key={`away-${index}`} className="match-player match-player-away" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
          {phase === 'penalties' && penaltyBeat !== 'result' && (
            <div
              className={`match-penalty-target match-penalty-target-${penaltyBeat}`}
              style={{ left: activeKickSide === 'home' ? '86%' : '14%' }}
              aria-hidden="true"
            >
              <span>{penaltyBeat === 'ready' ? 'AIM' : 'SHOT'}</span>
            </div>
          )}
          <span
            className={`match-ball${phase === 'penalties' ? ` match-ball-penalty-${penaltyBeat}${penaltyBeat === 'result' ? ` match-ball-penalty-${shotScored ? 'scored' : 'missed'}` : ''}` : ''}`}
            style={phase === 'penalties' && penaltyBeat !== 'ready'
              ? {
                left: shotSide === 'home' ? '86%' : '14%',
                top: penaltyBeat === 'result' && !shotScored ? '23%' : '50%',
              }
              : { left: `${12 + ((minute * 1.37) % 76)}%`, top: `${48 + Math.sin(minute * 0.42) * 24}%` }}
          />
          {goalMoment && (
            <div key={goalMoment.id} className={`match-goal-flash match-goal-${goalMoment.side}`} role="status">
              <span>GOAL!</span>
              <small>{goalMoment.side === 'home' ? homeName : awayName} · {goalMoment.minute}'</small>
            </div>
          )}
          {phase === 'half-time' && <div className="match-break-banner">HALF-TIME</div>}
          {phase === 'full-time' && <div className="match-break-banner">FULL TIME{penalties ? ' · LEVEL' : ''}</div>}
          {phase === 'finished' && homeWon && (
            <div className="match-win-celebration" aria-hidden="true">
              {Array.from({ length: 24 }, (_, index) => (
                <i
                  key={index}
                  className="match-confetti-piece"
                  style={{
                    '--confetti-x': `${(index * 43 + 7) % 100}%`,
                    '--confetti-delay': `${(index % 6) * 0.07}s`,
                    '--confetti-color': ['var(--gold-light)', 'var(--green-accent)', 'var(--red)', '#fffdf4'][index % 4],
                  }}
                />
              ))}
              <div className="match-win-badge">
                <span aria-hidden="true">🏆</span>
                <strong>VICTORY!</strong>
                <small>WHAT A PERFORMANCE</small>
              </div>
            </div>
          )}
        </div>

        <div className="match-clock-track" aria-label={`Match clock ${minute} of 90 minutes`}>
          <span style={{ width: `${(minute / 90) * 100}%` }} />
        </div>

        {penalties && (phase === 'penalties' || phase === 'finished') && (
          <div className="match-shootout" aria-live="polite">
            <div className="match-shootout-heading">
              <span className="shootout-whistle">PEN</span>
              <div><strong>Penalty shootout</strong><small>{activeShooter ? `${activeShooter} ${penaltyBeat === 'strike' ? 'takes the shot' : 'is stepping up'}` : phase === 'penalties' && penaltyBeat === 'result' ? `${lastKickSide === 'home' ? homeName : awayName} ${lastKickScored ? 'scores!' : 'misses!'}` : 'Shootout complete'}</small></div>
              {phase === 'penalties' && penaltyBeat === 'result' && lastKickSide && (
                <span className={`shootout-call ${lastKickScored ? 'shootout-scored' : 'shootout-missed'}`}>
                  {lastKickScored ? 'GOAL' : 'MISSED'}
                </span>
              )}
            </div>
            <div className="match-shootout-score">
              <PenaltyRow name={homeName} kicks={penalties.home || []} shown={homeKicksShown} score={homePenaltyScore} side="home" active={phase === 'penalties' && penaltyBeat !== 'result' && kickIndex % 2 === 0 && kickIndex < totalKicks} />
              <PenaltyRow name={awayName} kicks={penalties.away || []} shown={awayKicksShown} score={awayPenaltyScore} side="away" active={phase === 'penalties' && penaltyBeat !== 'result' && kickIndex % 2 === 1 && kickIndex < totalKicks} />
            </div>
          </div>
        )}

        <div className="match-event-feed" aria-live="polite" aria-relevant="additions">
          {visibleEvents.length === 0 ? (
            <p className="match-event-placeholder">Kick-off · waiting for the first chance</p>
          ) : visibleEvents.slice(-4).reverse().map((event, index) => (
            <div key={`${event.minute}-${event.side}-${index}`} className={`match-event match-event-${event.side}`}>
              <span>{event.minute}'</span>
              <strong>{event.side === 'home' ? '⚽ GOAL' : '🔴 CONCEDED'}</strong>
              <small>{event.side === 'home' ? homeName : awayName}</small>
            </div>
          ))}
          {phase === 'finished' && match.stage === 'group' && match.result === 'draw' && !penalties && (
            <p className="match-draw-note">Group match ends level — no shootout in the group stage.</p>
          )}
        </div>

        {phase === 'finished' && (
          <div className={`match-final-message${homeWon ? ' match-final-win' : ''}`} role="status">{matchMessage}</div>
        )}
      </div>

      <div className="match-experience-footer">
        <div className="match-playback-note">
          <span className={phase === 'playing' ? 'playback-pulse' : ''} />
          {phase === 'playing' ? (latestEvent ? `Latest: ${latestEvent.minute}' ${latestEvent.side === 'home' ? homeName : awayName}` : 'Match in progress') : phase === 'finished' ? 'Final whistle' : clockPhase}
        </div>
        <div className="match-playback-controls">
          {(phase === 'playing' || phase === 'paused') && (
            <button type="button" className="match-control-btn" onClick={handlePause}>
              {phase === 'paused' ? '▶ Resume' : 'Ⅱ Pause'}
            </button>
          )}
          {phase !== 'finished' && (
            <button type="button" className="match-control-btn match-control-skip" onClick={handleSkip}>
              Skip to result <span aria-hidden="true">→</span>
            </button>
          )}
          {phase === 'finished' && (
            <button type="button" className="match-control-btn" onClick={handleReplay}>
              ↻ Replay match
            </button>
          )}
        </div>
      </div>

    </section>
  )
}

function PenaltyRow({ name, kicks, shown, score, side, active }) {
  return (
    <div className={`shootout-row shootout-row-${side}`}>
      <span className="shootout-team-name">{name}</span>
      <span className="shootout-kicks">
        {kicks.map((scored, index) => (
          <i
            key={index}
            className={[
              'shootout-kick',
              index < shown ? scored ? 'kick-scored' : 'kick-missed' : '',
              index === shown && shown < kicks.length && active ? 'kick-next' : '',
            ].filter(Boolean).join(' ')}
          >
            {index < shown ? scored ? '✓' : '×' : '·'}
          </i>
        ))}
      </span>
      <strong className="shootout-total">{score}</strong>
    </div>
  )
}
