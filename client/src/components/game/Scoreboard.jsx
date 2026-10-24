import './Scoreboard.css'

export default function Scoreboard({ home = 0, away = 0, label = 'Dream XI · World Cup', size = 'md' }) {
  return (
    <div className={`scoreboard scoreboard-${size}`}>
      {label && <p className="scoreboard-label">{label}</p>}
      <div className="scoreboard-panel">
        <Digit value={home} />
        <span className="scoreboard-colon">:</span>
        <Digit value={away} />
      </div>
    </div>
  )
}

function Digit({ value }) {
  return (
    <div className="scoreboard-digit">
      <span key={value} className="scoreboard-digit-value">{value}</span>
    </div>
  )
}
