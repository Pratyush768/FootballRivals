import { simulateTournament, simulateAIMatch, simulateKnockout } from '../services/simulateService.js'
import { resolveLineup, TACTICS } from '../services/teamService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function badRequest(message) {
  const error = new Error(message)
  error.statusCode = 400
  return error
}

export const simulate = asyncHandler(async (req, res) => {
  const { tactic = 'balanced', sevenOMode = false } = req.body
  if (!TACTICS.includes(tactic)) throw badRequest('Choose a supported tactic.')
  if (typeof sevenOMode !== 'boolean') throw badRequest('sevenOMode must be true or false.')

  const lineup = await resolveLineup(req.body)
  let roundResults = simulateTournament(lineup.avgRating, tactic, 0, lineup.chemistry)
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

  res.status(201).json({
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
  if (!TACTICS.includes(tactic)) throw badRequest('Choose a supported tactic.')

  const lineup = await resolveLineup(req.body)
  const tournament = simulateKnockout(lineup.avgRating, tactic, lineup.chemistry)
  const { rounds, wonTournament } = tournament
  const isPerfect = rounds.length === 5 && rounds.every(round => round.home === 7 && round.away === 0)
  const isUnbeaten = wonTournament && rounds.every(round => round.away === 0)

  res.status(201).json({ ...tournament, isPerfect, isUnbeaten })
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
