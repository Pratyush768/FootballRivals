import mongoose from 'mongoose'
import Team from '../models/Team.js'
import Match from '../models/Match.js'
import { simulateTournament, simulateAIMatch, simulateKnockout } from '../services/simulateService.js'
import { resolveLineup, TACTICS } from '../services/teamService.js'
import { recordMatchProgress } from '../services/progressService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function badRequest(message) {
  const error = new Error(message)
  error.statusCode = 400
  return error
}

async function getLineup(req) {
  const { teamId, tactic = 'balanced' } = req.body
  const userId = req.user?.sub
  if (!TACTICS.includes(tactic)) throw badRequest('Choose a supported tactic.')

  if (teamId) {
    if (!userId) throw badRequest('Sign in to simulate a saved team.')
    if (!mongoose.isValidObjectId(teamId)) throw badRequest('Team ID is invalid.')
    const team = await Team.findOne({ _id: teamId, userId })
    if (!team) {
      const error = new Error('Team not found.')
      error.statusCode = 404
      throw error
    }
    const lineup = await resolveLineup({ formation: team.formation, slots: team.slots })
    team.slots = lineup.slots
    team.avgRating = lineup.avgRating
    team.chemistry = lineup.chemistry
    await team.save()
    return {
      team,
      lineup,
    }
  }

  const lineup = await resolveLineup(req.body)
  const team = userId
    ? await Team.create({
        userId,
        formation: lineup.formation,
        tactic,
        slots: lineup.slots,
        chemistry: lineup.chemistry,
      })
    : null

  return { team, lineup }
}

async function persistMatch({ req, team, lineup, mode, tactic, roundResults, isPerfect, isUnbeaten, wonTournament }) {
  const userId = req.user?.sub
  if (!userId) return null

  const match = await Match.create({
    userId,
    teamId: team?._id || null,
    mode,
    tactic,
    roundResults,
    isPerfect,
    isUnbeaten,
    wonTournament,
    totalGoals: roundResults.reduce((sum, round) => sum + round.home, 0),
    totalConceded: roundResults.reduce((sum, round) => sum + round.away, 0),
  })
  await recordMatchProgress(userId, { lineup, roundResults, wonTournament, isPerfect, isUnbeaten })
  return match
}

export const simulate = asyncHandler(async (req, res) => {
  const { tactic = 'balanced', sevenOMode = false } = req.body
  if (typeof sevenOMode !== 'boolean') throw badRequest('sevenOMode must be true or false.')

  const { team, lineup } = await getLineup(req)
  let roundResults = simulateTournament(lineup.avgRating, tactic, team?.captainId ? 3 : 0, lineup.chemistry)
  let eliminated = false

  if (sevenOMode) {
    const cutIndex = roundResults.findIndex(round => !(round.home === 7 && round.away === 0))
    if (cutIndex !== -1) {
      roundResults = roundResults.slice(0, cutIndex + 1)
      eliminated = true
    }
  }

  const isPerfect = roundResults.length === 7 && roundResults.every(round => round.home === 7 && round.away === 0)
  const isUnbeaten = roundResults.every(round => round.result !== 'loss' && round.away === 0)
  const wonTournament = roundResults.length === 7 && roundResults.slice(3).every(round => round.won)
  const match = await persistMatch({
    req, team, lineup, mode: 'solo', tactic, roundResults, isPerfect, isUnbeaten, wonTournament,
  })

  res.status(201).json({
    matchId: match?._id,
    teamId: team?._id,
    roundResults,
    isPerfect,
    isUnbeaten,
    wonTournament,
    eliminated,
    totalGoals: roundResults.reduce((sum, round) => sum + round.home, 0),
  })
})

export const simulateKnockoutTournament = asyncHandler(async (req, res) => {
  const { tactic = 'balanced' } = req.body
  const { team, lineup } = await getLineup(req)
  const tournament = simulateKnockout(lineup.avgRating, tactic, lineup.chemistry)
  const { rounds, wonTournament } = tournament
  const isPerfect = rounds.length === 5 && rounds.every(round => round.home === 7 && round.away === 0)
  const isUnbeaten = wonTournament && rounds.every(round => round.away === 0)
  const match = await persistMatch({
    req,
    team,
    lineup,
    mode: 'ai',
    tactic,
    roundResults: rounds,
    isPerfect,
    isUnbeaten,
    wonTournament,
  })

  res.status(201).json({
    matchId: match?._id,
    teamId: team?._id,
    ...tournament,
    isPerfect,
    isUnbeaten,
  })
})

export const simulateVsAI = asyncHandler(async (req, res) => {
  const { tactic = 'balanced', aiRating = 82 } = req.body
  if (!TACTICS.includes(tactic)) throw badRequest('Choose a supported tactic.')
  if (!Number.isInteger(aiRating) || aiRating < 40 || aiRating > 99) {
    throw badRequest('aiRating must be an integer from 40 to 99.')
  }

  const lineup = await resolveLineup(req.body)
  const result = simulateAIMatch(lineup.avgRating, aiRating, tactic)
  res.json({ result })
})

export const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10))
  const matches = await Match.find({ userId: req.user.sub })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .select('-roundResults.events')
  const total = await Match.countDocuments({ userId: req.user.sub })

  res.json({ matches, total, page, pages: Math.ceil(total / limit) })
})

export const getMatch = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.matchId)) {
    return res.status(404).json({ message: 'Match not found.' })
  }
  const match = await Match.findOne({ _id: req.params.matchId, userId: req.user.sub })
  if (!match) return res.status(404).json({ message: 'Match not found.' })
  res.json({ match })
})
