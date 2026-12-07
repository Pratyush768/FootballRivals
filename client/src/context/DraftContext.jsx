import { createContext, useContext, useEffect, useReducer } from 'react'
import { worldCups, squads, formations } from '../data/mockData'

const DraftContext = createContext(null)

const INITIAL = {
  rolledCupIds: [],
  rolledSquads: null,  // full squad objects when fetched from the server DB; null = use local fallback data
  hasPendingDraw: false,
  formation: '4-3-3',
  slots: {},       // slotId → player
  style: 'balanced',
}

const DRAFTABLE_CUPS = worldCups.filter(cup => (squads[cup.id]?.players.length ?? 0) >= 11)

function getInitialState() {
  try {
    const saved = JSON.parse(localStorage.getItem('dreamxi-draft'))
    if (saved && formations[saved.formation] && saved.slots && typeof saved.slots === 'object') {
      const { drawnForSlotId: oldDrawnForSlotId, ...savedState } = saved
      const rolledSquads = Array.isArray(saved.rolledSquads) ? saved.rolledSquads.slice(0, 1) : null
      const savedCupId = saved.rolledCupIds?.[0] || rolledSquads?.[0]?.id
      const savedPlayers = rolledSquads?.[0]?.players || squads[savedCupId]?.players
      const cupId = savedPlayers?.length >= 11 ? savedCupId : null
      const validSlotIds = new Set(formations[saved.formation].map(slot => slot.id))
      const slots = Object.fromEntries(Object.entries(saved.slots).filter(([slotId, player]) => {
        const slot = formations[saved.formation].find(item => item.id === slotId)
        return validSlotIds.has(slotId) && player?.id && player?.cupId && player.position === slot?.label
      }))
      return {
        ...INITIAL,
        ...savedState,
        rolledCupIds: cupId ? [cupId] : [],
        rolledSquads: cupId ? rolledSquads : null,
        hasPendingDraw: cupId ? (saved.hasPendingDraw ?? Boolean(oldDrawnForSlotId)) : false,
        slots,
      }
    }
  } catch { /* ignore invalid saved draft */ }
  return INITIAL
}

function reducer(state, action) {
  switch (action.type) {
    case 'ROLL': {
      const previousCupId = state.rolledCupIds[0]
      const nextPool = DRAFTABLE_CUPS.filter(cup => cup.id !== previousCupId)
      const pool = nextPool.length ? nextPool : DRAFTABLE_CUPS
      const cup = pool[Math.floor(Math.random() * pool.length)]
      return {
        ...state,
        rolledCupIds: cup ? [cup.id] : [],
        rolledSquads: null,
        hasPendingDraw: Boolean(cup),
      }
    }
    case 'ROLL_RESULT': {
      const squad = action.squads?.[0]
      const cupId = squad?.id || action.cupIds?.[0]
      if (!cupId || !squad?.players?.length || squad.players.length < 11 || cupId === state.rolledCupIds[0]) return state
      return {
        ...state,
        rolledCupIds: [cupId],
        rolledSquads: squad ? [squad] : null,
        hasPendingDraw: true,
      }
    }
    case 'CLEAR_TEAM': {
      return { ...state, rolledCupIds: [], rolledSquads: null, slots: {}, hasPendingDraw: false }
    }
    case 'ASSIGN': {
      const selectedCupId = state.rolledCupIds[0]
      const slot = formations[state.formation].find(item => item.id === action.slotId)
      const playerAlreadyPicked = Object.values(state.slots).some(player => player.id === action.player?.id)
      const selectedPlayers = state.rolledSquads?.[0]?.players || squads[selectedCupId]?.players || []
      const playerIsInSelectedSquad = selectedPlayers.some(player => player.id === action.player?.id)
      if (!selectedCupId || !state.hasPendingDraw || !slot || state.slots[action.slotId] || action.player?.cupId !== selectedCupId || action.player?.position !== slot.label || !playerIsInSelectedSquad || playerAlreadyPicked) return state
      return { ...state, slots: { ...state.slots, [action.slotId]: action.player }, hasPendingDraw: false }
    }
    case 'CLEAR_SLOT': {
      const next = { ...state.slots }
      delete next[action.slotId]
      return { ...state, slots: next }
    }
    case 'SET_FORMATION':
      return { ...state, formation: action.formation, slots: {}, hasPendingDraw: false }
    case 'SET_STYLE':
      return { ...state, style: action.style }
    case 'RESET':
      return INITIAL
    default:
      return state
  }
}

export function DraftProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState)

  useEffect(() => {
    try { localStorage.setItem('dreamxi-draft', JSON.stringify(state)) } catch { /* ignore storage errors */ }
  }, [state])

  const slotIds     = formations[state.formation].map(s => s.id)
  const filledCount = slotIds.filter(id => state.slots[id]).length
  const isComplete  = filledCount === slotIds.length
  const lineupPayload = {
    formation: state.formation,
    slots: slotIds.map(slotId => ({
      slotId,
      cupId: state.slots[slotId]?.cupId,
      playerId: state.slots[slotId]?.id,
    })),
  }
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
      isComplete, avgRating, chemistry, chemistryTier, lineupPayload,
    }}>
      {children}
    </DraftContext.Provider>
  )
}

export const useDraft = () => useContext(DraftContext)
