import { Link } from 'react-router-dom'
import Scoreboard from '../components/game/Scoreboard'
import { useScrollReveal, useCountUp } from '../hooks/useScrollReveal'
import './Home.css'

/* ── DATA ──────────────────────────────────────────── */
const steps = [
  { n:'01', icon:'🎲', title:'Roll', body:'Shake the dice and draw three legendary World Cup squads. Your pool is set.' },
  { n:'02', icon:'⚽', title:'Draft', body:'Pick one player per shirt from any of your rolled squads. Strategy matters.' },
  { n:'03', icon:'🏆', title:'Simulate', body:'Watch your XI battle through 7 rounds. Can you go all the way 7–0?' },
]

const features = [
  { icon:'🏆', title:'Play vs AI — Knockout', body:'A real bracket: Round of 32, Round of 16, Quarter-Final, Semi-Final, Final. Lose once and you\'re out — draws go to penalties.', badge:'New' },
  { icon:'🔗', title:'Chemistry Engine', body:'Draft teammates who actually played together and your XI\'s chemistry rises — giving you a real edge in every simulated match.', badge:'Unique' },
  { icon:'⚡', title:'Real-Time PvP', body:'Challenge a friend to a live head-to-head draft. Both of you pick simultaneously — no turn-waiting.', badge:'Live' },
  { icon:'📅', title:'50+ World Cups', body:'Draw from 70 years of World Cup history. Build a team that crosses eras and defies logic.', badge:'Historical' },
  { icon:'🤖', title:'AI Draft Assistant', body:'An intelligent suggestion engine watches your formation and recommends the statistically strongest pick.', badge:'Smart' },
  { icon:'🎖️', title:'Trophy Cabinet', body:'Unlock badges — Perfect Run, Penalty Hero, Legend Stack — and track your career stats on your profile.', badge:'Progression' },
]

const modes = [
  { icon:'🏆', title:'Play vs AI', body:'Draft your XI, then fight through a full knockout bracket against the computer — Round of 32 to the Final.', to:'/draft', cta:'Enter the bracket' },
  { icon:'🎲', title:'Quick Sim', body:'Skip the bracket. Simulate a fast 7-round tournament and see if you can go unbeaten, 7-0.', to:'/draft', cta:'Quick simulate' },
  { icon:'🤝', title:'PvP with Friends', body:'Share a room code and draft head-to-head in real time. Best XI wins bragging rights.', to:'/pvp', cta:'Challenge a friend' },
]

const stats = [
  { label:'World Cup Squads',  end:50 },
  { label:'Historic Players',  end:700 },
  { label:'Possible XIs',      end:9999 },
  { label:'Avg Match Rating',  end:87 },
]

/* ── COMPONENT ─────────────────────────────────────── */
export default function Home() {
  return (
    <div className="home">
      <HeroSection />
      <HowItWorksSection />
      <ModesSection />
      <FeaturesSection />
      <StatsSection />
      <CTASection />
    </div>
  )
}

