import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDraft } from '../context/DraftContext'
import { squads, formations } from '../data/mockData'
import DiceRoller from '../components/game/DiceRoller'
import FormationPitch from '../components/game/FormationPitch'
import './Draft.css'

const FORMATION_OPTIONS = ['4-3-3', '4-4-2', '4-2-3-1']
const ATTACK_POSITIONS = new Set(['ST', 'CF', 'LW', 'RW', 'AM', 'CM'])
const DEFENSE_POSITIONS = new Set(['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB'])

export default function Draft() {
  const { state, dispatch, filledCount, totalSlots, isComplete, chemistry, chemistryTier } = useDraft()
  const [isRolling, setIsRolling] = useState(false)
  const navigate = useNavigate()

  const selectedSquad = useMemo(() => {
    const cupId = state.rolledCupIds[0]
    if (!cupId) return null

    const loadedSquad = state.rolledSquads?.find(squad => squad.id === cupId)
    if (loadedSquad) return { cupId, ...loadedSquad }

    return squads[cupId] ? { cupId, ...squads[cupId] } : null
  }, [state.rolledCupIds, state.rolledSquads])

  const takenIds = useMemo(
    () => new Set(Object.values(state.slots).map(player => player.id)),
    [state.slots]
  )

  const openSlotsByPosition = useMemo(() => {
    const slotsByPosition = new Map()
    formations[state.formation].forEach(slot => {
      if (state.slots[slot.id]) return
      const openSlots = slotsByPosition.get(slot.label) || []
      slotsByPosition.set(slot.label, [...openSlots, slot])
    })
    return slotsByPosition
  }, [state.formation, state.slots])

  const availablePlayers = useMemo(() => {
    if (!selectedSquad || !state.hasPendingDraw) return []
    return selectedSquad.players.map(player => ({
      ...player,
      cupId: selectedSquad.cupId,
      cupFlag: selectedSquad.flag,
      cupYear: selectedSquad.year,
      team: selectedSquad.team,
    })).filter(player => !takenIds.has(player.id))
  }, [selectedSquad, state.hasPendingDraw, takenIds])

  const suggestion = useMemo(() => {
    const matching = availablePlayers.filter(player => openSlotsByPosition.has(player.position))
    if (!matching.length) return null
    return matching
      .reduce((best, player) => player.rating > best.rating ? player : best)
  }, [availablePlayers, openSlotsByPosition])

  const lineupPlayers = formations[state.formation].flatMap(slot => {
    const player = state.slots[slot.id]
    return player ? [{ slot, player }] : []
  })
  const averageRating = players => players.length
    ? Math.round(players.reduce((total, { player }) => total + player.rating, 0) / players.length)
    : 0
  const teamRating = averageRating(lineupPlayers)
  const attackRating = averageRating(lineupPlayers.filter(({ slot }) => ATTACK_POSITIONS.has(slot.label)))
  const defenseRating = averageRating(lineupPlayers.filter(({ slot }) => DEFENSE_POSITIONS.has(slot.label)))

  function handlePick(player) {
    if (isRolling || !state.hasPendingDraw) return
    const slot = openSlotsByPosition.get(player.position)?.[0]
    if (!slot) return
    dispatch({ type: 'ASSIGN', slotId: slot.id, player })
  }

  function handleSlotClick(slotId) {
    if (isRolling) return
    if (state.slots[slotId]) dispatch({ type: 'CLEAR_SLOT', slotId })
  }

  function handleFormationChange(formation) {
    if (isRolling || formation === state.formation) return
    if (filledCount > 0 && !window.confirm('Changing formation clears your current picks. Continue?')) return
    dispatch({ type: 'SET_FORMATION', formation })
  }

  function handleClearTeam() {
    if (window.confirm('Clear your whole squad and start over?')) {
      dispatch({ type: 'CLEAR_TEAM' })
    }
  }

  return (
    <main className={`draft-page ${isComplete ? 'draft-complete' : ''}`}>
      <div className="shell draft-shell">
        <header className="draft-header">
          <div className="draft-heading-copy">
            <span className="eyebrow">The squad builder</span>
            <h1 className="draft-title">Build your <span>Dream XI</span></h1>
            <p className="draft-sub">Roll to reveal 11 players, choose one, then roll again for a different team. Players stay in their listed positions.</p>
          </div>
        </header>

        <div className="draft-layout">
          <aside className="draft-controls" aria-label="Lineup controls">
            <div className="draft-progress-card" aria-label={`${filledCount} of ${totalSlots} players selected`}>
              <div className="draft-progress-top">
                <span className="draft-progress-kicker">{isComplete ? 'Lineup complete' : 'Your lineup'}</span>
                <strong>{String(filledCount).padStart(2, '0')}<span> / {totalSlots}</span></strong>
              </div>
              <div className="progress-bar" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${(filledCount / totalSlots) * 100}%` }} />
              </div>
              <span className="progress-label">{isComplete ? 'Ready to play' : 'Players selected'}</span>
            </div>
            {isComplete ? (
              <div className="draft-complete-actions">
                <button className="draft-complete-button" onClick={() => navigate('/tournament')}>
                  Simulate the cup <span aria-hidden="true">→</span>
                </button>
                <button className="draft-quick-button" onClick={() => navigate('/simulate')}>
                  Quick simulation
                </button>
              </div>
            ) : (
              <>
            <div className="draft-toolbar">
              <div className="formation-control">
                <div>
                  <span className="toolbar-label">Formation</span>
                  <span className="toolbar-hint">Choose your shape</span>
                </div>
                <div className="formation-selector" role="group" aria-label="Choose formation">
                  {FORMATION_OPTIONS.map(formation => (
                    <button
                      key={formation}
                      className={`formation-btn ${state.formation === formation ? 'formation-btn-active' : ''}`}
                      onClick={() => handleFormationChange(formation)}
                      disabled={isRolling}
                      aria-pressed={state.formation === formation}
                    >
                      {formation}
                    </button>
                  ))}
                </div>
              </div>
              {filledCount > 0 && (
                <button className="btn btn-ghost btn-sm draft-clear-btn" onClick={handleClearTeam} disabled={isRolling}>
                  Clear lineup
                </button>
              )}
            </div>
            <DiceRoller disabled={isComplete} onRollingChange={setIsRolling} />
              </>
            )}
          </aside>

          <div className={`draft-workspace ${isRolling ? 'draft-workspace-locked' : ''}`}>
          <section className="draft-roster-panel" aria-labelledby="roster-title">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">02 / Your roster</span>
                <h2 id="roster-title">Starting XI</h2>
              </div>
              <span className="panel-count">{filledCount} of {totalSlots}</span>
            </div>

            <p className="picker-position-note">Choosing a player automatically fills an open shirt matching their listed position.</p>
            <FormationPitch onSlotClick={handleSlotClick} disabled={isRolling} />

            <div className="chemistry-meter" title="Chemistry rises when players share a World Cup squad; legends add extra links">
              <div className="chemistry-meter-head">
                <span>Squad chemistry</span>
                <span className="chemistry-meter-tier">{chemistryTier}</span>
              </div>
              <div className="chemistry-meter-bar">
                <div className="chemistry-meter-fill" style={{ width: `${chemistry}%` }} />
              </div>
              <span className="chemistry-meter-pct">{chemistry}%</span>
            </div>

            {isComplete && (
              <div className="draft-cta-row">
                <button className="btn btn-primary draft-simulate-btn" onClick={() => navigate('/tournament')} disabled={isRolling}>
                  Enter knockout tournament <span aria-hidden="true">→</span>
                </button>
                <button className="btn btn-ghost draft-simulate-btn" onClick={() => navigate('/simulate')} disabled={isRolling}>
                  Run a quick simulation <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </section>

          <section className="draft-picker-panel" aria-labelledby="picker-title">
            <div className={`panel-heading picker-panel-heading${isComplete ? ' box-score-heading' : ''}`}>
              <div>
                <span className="eyebrow" id={isComplete ? 'picker-title' : undefined}>{isComplete ? `Box score · ${filledCount}/${totalSlots}` : '03 / Pick your players'}</span>
                <h2 id={!isComplete ? 'picker-title' : undefined}>{isComplete ? 'Team rating' : 'Squad selection'}</h2>
              </div>
              {isComplete && <strong className="box-score-rating">{teamRating}</strong>}
              {!isComplete && selectedSquad && <span className="panel-count">{availablePlayers.length} in this draw</span>}
            </div>

            {isComplete ? (
              <div className="box-score">
                <div className="box-score-summary">
                  <div className="box-score-splits">
                    <span><strong>{attackRating}</strong> Attack</span>
                    <span><strong>{defenseRating}</strong> Defense</span>
                  </div>
                </div>
                <div className="box-score-list">
                  {lineupPlayers.map(({ slot, player }) => (
                    <div className="box-score-row" key={slot.id}>
                      <span className="box-score-position">{slot.label}</span>
                      <span className="box-score-player">{player.name}</span>
                      <strong>{player.rating}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : !selectedSquad ? (
              <div className="picker-empty">
                <span className="picker-empty-icon" aria-hidden="true">01</span>
                <h3>Roll to reveal players</h3>
                <p>Roll the dice first. You’ll see one team’s players and choose one to add.</p>
              </div>
            ) : !state.hasPendingDraw ? (
              <div className="picker-empty picker-empty-ready">
                <span className="picker-empty-icon" aria-hidden="true">02</span>
                <h3>Roll for the next player</h3>
                <p>Your last draw is used. Roll again to reveal 11 players from a different team.</p>
              </div>
            ) : (
              <>
                <div className="picker-header">
                  <div>
                    <span className="picker-label">Choose one player</span>
                    <strong>{selectedSquad.team} {selectedSquad.year}</strong>
                  </div>
                  {suggestion && (
                    <p className="picker-suggestion">Top fit <strong>{suggestion.name}</strong></p>
                  )}
                </div>
                <p className="picker-position-note">Players can only fill an open shirt with the same position. Unavailable players have no matching spot left.</p>
                {availablePlayers.length > 0 && !availablePlayers.some(player => openSlotsByPosition.has(player.position)) && (
                  <p className="picker-position-note">This team has no players for the positions still open. Roll again for a different team.</p>
                )}
                {availablePlayers.length ? (
                  <div className="picker-grid">
                    {availablePlayers.map(player => (
                      <button
                        key={player.id}
                        type="button"
                        className={`box-score-row picker-player-row${suggestion?.id === player.id ? ' picker-player-row-highlighted' : ''}`}
                        onClick={() => handlePick(player)}
                        disabled={isRolling || !openSlotsByPosition.has(player.position)}
                        title={!openSlotsByPosition.has(player.position) ? `No open ${player.position} spot` : `Add ${player.name}`}
                      >
                        <span className="box-score-position">{player.position}</span>
                        <span className="box-score-player">{player.name}</span>
                        <strong>{player.rating}</strong>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="picker-empty picker-empty-small">
                    <h3>No unpicked players in this draw</h3>
                    <p>Roll again for a different team to choose your next player.</p>
                  </div>
                )}
              </>
            )}
          </section>
          </div>
        </div>
      </div>
    </main>
  )
}
