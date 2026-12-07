import { useEffect, useMemo, useState } from 'react'
import { worldCups, squads } from '../../data/mockData'
import { useDraft } from '../../context/DraftContext'
import { api } from '../../lib/api'
import './DiceRoller.css'

const DRAW_POOL = worldCups.filter(cup => (squads[cup.id]?.players.length ?? 0) >= 11)

const FACE_DOTS = {
  front: [4],
  back: [0, 2, 4, 6, 8],
  right: [0, 4, 8],
  left: [0, 2, 6, 8],
  top: [0, 2, 4, 6, 8],
  bottom: [0, 2, 6, 8],
}

function pause(duration) {
  return new Promise(resolve => window.setTimeout(resolve, duration))
}

function drawLocalSquad(pool) {
  const cup = pool[Math.floor(Math.random() * pool.length)]
  return { id: cup.id, ...squads[cup.id] }
}

export default function DiceRoller({ disabled = false, onRollingChange }) {
  const { state, dispatch } = useDraft()
  const [rolling, setRolling] = useState(false)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [usingFallback, setUsingFallback] = useState(false)
  const previousCupId = state.rolledCupIds[0]
  const rollPool = useMemo(() => {
    const differentTeams = DRAW_POOL.filter(cup => cup.id !== previousCupId)
    return differentTeams.length ? differentTeams : DRAW_POOL
  }, [previousCupId])

  useEffect(() => {
    if (!rolling) return undefined
    const interval = window.setInterval(() => {
      setPreviewIndex(Math.floor(Math.random() * rollPool.length))
    }, 95)
    return () => window.clearInterval(interval)
  }, [rolling, rollPool])

  async function handleRoll() {
    if (rolling || disabled) return

    setRolling(true)
    onRollingChange?.(true)
    setUsingFallback(false)

    const duration = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 300 : 1400
    const exclude = previousCupId ? `?exclude=${encodeURIComponent(previousCupId)}` : ''
    const squadRequest = api.get(`/squads/roll${exclude}`)
      .then(response => {
        if (!Array.isArray(response.squads) || response.squads.length !== 1 || response.squads[0].id === previousCupId) {
          throw new Error('The squad draw did not return exactly one team.')
        }
        return response.squads[0]
      })
      .catch(() => {
        setUsingFallback(true)
        return drawLocalSquad(rollPool)
      })

    try {
      const [squad] = await Promise.all([squadRequest, pause(duration)])
      dispatch({
        type: 'ROLL_RESULT',
        cupIds: [squad.id],
        squads: [squad],
      })
    } finally {
      setRolling(false)
      onRollingChange?.(false)
    }
  }

  const drawnSquad = state.rolledSquads?.[0]
  const cupId = state.rolledCupIds[0]
  const selectedTeam = drawnSquad || (cupId && squads[cupId] ? { id: cupId, ...squads[cupId] } : null)
  const previewCup = rollPool[previewIndex] || rollPool[0]
  const displayTeam = rolling
    ? { id: previewCup.id, team: previewCup.country, flag: previewCup.flag, year: previewCup.year }
    : selectedTeam

  return (
    <section className={`dice-draw-grid ${rolling ? 'dice-draw-grid-rolling' : ''}`} aria-label="Draw a World Cup squad">
      <div className="dice-action-card">
        <div className="dice-action-copy">
          <span className="eyebrow">01 / The draw</span>
          <h2>Roll to reveal a team</h2>
          <p>Roll first to reveal a team’s 11 players. Choose one player, then roll again for a different team.</p>
        </div>
        <button
          className={`dice-btn ${rolling ? 'is-rolling' : ''}`}
          onClick={handleRoll}
          disabled={rolling || disabled}
          aria-label={rolling ? 'Rolling for a different team' : 'Roll to reveal players from one World Cup team'}
        >
          <span className="dice-cube-stage" aria-hidden="true">
            <DiceCube rolling={rolling} />
          </span>
          <span className="dice-btn-copy">
            <strong>{rolling ? 'Drawing a team…' : disabled ? 'Lineup complete' : 'Roll the dice'}</strong>
            <small>{rolling ? 'Shuffling the archive' : disabled ? 'Remove a player to keep drafting' : 'One roll, choose one player'}</small>
          </span>
          <span className="dice-btn-arrow" aria-hidden="true">→</span>
        </button>
        <span className="dice-roll-note" role="status">
          {rolling ? 'The draw is in motion. Player picks are temporarily locked.' : 'Your existing picks stay in place; each new roll switches teams.'}
        </span>
      </div>

      <div className={`selected-team-card ${rolling ? 'selected-team-card-shuffling' : ''}`}>
        <div className="selected-team-heading">
          <span className="eyebrow">Latest team draw</span>
          <span className={`team-live-indicator ${selectedTeam ? 'team-live-indicator-ready' : ''}`}>
            {rolling ? 'Drawing' : state.hasPendingDraw ? 'Choose a player' : selectedTeam ? 'Last draw' : 'Waiting'}
          </span>
        </div>
        {displayTeam ? (
          <div className="selected-team-content" key={`${displayTeam.id}-${rolling ? 'rolling' : 'settled'}`} aria-live={rolling ? 'off' : 'polite'}>
            <span className="selected-team-flag" aria-hidden="true">{displayTeam.flag}</span>
            <div className="selected-team-info">
              <strong>{displayTeam.team}</strong>
              <span>{displayTeam.year} World Cup</span>
            </div>
            {rolling ? (
              <span className="selected-team-count">•••</span>
            ) : (
              <span className="selected-team-count">{selectedTeam.players?.length ?? 0}<small> players</small></span>
            )}
          </div>
        ) : (
          <div className="selected-team-placeholder">
            <span className="selected-team-placeholder-mark" aria-hidden="true">?</span>
            <div>
              <strong>No team drawn yet</strong>
              <span>Roll once to see 11 players from one team.</span>
            </div>
          </div>
        )}
        <p className="selected-team-footnote">
          {selectedTeam && state.hasPendingDraw && !rolling
            ? `Choose one player from ${selectedTeam.team} ${selectedTeam.year}. Players can only fill a matching open position.`
            : selectedTeam && !rolling
              ? `${selectedTeam.team} ${selectedTeam.year} was your last draw. Roll again to reveal a different team.`
              : 'Each roll reveals one team; your full lineup can mix teams.'}
        </p>
        {usingFallback && !rolling && (
          <p className="dice-fallback-note">Offline draw: using the built-in squad data.</p>
        )}
      </div>
    </section>
  )
}

function DiceCube({ rolling }) {
  return (
    <span className={`dice-cube ${rolling ? 'dice-cube-rolling' : ''}`}>
      {Object.entries(FACE_DOTS).map(([face, visibleDots]) => (
        <span className={`dice-face dice-face-${face}`} key={face}>
          {Array.from({ length: 9 }, (_, index) => (
            <span className={`dice-pip ${visibleDots.includes(index) ? 'dice-pip-visible' : ''}`} key={index} />
          ))}
        </span>
      ))}
    </span>
  )
}
