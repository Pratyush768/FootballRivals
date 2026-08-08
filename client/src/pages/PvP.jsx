import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './PvP.css'

export default function PvP() {
  const { isAuth } = useAuth()
  const [view, setView]       = useState('lobby') // lobby | host | join | room
  const [code, setCode]       = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [error, setError]     = useState('')

  function handleCreate() {
    // Generate a random 6-char code for now (will come from the server later)
    const generated = Math.random().toString(36).substring(2, 8).toUpperCase()
    setCode(generated)
    setView('host')
  }

  function handleJoin(e) {
    e.preventDefault()
    if (joinCode.length !== 6) { setError('Room codes are 6 characters.'); return }
    setCode(joinCode.toUpperCase())
    setView('room')
  }

  return (
    <div className="pvp-page">
      <div className="shell pvp-shell">
        <div className="pvp-header">
          <span className="eyebrow">Multiplayer</span>
          <h1 className="pvp-title">Player vs Player</h1>
          <p className="pvp-sub">
            Draft simultaneously against a friend. Share a room code — first to fill 11 shirts triggers the simulation.
          </p>
        </div>

        {view === 'lobby' && (
          <div className="pvp-lobby">
            <button className="pvp-card pvp-card-host" onClick={handleCreate}>
              <span className="pvp-card-icon">🏟️</span>
              <h2>Create Room</h2>
              <p>Generate a 6-character code and share it with your opponent.</p>
              <span className="btn btn-primary pvp-card-btn">Create →</span>
            </button>

            <div className="pvp-or">or</div>

            <form className="pvp-card pvp-card-join" onSubmit={handleJoin}>
              <span className="pvp-card-icon">🔑</span>
              <h2>Join Room</h2>
              <p>Enter the code your opponent shared with you.</p>
              <input
                className="input pvp-code-input"
                placeholder="ROOM CODE"
                maxLength={6}
                value={joinCode}
                onChange={e => { setJoinCode(e.target.value.toUpperCase()); setError('') }}
              />
              {error && <span className="error-text">{error}</span>}
              <button type="submit" className="btn btn-primary pvp-card-btn">Join →</button>
            </form>
          </div>
        )}

        {view === 'host' && (
          <div className="pvp-waiting">
            <div className="pvp-code-display">
              <p className="pvp-code-label">Share this code with your opponent:</p>
              <div className="pvp-code-big">{code}</div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => navigator.clipboard.writeText(code)}
              >
                Copy code
              </button>
            </div>
            <div className="pvp-waiting-dots">
              <span />
              <span />
              <span />
            </div>
            <p className="text-muted">Waiting for opponent to join…</p>
            <button className="btn btn-ghost btn-sm" onClick={() => setView('lobby')}>← Back</button>
          </div>
        )}

        {view === 'room' && (
          <div className="pvp-room">
            <p className="pvp-room-code">Room: <strong>{code}</strong></p>
            <div className="pvp-coming-soon">
              <span>🔌</span>
              <h2>Real-time draft coming in V2</h2>
              <p>
                This screen will show a split draft board — both managers pick simultaneously
                via Socket.io. Wire up the server in Step 9 of the build guide and the
                <code>SocketContext</code> will drive this page automatically.
              </p>
              <button className="btn btn-outline" onClick={() => setView('lobby')}>Back to lobby</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
