import { formations } from '../../data/mockData'
import { useDraft } from '../../context/DraftContext'
import './FormationPitch.css'

export default function FormationPitch({ onSlotClick, activeSlotId }) {
  const { state, isComplete } = useDraft()
  const slots = formations[state.formation]

  return (
    <div className={`pitch ${isComplete ? 'pitch-complete' : ''}`}>
      {/* Goal ends */}
      <div className="pitch-goal pitch-goal-top" />
      <div className="pitch-goal pitch-goal-bottom" />
      {/* Centre circle */}
      <div className="pitch-centre-circle"><span className="pitch-ball">⚽</span></div>
      {/* Halfway line */}
      <div className="pitch-halfway" />
      {isComplete && <div className="pitch-complete-banner">🎉 XI complete! 🎉</div>}

      {slots.map((slot, i) => {
        const player = state.slots[slot.id]
        const isActive = activeSlotId === slot.id
        return (
          <button
            key={slot.id}
            className={[
              'pitch-slot',
              player   ? 'pitch-slot-filled'  : '',
              isActive ? 'pitch-slot-active'  : '',
              player?.legend ? 'pitch-slot-legend' : '',
            ].filter(Boolean).join(' ')}
            style={{ left: `${slot.x}%`, top: `${100 - slot.y}%`, '--slot-i': i }}
            onClick={() => onSlotClick?.(slot.id)}
            title={player ? player.name : slot.label}
          >
            {player ? (
              <>
                <span className="pitch-slot-pos-tag">{slot.label}</span>
                <span className="pitch-slot-num">{player.number}</span>
                <span className="pitch-slot-name">{player.name}</span>
                {player.legend && <span className="pitch-slot-star">★</span>}
              </>
            ) : (
              <span className="pitch-slot-label">{slot.label}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
