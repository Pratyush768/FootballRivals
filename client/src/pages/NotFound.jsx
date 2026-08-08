import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      gap: '20px',
      paddingTop: 'var(--navbar-h)',
    }}>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '96px', color: 'var(--gold)', lineHeight: 1 }}>
        4:0
      </p>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', letterSpacing: '0.02em' }}>
        Page Not Found
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
        That page doesn't exist — or you're offside.
      </p>
      <Link to="/" className="btn btn-primary">← Back to Home</Link>
    </div>
  )
}
