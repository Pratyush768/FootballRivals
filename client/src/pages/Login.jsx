import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Login() {
  const { login }  = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()
  const from       = location.state?.from?.pathname || '/draft'

  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-panel auth-panel-left">
        <div className="auth-panel-inner">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-score">7:0</span>
            <span className="auth-logo-name">Dream XI</span>
          </Link>
          <div className="auth-panel-text">
            <h2>Welcome back, manager.</h2>
            <p>Your squad is waiting. Log in and continue building the greatest XI history never saw.</p>
          </div>
          <div className="auth-pitch-decor" aria-hidden="true">
            <div className="auth-pitch-stripes" />
            <div className="auth-pitch-circle" />
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-panel auth-panel-right">
        <div className="auth-form-wrap">
          <h1 className="auth-title">Log in</h1>
          <p className="auth-subtitle">Don't have an account? <Link to="/register">Sign up free</Link></p>

          {error && (
            <div className="auth-error" role="alert">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={`auth-form ${error ? 'form-shake' : ''}`} noValidate>
            <div className="input-group">
              <label className="input-label" htmlFor="email">Email</label>
              <input
                id="email" name="email" type="email"
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password"
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? <span className="auth-spinner" /> : 'Log in →'}
            </button>
          </form>

          <p className="auth-divider-text"><span>or</span></p>

          <Link to="/register" className="btn btn-ghost auth-switch-btn">
            Create a new account
          </Link>
        </div>
      </div>
    </div>
  )
}
