import { Router } from 'express'
import { simulate, simulateKnockoutTournament, simulateVsAI } from '../controllers/matchController.js'

const router = Router()

router.post('/simulate', simulate)
router.post('/knockout', simulateKnockoutTournament)
router.post('/ai', simulateVsAI)

export default router
