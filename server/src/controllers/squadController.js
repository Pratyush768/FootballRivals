import { getSquad, squads, worldCups } from '../data/squads.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// Squad and player records are bundled with the application; no database seed is needed.
export const roll = asyncHandler((req, res) => {
  const excludedCupId = typeof req.query.exclude === 'string' ? req.query.exclude : null
  const eligibleSquads = worldCups
    .map(cup => {
      const squad = getSquad(cup.id)
      return squad ? { id: cup.id, ...squad } : null
    })
    .filter(squad => squad?.players?.length >= 11 && squad.id !== excludedCupId)

  const selected = eligibleSquads[Math.floor(Math.random() * eligibleSquads.length)]
  if (!selected) return res.status(409).json({ message: 'No different complete squad is available for this draw.' })
  res.json({ squads: [selected], source: 'bundled' })
})

export const list = asyncHandler((req, res) => {
  res.json({ worldCups, source: 'bundled' })
})

export const getOne = asyncHandler((req, res) => {
  const squad = getSquad(req.params.cupId)
  if (!squad) return res.status(404).json({ message: 'Squad not found.' })
  res.json({ squad: { id: req.params.cupId, ...squad }, source: 'bundled' })
})