/* ── HERO ──────────────────────────────────────────── */
function HeroSection() {
  return (
    <section className="hero">
      {/* Animated pitch background */}
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-pitch-lines" />
        <div className="hero-gradient" />
        {/* Floating particles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="hero-particle" style={{
            left:`${10 + i * 11}%`,
            animationDelay:`${i * 0.4}s`,
            animationDuration:`${3 + i * 0.5}s`,
          }}/>
        ))}
      </div>

      <div className="hero-content shell">
        <p className="eyebrow hero-eyebrow">World Cup Draft Simulator</p>

        <Scoreboard home={7} away={0} size="lg" label="" />

        <h1 className="hero-title">
          Build Your Dream<br />
          <span className="hero-title-gold">World Cup XI</span>
        </h1>

        <p className="hero-subtitle">
          Roll the dice. Draft from history's greatest squads. Simulate a 7-match
          tournament and see if your XI can go the distance — unbeaten.
        </p>

        <div className="hero-actions">
          <Link to="/draft" className="btn btn-primary btn-lg">
            Play Now — No Sign Up →
          </Link>
          <Link to="/login" className="btn btn-ghost btn-lg">
            Log in to save progress
          </Link>
        </div>

        <div className="hero-badges">
          <span className="badge badge-gold">🏆 Play vs AI Bracket</span>
          <span className="badge badge-green">🔗 Chemistry Engine</span>
          <span className="badge badge-gold">⚡ Real-Time PvP</span>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll" aria-hidden="true">
        <span className="hero-scroll-arrow">↓</span>
      </div>
    </section>
  )
}

/* ── HOW IT WORKS ──────────────────────────────────── */
function HowItWorksSection() {
  const ref = useScrollReveal()
  return (
    <section className="section how-section" ref={ref}>
      <div className="shell">
        <p className="eyebrow section-eyebrow reveal">How It Works</p>
        <h2 className="section-title reveal reveal-delay-1">Three steps to glory</h2>

        <div className="how-grid">
          {steps.map((step, i) => (
            <div key={step.n} className={`how-card reveal reveal-delay-${i + 1}`}>
              <div className="how-card-top">
                <span className="how-num">{step.n}</span>
                <span className="how-icon">{step.icon}</span>
              </div>
              <h3 className="how-title">{step.title}</h3>
              <p className="how-body">{step.body}</p>
              {i < steps.length - 1 && <span className="how-arrow" aria-hidden="true">→</span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── GAME MODES ────────────────────────────────────── */
function ModesSection() {
  const ref = useScrollReveal()
  return (
    <section className="section modes-section" ref={ref}>
      <div className="shell">
        <p className="eyebrow section-eyebrow reveal">Game Modes</p>
        <h2 className="section-title reveal reveal-delay-1">Play it your way</h2>

        <div className="modes-grid">
          {modes.map((m, i) => (
            <Link key={m.title} to={m.to} className={`mode-card card reveal reveal-delay-${i + 1}`}>
              <div className="mode-icon">{m.icon}</div>
              <h3 className="mode-title">{m.title}</h3>
              <p className="mode-body">{m.body}</p>
              <span className="mode-cta">{m.cta} →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── FEATURES ──────────────────────────────────────── */
function FeaturesSection() {
  const ref = useScrollReveal()
  return (
    <section className="section features-section" ref={ref}>
      <div className="shell">
        <p className="eyebrow section-eyebrow reveal">Features</p>
        <h2 className="section-title reveal reveal-delay-1">Everything a football manager needs</h2>

        <div className="features-grid">
          {features.map((f, i) => (
            <div key={f.title} className={`feature-card card reveal reveal-delay-${(i % 3) + 1}`}>
              <div className="feature-icon">{f.icon}</div>
              <span className="badge badge-gold feature-badge">{f.badge}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-body">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── STATS ─────────────────────────────────────────── */
function StatsSection() {
  const ref = useScrollReveal()
  const refs = stats.map(() => useCountUp)

  return (
    <section className="section stats-section" ref={ref}>
      <div className="shell">
        <div className="stats-grid">
          {stats.map((s, i) => (
            <StatItem key={s.label} stat={s} delay={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function StatItem({ stat, delay }) {
  const numRef = useCountUp(stat.end)
  return (
    <div className={`stat-item reveal reveal-delay-${delay + 1}`}>
      <span className="stat-num" ref={numRef}>0</span>
      <span className="stat-suffix">{stat.end >= 9000 ? '+' : ''}</span>
      <p className="stat-label">{stat.label}</p>
    </div>
  )
}

/* ── CTA ───────────────────────────────────────────── */
function CTASection() {
  const ref = useScrollReveal()
  return (
    <section className="section cta-section" ref={ref}>
      <div className="shell cta-inner">
        <div className="cta-glow" aria-hidden="true" />
        <p className="eyebrow reveal">Ready?</p>
        <h2 className="cta-title reveal reveal-delay-1">
          Build your XI.<br />Chase the 7–0.
        </h2>
        <p className="cta-body reveal reveal-delay-2">
          Free to play. No credit card. Just football knowledge and a bit of luck.
        </p>
        <div className="cta-actions reveal reveal-delay-3">
          <Link to="/draft"    className="btn btn-primary btn-lg">Play Now — It's Free</Link>
          <Link to="/register" className="btn btn-outline  btn-lg">Create Account</Link>
        </div>
      </div>
    </section>
  )
}
