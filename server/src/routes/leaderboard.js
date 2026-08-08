import { Router } from 'express'
import User  from '../models/User.js'
import Match from '../models/Match.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

// GET /api/leaderboard — top 50 by ELO
router.get('/', asyncHandler(async (req, res) => {
  const users = await User.find({ 'stats.gamesPlayed': { $gte: 1 } })
    .sort({ 'stats.elo': -1, 'stats.perfectRuns': -1 })
    .limit(50)
    .select('username handle stats.elo stats.wins stats.perfectRuns stats.gamesPlayed')

  res.json({ leaderboard: users })
}))

// GET /api/leaderboard/perfect — users with at least one perfect run
router.get('/perfect', asyncHandler(async (req, res) => {
  const users = await User.find({ 'stats.perfectRuns': { $gte: 1 } })
    .sort({ 'stats.perfectRuns': -1 })
    .limit(50)
    .select('username handle stats.perfectRuns stats.gamesPlayed')

  res.json({ leaderboard: users })
}))

export default router
