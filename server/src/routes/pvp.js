import { Router } from 'express'
import { createRoom, joinRoom, getRoom } from '../controllers/pvpController.js'
import { authGuard } from '../middleware/authGuard.js'

const router = Router()

router.post('/room',            authGuard, createRoom)
router.post('/room/:code/join', authGuard, joinRoom)
router.get('/room/:code',       authGuard, getRoom)

export default router
