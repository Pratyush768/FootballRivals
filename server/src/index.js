import 'dotenv/config'
import http    from 'http'
import { Server } from 'socket.io'
import app     from './app.js'
import { connectDB }           from './config/db.js'
import { registerSocketEvents } from './socket/roomEvents.js'
import { corsOptions }          from './config/corsOptions.js'

const PORT   = process.env.PORT || 5000
const server = http.createServer(app)

// ── Socket.io ─────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin:      corsOptions.origin,
    credentials: true,
    methods:     ['GET', 'POST'],
  },
})

registerSocketEvents(io)

// ── Start ──────────────────────────────────────────
// Listen before connecting to MongoDB so a slow database cannot keep the
// HTTP server, including /health and fallback routes, offline.
server.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`)
  console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`)
})

connectDB().catch((err) => {
  console.error(`Database initialization failed: ${err.message}`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌  Port ${PORT} is already in use.\n`)
    console.error(`   Something else is already listening on this port. Either:`)
    console.error(`   1. Find and stop it —`)
    console.error(`        Windows:      netstat -ano | findstr :${PORT}   then   taskkill /PID <pid> /F`)
    console.error(`        macOS/Linux:  lsof -i :${PORT}                  then   kill -9 <pid>`)
    console.error(`   2. Or use a different port — set PORT=4000 in server/.env`)
    console.error(`      (and update VITE_API_URL in client/.env to match)\n`)
    process.exit(1)
  }
  throw err
})
