import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDraft } from '../context/DraftContext'
import { squads, formations } from '../data/mockData'
import DiceRoller from '../components/game/DiceRoller'
import FormationPitch from '../components/game/FormationPitch'
import PlayerCard from '../components/game/PlayerCard'
import './Draft.css'

const FORMATION_OPTIONS = ['4-3-3', '4-4-2', '4-2-3-1']

export default function Draft() {
  const { state, dispatch, filledCount, totalSlots, isComplete, chemistry, chemistryTier } = useDraft()
  const [activeSlotId, setActiveSlotId] = useState(null)
  const navigate = useNavigate()

  // All available players from rolled squads, excluding already-picked ones.
  // Prefers squads fetched from the real database (state.rolledSquads);
  // falls back to local data if the dice roll used the offline fallback.
  const takenIds = useMemo(
    () => new Set(Object.values(state.slots).map(p => p.id)),
    [state.slots]
  )
  const availablePlayers = useMemo(() => {
    const source = state.rolledSquads
      ? state.rolledSquads.map(s => ({ cupId: s.id, team: s.team, flag: s.flag, year: s.year, players: s.players }))
      : state.rolledCupIds.map(cupId => squads[cupId] && { cupId, ...squads[cupId] }).filter(Boolean)

    return source.flatMap(squad =>
      squad.players.map(p => ({ ...p, cupFlag: squad.flag, cupYear: squad.year, team: squad.team }))
    ).filter(p => !takenIds.has(p.id))
  }, [state.rolledCupIds, state.rolledSquads, takenIds])

  // The shirt currently selected on the pitch, e.g. { id:'ST', label:'ST', ... }
  const activeSlotDef = useMemo(
    () => activeSlotId ? formations[state.formation].find(s => s.id === activeSlotId) : null,
    [activeSlotId, state.formation]
  )

  // Position lock: only players whose exact position matches the shirt's
  // label are eligible — an ST can only fill an ST shirt, never any other
  // spot on the pitch.
  const eligiblePlayers = useMemo(() => {
    if (!activeSlotDef) return []
    return availablePlayers.filter(p => p.position === activeSlotDef.label)
  }, [availablePlayers, activeSlotDef])

  // AI suggestion — highest-rated player among the eligible (position-matching) pool
  const suggestion = useMemo(() => {
    if (!eligiblePlayers.length) return null
    return eligiblePlayers.reduce((best, p) => p.rating > best.rating ? p : best)
  }, [eligiblePlayers])

  function handlePick(player) {
    if (!activeSlotId) return
    dispatch({ type: 'ASSIGN', slotId: activeSlotId, player })
    setActiveSlotId(null)
  }

  function handleSlotClick(slotId) {
    // If slot already filled, clear it on click
    if (state.slots[slotId]) {
      dispatch({ type: 'CLEAR_SLOT', slotId })
      return
    }
    setActiveSlotId(prev => prev === slotId ? null : slotId)
  }

  return (
    <div className="draft-page">
      <div className="shell draft-shell">

        {/* Header */}
        <div className="draft-header">
          <div>
            <h1 className="draft-title">Build Your XI</h1>
            <p className="draft-sub">Roll for squads → select a shirt → pick a player</p>
          </div>
          <div className="draft-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(filledCount / totalSlots) * 100}%` }}
              />
            </div>
            <span className="progress-label">{filledCount} / {totalSlots} filled</span>
          </div>
        </div>

        {/* Formation selector */}
        <div className="formation-selector">
          {FORMATION_OPTIONS.map(f => (
            <button
              key={f}
              className={`formation-btn ${state.formation === f ? 'formation-btn-active' : ''}`}
              onClick={() => dispatch({ type: 'SET_FORMATION', formation: f })}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Dice */}
        <DiceRoller />
        {(filledCount > 0) && (
          <button
            className="btn btn-ghost btn-sm draft-clear-btn"
            onClick={() => { if (window.confirm('Clear your whole squad and start over?')) dispatch({ type: 'CLEAR_TEAM' }) }}
          >
            🗑️ Clear Team
          </button>
        )}

        {/* Main body — pitch + picker */}
        <div className="draft-body">
          {/* Pitch */}
          <div className="draft-pitch-col">
            <FormationPitch onSlotClick={handleSlotClick} activeSlotId={activeSlotId} />

            {/* Chemistry meter — unique feature */}
            <div className="chemistry-meter" title="Chemistry rises when teammates played in the same World Cup squad, and legends spark extra links">
              <div className="chemistry-meter-head">
                <span>🔗 Chemistry</span>
                <span className="chemistry-meter-tier">{chemistryTier}</span>
              </div>
              <div className="chemistry-meter-bar">
                <div className="chemistry-meter-fill" style={{ width: `${chemistry}%` }} />
              </div>
              <span className="chemistry-meter-pct">{chemistry}%</span>
            </div>

            {isComplete && (
              <div className="draft-cta-row">
                <button
                  className="btn btn-primary draft-simulate-btn"
                  onClick={() => navigate('/tournament')}
                >
                  🏆 Play vs AI — Knockout →
                </button>
                <button
                  className="btn btn-ghost draft-simulate-btn"
                  onClick={() => navigate('/simulate')}
                >
                  Quick Sim (7 rounds) →
                </button>
              </div>
            )}
          </div>

          {/* Player picker */}
          <div className="draft-picker-col">
            {!activeSlotId && !state.rolledCupIds.length && (
              <div className="picker-empty">
                <p>🎲</p>
                <p>Roll the dice first to draw your squads.</p>
              </div>
            )}
            {!activeSlotId && state.rolledCupIds.length > 0 && (
              <div className="picker-empty">
                <p>⬅️</p>
                <p>Click a shirt on the pitch to select it, then pick a player here.</p>
              </div>
            )}
            {activeSlotId && (
              <>
                <div className="picker-header">
                  <p className="picker-label">
                    Picking for: <strong>{activeSlotDef?.label ?? activeSlotId}</strong>
                    <span className="picker-lock-hint"> · only {activeSlotDef?.label} players are eligible for this shirt</span>
                  </p>
                  {suggestion && (
                    <p className="picker-suggestion">🤖 AI suggests: <strong>{suggestion.name}</strong></p>
                  )}
                </div>
                {eligiblePlayers.length === 0 ? (
                  <div className="picker-empty">
                    <p>🚫</p>
                    <p>No {activeSlotDef?.label} players in your rolled squads yet.</p>
                    <p className="text-muted">Roll the dice again to draw fresh squads.</p>
                  </div>
                ) : (
                  <div className="picker-grid">
                    {eligiblePlayers.map(player => (
                      <PlayerCard
                        key={player.id}
                        player={player}
                        onPick={handlePick}
                        highlighted={suggestion?.id === player.id}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
