import Room from '../models/Room.js'
import { verifyAccessToken } from '../utils/jwt.js'

export function registerSocketEvents(io) {

  // ── Auth middleware for every socket connection ──
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) {
      // Allow guest connections (limited events)
      socket.isGuest = true
      return next()
    }
    try {
      socket.user    = verifyAccessToken(token)
      socket.isGuest = false
      next()
    } catch {
      next(new Error('Socket auth failed'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`🔌  Socket connected: ${socket.id} (${socket.isGuest ? 'guest' : 'user ' + socket.user?.sub})`)

    // ── Create Room ──────────────────────────────────
    socket.on('room:create', async (cb) => {
      if (socket.isGuest) return cb({ error: 'Must be logged in to create a room.' })
      try {
        const room = await Room.findOne({ host: socket.user.sub, status: 'waiting' })
          .sort({ createdAt: -1 })
        if (!room) return cb({ error: 'Create a room via the API first (/api/pvp/room).' })

        socket.join(room.code)
        socket.roomCode = room.code
        cb({ code: room.code })
      } catch (err) {
        cb({ error: err.message })
      }
    })

    // ── Join Room ────────────────────────────────────
    socket.on('room:join', async ({ code }, cb) => {
      if (socket.isGuest) return cb({ error: 'Must be logged in to join a room.' })
      try {
        const room = await Room.findOne({ code: code?.toUpperCase() })
        if (!room) return cb({ error: 'Room not found.' })
        if (room.status === 'waiting' && String(room.host) !== socket.user.sub) {
          // Guest joins → update status
          room.guest  = socket.user.sub
          room.status = 'drafting'
          await room.save()
        }
        socket.join(room.code)
        socket.roomCode = room.code
        // Notify both users the room is ready
        io.to(room.code).emit('room:ready', {
          code:    room.code,
          hostId:  String(room.host),
          guestId: String(room.guest),
        })
        cb({ ok: true })
      } catch (err) {
        cb({ error: err.message })
      }
    })

    // ── Draft pick broadcast ─────────────────────────
    // When one player picks, broadcast to the OTHER player
    socket.on('draft:pick', ({ slotId, player }) => {
      if (!socket.roomCode) return
      socket.to(socket.roomCode).emit('draft:opponent_pick', { slotId, player })
    })

    // ── Draft complete ───────────────────────────────
    socket.on('draft:complete', async ({ teamId }) => {
      if (!socket.roomCode || socket.isGuest) return
      try {
        const room = await Room.findOne({ code: socket.roomCode })
        if (!room) return

        const isHost = String(room.host) === socket.user.sub
        if (isHost) room.hostTeam  = teamId
        else        room.guestTeam = teamId

        // When BOTH teams are saved → trigger simulation
        if (room.hostTeam && room.guestTeam) {
          room.status = 'simulating'
          await room.save()
          io.to(room.code).emit('draft:both_ready')
        } else {
          await room.save()
          // Tell the OTHER player their opponent is ready
          socket.to(room.code).emit('draft:opponent_ready')
        }
      } catch (err) {
        console.error('draft:complete error', err.message)
      }
    })

    // ── Chat message ─────────────────────────────────
    socket.on('chat:message', ({ text }) => {
      if (!socket.roomCode || !text?.trim()) return
      io.to(socket.roomCode).emit('chat:message', {
        from:      socket.user?.sub,
        fromGuest: socket.isGuest,
        text:      text.trim().slice(0, 200),
        at:        new Date().toISOString(),
      })
    })

    // ── Disconnect ───────────────────────────────────
    socket.on('disconnect', () => {
      if (socket.roomCode) {
        socket.to(socket.roomCode).emit('room:opponent_left')
      }
      console.log(`🔌  Socket disconnected: ${socket.id}`)
    })
  })
}
