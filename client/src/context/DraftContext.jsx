import { createContext, useContext, useReducer } from 'react'
import { worldCups, formations } from '../data/mockData'

const DraftContext = createContext(null)

const INITIAL = {
  rolledCupIds: [],
  rolledSquads: null,  // full squad objects when fetched from the server DB; null = use local fallback data
  formation: '4-3-3',
  slots: {},       // slotId → player
  style: 'balanced',
}

function reducer(state, action) {
  switch (action.type) {
    case 'ROLL': {
      const shuffled = [...worldCups].sort(() => Math.random() - 0.5)
      // NOTE: previously this also did `slots: {}`, which wiped every player
      // you'd already picked any time you rolled again. Players you've
      // already locked in stay locked in — rolling only refreshes which
      // squads are available for the shirts you haven't filled yet.
      return { ...state, rolledCupIds: shuffled.slice(0, 3).map(c => c.id), rolledSquads: null }
    }
    case 'ROLL_RESULT': {
      // Same as ROLL, but used when squads come from the server (real
      // player database) instead of the local fallback data.
      return { ...state, rolledCupIds: action.cupIds, rolledSquads: action.squads }
    }
    case 'CLEAR_TEAM': {
      return { ...state, slots: {} }
    }
    case 'ASSIGN': {
      // Position lock: a player can only fill a shirt matching their exact
      // position (e.g. an ST can only go in an ST slot). This is a
      // defense-in-depth check — the picker UI already only lists eligible
      // players — so a mismatched assignment is silently ignored rather
      // than allowed through.
      const slotDef = formations[state.formation]?.find(s => s.id === action.slotId)
      if (slotDef && action.player?.position !== slotDef.label) {
        return state
      }
      return { ...state, slots: { ...state.slots, [action.slotId]: action.player } }
    }
    case 'CLEAR_SLOT': {
      const next = { ...state.slots }
      delete next[action.slotId]
      return { ...state, slots: next }
    }
    case 'SET_FORMATION':
      return { ...state, formation: action.formation, slots: {} }
    case 'SET_STYLE':
      return { ...state, style: action.style }
    case 'RESET':
      return INITIAL
    default:
      return state
  }
}

export function DraftProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL)

  const slotIds     = formations[state.formation].map(s => s.id)
  const filledCount = slotIds.filter(id => state.slots[id]).length
  const isComplete  = filledCount === slotIds.length
  const avgRating   = isComplete
    ? Math.round(Object.values(state.slots).reduce((s, p) => s + p.rating, 0) / slotIds.length)
    : null

  // ── Chemistry Engine (unique feature) ─────────────────────────────
  // Players who played together in the same squad build "links". Legends
  // add an extra spark. More links = higher chemistry = a small but real
  // boost to match strength when simulating.
  const players = Object.values(state.slots)
  const chemistry = (() => {
    if (players.length < 2) return 0
    const teamCounts = {}
    let legendCount = 0
    players.forEach(p => {
      const key = `${p.team}-${p.cupYear ?? p.year ?? ''}`
      teamCounts[key] = (teamCounts[key] || 0) + 1
      if (p.legend) legendCount += 1
    })
    // Every pair of teammates from the same squad = 1 link
    let links = 0
    Object.values(teamCounts).forEach(n => { links += (n * (n - 1)) / 2 })
    const maxLinks = (players.length * (players.length - 1)) / 2 || 1
    const linkScore = Math.round((links / maxLinks) * 70)
    const legendScore = Math.min(30, legendCount * 6)
    return Math.min(100, linkScore + legendScore)
  })()

  const chemistryTier =
    chemistry >= 80 ? 'Telepathic' :
    chemistry >= 55 ? 'Strong'     :
    chemistry >= 30 ? 'Building'   : 'Strangers'

  return (
    <DraftContext.Provider value={{
      state, dispatch, slotIds, filledCount, totalSlots: slotIds.length,
      isComplete, avgRating, chemistry, chemistryTier,
    }}>
      {children}
    </DraftContext.Provider>
  )
}

export const useDraft = () => useContext(DraftContext)
