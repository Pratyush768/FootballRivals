import { Link } from 'react-router-dom'
import './PvP.css'

export default function PvP() {
  return (
    <div className="pvp-page">
      <div className="shell pvp-shell">
        <div className="pvp-header">
          <span className="eyebrow">Multiplayer · Planned</span>
          <h1 className="pvp-title">Player vs Player</h1>
          <p className="pvp-sub">
            Live room creation and head-to-head drafting are still in development.
          </p>
        </div>

        <div className="pvp-coming-soon">
          <span aria-hidden="true">⚽</span>
          <h2>Multiplayer is coming soon</h2>
          <p>
            For now, build a squad and play the solo tournament modes. The game runs in your browser with its built-in player data.
          </p>
          <Link to="/draft" className="btn btn-primary">Build a Dream XI</Link>
        </div>
      </div>
    </div>
  )
}
