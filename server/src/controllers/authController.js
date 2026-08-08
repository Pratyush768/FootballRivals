import User from '../models/User.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const COOKIE_OPTS = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge:   7 * 24 * 60 * 60 * 1000,   // 7 days
}

// ── REGISTER ──────────────────────────────────────
export const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body

  const exists = await User.findOne({ $or: [{ email }, { username }] })
  if (exists) {
    return res.status(409).json({
      message: exists.email === email
        ? 'Email is already registered.'
        : 'Username is already taken.',
    })
  }

  const user = await User.create({ username, email, passwordHash: password })

  const accessToken  = signAccessToken(user._id)
  const refreshToken = signRefreshToken(user._id)

  res.cookie('refreshToken', refreshToken, COOKIE_OPTS)
  res.status(201).json({
    accessToken,
    user: publicUser(user),
  })
})

// ── LOGIN ─────────────────────────────────────────
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  const accessToken  = signAccessToken(user._id)
  const refreshToken = signRefreshToken(user._id)

  res.cookie('refreshToken', refreshToken, COOKIE_OPTS)
  res.json({ accessToken, user: publicUser(user) })
})

// ── REFRESH ───────────────────────────────────────
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken
  if (!token) return res.status(401).json({ message: 'No refresh token.' })

  try {
    const payload     = verifyRefreshToken(token)
    const user        = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ message: 'User not found.' })

    const accessToken = signAccessToken(user._id)
    res.json({ accessToken, user: publicUser(user) })
  } catch {
    res.status(401).json({ message: 'Refresh token invalid or expired.' })
  }
})

// ── LOGOUT ────────────────────────────────────────
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken', { ...COOKIE_OPTS, maxAge: 0 })
  res.json({ message: 'Logged out.' })
})

// ── ME ────────────────────────────────────────────
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub)
  if (!user) return res.status(404).json({ message: 'User not found.' })
  res.json({ user: publicUser(user) })
})

// ── Helper ────────────────────────────────────────
function publicUser(user) {
  return {
    id:       user._id,
    username: user.username,
    email:    user.email,
    handle:   user.handle,
    stats:    user.stats,
    achievements: user.achievements,
  }
}
