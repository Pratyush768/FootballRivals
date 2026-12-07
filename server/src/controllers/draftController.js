import Team from '../models/Team.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { resolveLineup, TACTICS } from '../services/teamService.js'

// POST /api/draft — save a completed XI
export const saveTeam = asyncHandler(async (req, res) => {
  const { name, formation = '4-3-3', tactic = 'balanced', captainId } = req.body
  const lineup = await resolveLineup(req.body)
  if (!TACTICS.includes(tactic)) return res.status(400).json({ message: 'Choose a supported tactic.' })
  if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 40)) {
    return res.status(400).json({ message: 'Team name must contain 1 to 40 characters.' })
  }
  if (captainId && !lineup.players.some(player => player.playerId === captainId)) {
    return res.status(400).json({ message: 'Captain must be one of the selected players.' })
  }

  const team = await Team.create({
    userId:    req.user.sub,
    name:      name?.trim() || 'My Dream XI',
    formation,
    tactic,
    captainId: captainId || null,
    slots: lineup.slots,
    chemistry: lineup.chemistry,
  })

  res.status(201).json({ team })
})

// GET /api/draft/history — user's saved teams
export const getHistory = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10

  const teams = await Team.find({ userId: req.user.sub })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  const total = await Team.countDocuments({ userId: req.user.sub })

  res.json({ teams, total, page, pages: Math.ceil(total / limit) })
})

// GET /api/draft/:teamId — fetch one team
export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findOne({ _id: req.params.teamId, userId: req.user.sub })
  if (!team) return res.status(404).json({ message: 'Team not found.' })
  res.json({ team })
})

// DELETE /api/draft/:teamId
export const deleteTeam = asyncHandler(async (req, res) => {
  const team = await Team.findOneAndDelete({ _id: req.params.teamId, userId: req.user.sub })
  if (!team) return res.status(404).json({ message: 'Team not found.' })
  res.json({ message: 'Team deleted.' })
})
