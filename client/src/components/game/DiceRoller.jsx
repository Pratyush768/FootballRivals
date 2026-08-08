import { useState } from 'react'
import { worldCups } from '../../data/mockData'
import { useDraft } from '../../context/DraftContext'
import { api } from '../../lib/api'
import './DiceRoller.css'

export default function DiceRoller() {
  const { state, dispatch } = useDraft()
  const [rolling, setRolling] = useState(false)

  async function handleRoll() {
    if (rolling) return
    setRolling(true)

    try {
      // Real player database — fetches 3 random squads (with full player
      // lists) from MongoDB via the server. Falls back to local data
      // below if the server/database isn't reachable.
      const { squads } = await api.get('/squads/roll?count=3')
      await new Promise(r => setTimeout(r, 350)) // keep the little roll animation feel
      dispatch({ type: 'ROLL_RESULT', cupIds: squads.map(s => s.id), squads })
    } catch {
      await new Promise(r => setTimeout(r, 350))
      dispatch({ type: 'ROLL' }) // offline fallback — local mock data
    } finally {
      setRolling(false)
    }
  }

  const rolled = state.rolledSquads
    ? state.rolledSquads.map(s => ({ id: s.id, country: s.team, flag: s.flag, year: s.year }))
    : worldCups.filter(c => state.rolledCupIds.includes(c.id))

  return (
    <div className="dice-roller">
      <button
        className={`dice-btn ${rolling ? 'rolling' : ''}`}
        onClick={handleRoll}
        aria-label="Roll for squads"
      >
        <DiceSVG rolling={rolling} />
        <span>{rolling ? 'Rolling…' : 'Roll the Dice'}</span>
      </button>

      {rolled.length > 0 && (
        <div className="dice-result">
          <p className="dice-result-label">Your squads — pick players from any:</p>
          <div className="dice-cups">
            {rolled.map(c => (
              <div key={c.id} className="dice-cup-pill">
                <span>{c.flag}</span>
                <span>{c.country} {c.year}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {rolled.length === 0 && (
        <p className="dice-hint">Roll to draw three World Cup squads. Pick one player per shirt.</p>
      )}
    </div>
  )
}

function DiceSVG({ rolling }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="32" height="32"
      className={rolling ? 'dice-spin' : ''}
    >
      <rect x="3" y="3" width="42" height="42" rx="10"
        fill="var(--surface-2)" stroke="var(--gold-dim)" strokeWidth="1.5"/>
      <circle cx="16" cy="16" r="3.2" fill="var(--gold)" />
      <circle cx="32" cy="16" r="3.2" fill="var(--gold)" />
      <circle cx="24" cy="24" r="3.2" fill="var(--gold)" />
      <circle cx="16" cy="32" r="3.2" fill="var(--gold)" />
      <circle cx="32" cy="32" r="3.2" fill="var(--gold)" />
    </svg>
  )
}
