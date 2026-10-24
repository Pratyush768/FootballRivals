// Lightweight local achievement tracker. Swap for a real API call once the
// backend is wired up — the shape (id, title, icon, earned) stays the same.

const KEY = 'dreamxi-achievements'
const STATS_KEY = 'dreamxi-stats'

export const ACHIEVEMENT_DEFS = [
  { id: 'first-xi',      title: 'First XI',        icon: '📋', desc: 'Build your first complete squad.' },
  { id: 'first-win',     title: 'First Blood',      icon: '⚽', desc: 'Win a knockout tie against the AI.' },
  { id: 'perfect-run',   title: 'Perfect Run',      icon: '🏆', desc: 'Win every tournament round 7–0 without conceding.' },
  { id: 'champion',      title: 'World Champion',   icon: '👑', desc: 'Win the Final of a Play vs AI tournament.' },
  { id: 'high-chem',     title: 'Telepathic XI',    icon: '🔗', desc: 'Reach 80+ chemistry on a squad.' },
  { id: 'legend-stack',  title: 'Legend Stack',     icon: '⭐', desc: 'Field 4 or more Legend-rated players.' },
  { id: 'penalty-hero',  title: 'Penalty Hero',     icon: '🥅', desc: 'Win a tie on penalties.' },
  { id: 'pvp-win',       title: 'Rival Slayer',     icon: '🤝', desc: 'Beat a friend in PvP draft.' },
]

export function getUnlocked() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

export function unlock(id) {
  const unlocked = new Set(getUnlocked())
  if (unlocked.has(id)) return false
  unlocked.add(id)
  localStorage.setItem(KEY, JSON.stringify([...unlocked]))
  return true
}

export function getStats() {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY)) || {
      gamesPlayed: 0, wins: 0, cleanSheets: 0, perfectRuns: 0, tournamentsWon: 0,
    }
  } catch {
    return { gamesPlayed: 0, wins: 0, cleanSheets: 0, perfectRuns: 0, tournamentsWon: 0 }
  }
}

export function bumpStats(patch) {
  const current = getStats()
  const next = { ...current }
  Object.entries(patch).forEach(([k, v]) => { next[k] = (current[k] || 0) + v })
  localStorage.setItem(STATS_KEY, JSON.stringify(next))
  return next
}
