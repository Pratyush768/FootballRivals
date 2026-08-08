import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()

  const [form, setForm]     = useState({ username: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.username || form.username.length < 3) errs.username = 'Username must be at least 3 characters.'
    if (!form.email || !form.email.includes('@'))   errs.email    = 'Enter a valid email address.'
    if (!form.password || form.password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (form.password !== form.confirm)             errs.confirm  = 'Passwords do not match.'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await register(form.username, form.email, form.password)
      navigate('/draft')
    } catch (err) {
      setErrors({ general: err.message || 'Registration failed. Try a different username or email.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* Left decorative panel */}
      <div className="auth-panel auth-panel-left">
        <div className="auth-panel-inner">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-score">7:0</span>
            <span className="auth-logo-name">Dream XI</span>
          </Link>
          <div className="auth-panel-text">
            <h2>Join the tournament.</h2>
            <p>Thousands of managers are drafting right now. Build your account in 30 seconds and start playing.</p>
          </div>
          <div className="auth-pitch-decor" aria-hidden="true">
            <div className="auth-pitch-stripes" />
            <div className="auth-pitch-circle" />
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="auth-panel auth-panel-right">
        <div className="auth-form-wrap">
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Already have one? <Link to="/login">Log in</Link></p>

          {errors.general && (
            <div className="auth-error" role="alert">⚠️ {errors.general}</div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="input-group">
              <label className="input-label" htmlFor="username">Username</label>
              <input
                id="username" name="username" type="text"
                className={`input ${errors.username ? 'input-error' : ''}`}
                placeholder="your_handle"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
              />
              {errors.username && <span className="error-text">{errors.username}</span>}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email" name="email" type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password" name="password" type="password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                placeholder="At least 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="confirm">Confirm password</label>
              <input
                id="confirm" name="confirm" type="password"
                className={`input ${errors.confirm ? 'input-error' : ''}`}
                placeholder="••••••••"
                value={form.confirm}
                onChange={handleChange}
                autoComplete="new-password"
              />
              {errors.confirm && <span className="error-text">{errors.confirm}</span>}
            </div>

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? <span className="auth-spinner" /> : 'Create account →'}
            </button>
          </form>

          <p className="auth-terms">
            By signing up you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  )
}
