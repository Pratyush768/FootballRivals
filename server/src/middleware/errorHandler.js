export function errorHandler(err, req, res, next) {
  const status  = err.statusCode || err.status || 500
  const message = err.message    || 'Internal server error'

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[${req.method}] ${req.path} →`, err.stack)
  }

  res.status(status).json({ success: false, message })
}
