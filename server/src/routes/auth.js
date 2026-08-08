import { Router } from 'express'
import { body } from 'express-validator'
import { register, login, refresh, logout, me } from '../controllers/authController.js'
import { validate }   from '../middleware/validate.js'
import { authGuard }  from '../middleware/authGuard.js'
import { authLimiter } from '../middleware/rateLimiter.js'

const router = Router()

// POST /api/auth/register
router.post('/register',
  authLimiter,
  [
    body('username').trim().isLength({ min: 3, max: 24 }).withMessage('Username 3–24 chars.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').isLength({ min: 8 }).withMessage('Password min 8 chars.'),
  ],
  validate,
  register,
)

// POST /api/auth/login
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').notEmpty().withMessage('Password required.'),
  ],
  validate,
  login,
)

// POST /api/auth/refresh
router.post('/refresh', refresh)

// POST /api/auth/logout
router.post('/logout', logout)

// GET /api/auth/me — get logged-in user's profile
router.get('/me', authGuard, me)

export default router
