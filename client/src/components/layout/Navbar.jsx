import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import './Navbar.css'

export default function Navbar() {
  const { isAuth, user, logout } = useAuth()
  const { theme, toggleTheme }   = useTheme()
  const [scrolled, setScrolled]  = useState(false)
  const [menuOpen, setMenuOpen]  = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false) }, [navigate])

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="shell navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-score">7:0</span>
          <span className="navbar-logo-name">Dream XI</span>
        </Link>

        {/* Desktop nav */}
        <nav className="navbar-links">
          <NavLink to="/"          end className={({isActive}) => isActive ? 'active' : ''}>Home</NavLink>
          <NavLink to="/draft"         className={({isActive}) => isActive ? 'active' : ''}>Draft</NavLink>
          <NavLink to="/tournament"    className={({isActive}) => isActive ? 'active' : ''}>Tournament</NavLink>
          <NavLink to="/pvp"           className={({isActive}) => isActive ? 'active' : ''}>PvP</NavLink>
        </nav>

        {/* Desktop auth */}
        <div className="navbar-auth">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle light or dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {isAuth ? (
            <>
              <Link to="/profile" className="navbar-avatar">
                <div className="avatar-circle">
                  {user?.username?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <span>{user?.username}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/draft"    className="btn btn-primary btn-sm">Play Free</Link>
              <Link to="/login"    className="btn btn-ghost btn-sm">Log in</Link>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={`mobile-menu ${menuOpen ? 'mobile-menu-open' : ''}`}>
        <NavLink to="/"          end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <NavLink to="/draft"         onClick={() => setMenuOpen(false)}>Draft</NavLink>
        <NavLink to="/tournament"    onClick={() => setMenuOpen(false)}>Tournament</NavLink>
        <NavLink to="/pvp"           onClick={() => setMenuOpen(false)}>PvP</NavLink>
        <button className="theme-toggle theme-toggle-mobile" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}
        </button>
        <div className="mobile-menu-divider" />
        {isAuth ? (
          <>
            <NavLink to="/profile" onClick={() => setMenuOpen(false)}>Profile</NavLink>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/draft"    className="btn btn-primary" onClick={() => setMenuOpen(false)}>Play Free</Link>
            <Link to="/login"    className="btn btn-ghost"   onClick={() => setMenuOpen(false)}>Log in</Link>
          </>
        )}
      </div>
    </header>
  )
}
