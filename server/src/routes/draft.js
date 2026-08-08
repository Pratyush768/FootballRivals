import { Router } from 'express'
import { body } from 'express-validator'
import { saveTeam, getHistory, getTeam, deleteTeam } from '../controllers/draftController.js'
import { authGuard } from '../middleware/authGuard.js'
import { validate }  from '../middleware/validate.js'

const router = Router()

// All draft routes require auth
router.use(authGuard)

router.post('/',
  [
    body('slots').isArray({ min: 11, max: 11 }).withMessage('Exactly 11 players required.'),
    body('slots.*.playerId').notEmpty().withMessage('Each slot needs a playerId.'),
  ],
  validate,
  saveTeam,
)

router.get('/history',    getHistory)
router.get('/:teamId',    getTeam)
router.delete('/:teamId', deleteTeam)

export default router
