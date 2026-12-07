import { formations } from '../../data/mockData'
import { useDraft } from '../../context/DraftContext'
import './FormationPitch.css'

export default function FormationPitch({ onSlotClick, disabled = false }) {
  const { state } = useDraft()
  const slots = formations[state.formation]

  return (
    <div className="pitch">
      {/* Goal ends */}
      <div className="pitch-goal pitch-goal-top" />
      <div className="pitch-goal pitch-goal-bottom" />
      <div className="pitch-six-yard pitch-six-yard-top" />
      <div className="pitch-six-yard pitch-six-yard-bottom" />
      {/* Centre circle */}
      <div className="pitch-centre-circle" />
      <div className="pitch-centre-spot" />
      {/* Halfway line */}
      <div className="pitch-halfway" />

      {slots.map(slot => {
        const player = state.slots[slot.id]
        const isDisabled = disabled || !player
        return (
          <button
            key={slot.id}
            className={[
              'pitch-slot',
              player   ? 'pitch-slot-filled'  : '',
              player?.legend ? 'pitch-slot-legend' : '',
              disabled ? 'pitch-slot-disabled' : '',
            ].filter(Boolean).join(' ')}
            style={{ left: `${slot.x}%`, top: `${100 - slot.y}%` }}
            onClick={() => !disabled && onSlotClick?.(slot.id)}
            disabled={isDisabled}
            title={player ? `Click to remove ${player.name}` : `Open ${slot.label} position`}
          >
            <span className="pitch-player-avatar" aria-hidden="true">
              {player
                ? <span className="pitch-player-number">{player.number}</span>
                : <span className="pitch-slot-label">{slot.label}</span>}
            </span>
            {player ? (
              <>
                <span className="pitch-slot-name">{player.name}</span>
                {player.legend && <span className="pitch-slot-star">★</span>}
              </>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
