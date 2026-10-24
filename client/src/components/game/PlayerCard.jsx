import './PlayerCard.css'

export default function PlayerCard({ player, onPick, disabled, disabledReason, highlighted, compact }) {
  const { name, number, position, rating, legend } = player

  const ratingClass =
    rating >= 95 ? 'rating-elite' :
    rating >= 88 ? 'rating-high' :
    rating >= 80 ? 'rating-mid' : 'rating-low'

  return (
    <button
      className={[
        'player-card',
        legend      ? 'player-card-legend'      : '',
        highlighted ? 'player-card-highlighted' : '',
        compact     ? 'player-card-compact'      : '',
        disabled    ? 'player-card-disabled'     : '',
      ].filter(Boolean).join(' ')}
      onClick={() => !disabled && onPick?.(player)}
      disabled={disabled}
      title={disabledReason || undefined}
      type="button"
    >
      {legend && <span className="player-card-seal" title="Legend">★</span>}
      <span className="player-card-number">{number}</span>
      <span className="player-card-name">{name}</span>
      {disabledReason && <span className="player-card-availability">{disabledReason}</span>}
      <div className="player-card-meta">
        <span className="player-card-position">{position}</span>
        <span className={`player-card-rating ${ratingClass}`}>{rating}</span>
      </div>
    </button>
  )
}
