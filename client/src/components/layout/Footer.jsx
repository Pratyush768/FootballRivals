import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">

        <div className="footer-brand">
          <div className="footer-logo">
            <span className="footer-score">7:0</span>
            <span className="footer-name">Dream XI</span>
          </div>
          <p className="footer-tagline">
            Roll the dice. Draft the legends.<br />Dominate the tournament.
          </p>
          <div className="footer-socials">
            <a href="https://github.com/Pratyush768" target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
            </a>
            <a href="#" aria-label="Twitter / X">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h4>Game</h4>
            <Link to="/draft">Draft XI</Link>
            <Link to="/pvp">Player vs Player</Link>
            <Link to="/">How it Works</Link>
          </div>
          <div className="footer-col">
            <h4>Play</h4>
            <Link to="/simulate">Quick simulation</Link>
            <Link to="/tournament">Knockout tournament</Link>
            <Link to="/pvp">Multiplayer status</Link>
          </div>
          <div className="footer-col">
            <h4>Info</h4>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="https://github.com/Pratyush768" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="shell">
          <span>© {new Date().getFullYear()} Dream XI · Built by Pratyush Kumar Sahoo</span>
          <span className="footer-bottom-right">All squad data for educational purposes.</span>
        </div>
      </div>
    </footer>
  )
}
