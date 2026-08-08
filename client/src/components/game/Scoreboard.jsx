import './Scoreboard.css'

export default function Scoreboard({
  home = 0, away = 0, label = 'Dream XI · World Cup', size = 'md',
  minute = null, live = false, justScored = null,
}) {
  return (
    <div className={`scoreboard scoreboard-${size}`}>
      {label && <p className="scoreboard-label">{label}</p>}
      <div className={`scoreboard-panel ${justScored ? `scoreboard-panel-scored-${justScored}` : ''}`}>
        <Digit value={home} pulse={justScored === 'home'} />
        <span className="scoreboard-colon">:</span>
        <Digit value={away} pulse={justScored === 'away'} />
      </div>
      {minute !== null && (
        <p className="scoreboard-clock">
          {live && <span className="scoreboard-live-dot" />}
          {live ? `${minute}'` : 'Full Time'}
        </p>
      )}
    </div>
  )
}

function Digit({ value, pulse }) {
  return (
    <div className={`scoreboard-digit ${pulse ? 'scoreboard-digit-pulse' : ''}`}>
      <span key={value} className="scoreboard-digit-value">{value}</span>
    </div>
  )
}
