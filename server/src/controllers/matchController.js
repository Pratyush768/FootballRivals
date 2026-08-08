import Team  from '../models/Team.js'
import Match from '../models/Match.js'
import User  from '../models/User.js'
import { simulateTournament, simulateAIMatch } from '../services/simulateService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// POST /api/match/simulate — run a full tournament
export const simulate = asyncHandler(async (req, res) => {
  const { teamId, tactic = 'balanced', sevenOMode = false } = req.body
  const userId = req.user?.sub    // may be null for guest

  let avgRating = 80
  let captainBonus = 0

  // If user is logged in and provided a teamId, load team from DB
  if (userId && teamId) {
    const team = await Team.findOne({ _id: teamId, userId })
    if (!team) return res.status(404).json({ message: 'Team not found.' })
    avgRating    = team.avgRating || 80
    captainBonus = team.captainId ? 3 : 0
  } else if (req.body.avgRating) {
    // Guest: client sends avgRating directly
    avgRating    = Math.max(60, Math.min(99, Number(req.body.avgRating)))
    captainBonus = req.body.captainBonus ? 3 : 0
  }

  let roundResults = simulateTournament(avgRating, tactic, captainBonus)

  // 7-0 mode: cut off after first non-7-0 result
  let eliminated = false
  if (sevenOMode) {
    const cutIdx = roundResults.findIndex(r => !(r.home === 7 && r.away === 0))
    if (cutIdx !== -1) {
      roundResults = roundResults.slice(0, cutIdx + 1)
      eliminated   = true
    }
  }

  const isPerfect  = roundResults.every(r => r.home >= 7 && r.away === 0)
  const isUnbeaten = !sevenOMode && roundResults.every(r => r.won !== false && r.away === 0)
  const totalGoals = roundResults.reduce((s, r) => s + r.home, 0)

  // Persist for logged-in users
  let match = null
  if (userId) {
    match = await Match.create({
      userId, teamId: teamId || null, mode: 'solo',
      tactic, sevenOMode, roundResults, isPerfect, isUnbeaten, totalGoals,
    })

    // Update user stats
    const isChamp = roundResults.length === 7 && roundResults[6].won
    await User.findByIdAndUpdate(userId, {
      $inc: {
        'stats.gamesPlayed': 1,
        'stats.wins':        isChamp ? 1 : 0,
        'stats.cleanSheets': isUnbeaten ? 1 : 0,
        'stats.perfectRuns': isPerfect  ? 1 : 0,
      },
    })
  }

  res.status(201).json({
    matchId: match?._id,
    roundResults,
    isPerfect,
    isUnbeaten,
    eliminated,
    totalGoals,
  })
})

// POST /api/match/ai — simulate vs a specific AI opponent
export const simulateVsAI = asyncHandler(async (req, res) => {
  const { avgRating = 80, aiRating = 82, tactic = 'balanced', captainBonus = 0 } = req.body
  const result = simulateAIMatch(
    Math.max(60, Math.min(99, Number(avgRating))),
    Math.max(60, Math.min(99, Number(aiRating))),
    tactic,
    captainBonus ? 3 : 0,
  )
  res.json({ result })
})

// GET /api/match/history — user's past matches
export const getHistory = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10

  const matches = await Match.find({ userId: req.user.sub })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .select('-roundResults.events')   // omit heavy event arrays from list view

  const total = await Match.countDocuments({ userId: req.user.sub })
  res.json({ matches, total, page, pages: Math.ceil(total / limit) })
})

// GET /api/match/:matchId — full match detail
export const getMatch = asyncHandler(async (req, res) => {
  const match = await Match.findOne({
    _id:    req.params.matchId,
    userId: req.user.sub,
  })
  if (!match) return res.status(404).json({ message: 'Match not found.' })
  res.json({ match })
})
