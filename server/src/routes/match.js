import { Router } from 'express'
import { simulate, simulateKnockoutTournament, simulateVsAI, getHistory, getMatch } from '../controllers/matchController.js'
import { authGuard, optionalAuth } from '../middleware/authGuard.js'

const router = Router()

// Simulate works for guests too (optionalAuth attaches user if token present)
router.post('/simulate',  optionalAuth, simulate)
router.post('/knockout',  optionalAuth, simulateKnockoutTournament)
router.post('/ai',        optionalAuth, simulateVsAI)

// History requires auth
router.get('/history',    authGuard, getHistory)
router.get('/:matchId',   authGuard, getMatch)

export default router
