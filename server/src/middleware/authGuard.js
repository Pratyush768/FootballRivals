import { verifyAccessToken } from '../utils/jwt.js'

export function authGuard(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token — please log in.' })
  }
  try {
    const token = header.split(' ')[1]
    req.user    = verifyAccessToken(token)   // { sub: userId }
    next()
  } catch {
    res.status(401).json({ message: 'Token invalid or expired.' })
  }
}

// Optional guard — attaches user if token present, never blocks
export function optionalAuth(req, res, next) {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    try {
      req.user = verifyAccessToken(header.split(' ')[1])
    } catch {}
  }
  next()
}
