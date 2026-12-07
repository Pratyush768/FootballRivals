import Room from '../models/Room.js'
import Team from '../models/Team.js'
import { verifyAccessToken } from '../utils/jwt.js'
import { FORMATION_SLOTS, resolvePlayer } from '../services/teamService.js'
import { getRoomRole, isRoomParticipant } from '../services/roomAccess.js'

const ALLOWED_SLOT_IDS = new Set(Object.values(FORMATION_SLOTS).flat())

function reply(callback, payload) {
  if (typeof callback === 'function') callback(payload)
}

function roomError(message) {
  return { error: message }
}

export function registerSocketEvents(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) {
      socket.isGuest = true
      return next()
    }
    try {
      socket.user = verifyAccessToken(token)
      socket.isGuest = false
      next()
    } catch {
      next(new Error('Socket auth failed'))
    }
  })

  io.on('connection', socket => {
    socket.on('room:create', async callback => {
      if (socket.isGuest) return reply(callback, roomError('Sign in to create a room.'))
      try {
        const room = await Room.findOne({
          host: socket.user.sub,
          status: { $in: ['waiting', 'drafting'] },
        }).sort({ createdAt: -1 })
        if (!room) return reply(callback, roomError('Create a room through the room API first.'))
        socket.join(room.code)
        socket.roomCode = room.code
        socket.roomRole = 'host'
        if (room.status === 'drafting' && room.guest) {
          io.to(room.code).emit('room:ready', {
            code: room.code,
            hostId: String(room.host),
            guestId: String(room.guest),
          })
        }
        reply(callback, { code: room.code })
      } catch (error) {
        reply(callback, roomError(error.message))
      }
    })

    socket.on('room:join', async ({ code } = {}, callback) => {
      if (socket.isGuest) return reply(callback, roomError('Sign in to join a room.'))
      const normalizedCode = String(code || '').toUpperCase()
      if (!/^[A-Z0-9]{6}$/.test(normalizedCode)) {
        return reply(callback, roomError('Room code must be 6 letters or numbers.'))
      }

      try {
        let room = await Room.findOne({ code: normalizedCode })
        if (!room) return reply(callback, roomError('Room not found.'))

        if (room.status === 'waiting' && String(room.host) !== socket.user.sub && !room.guest) {
          room = await Room.findOneAndUpdate(
            { _id: room._id, status: 'waiting', guest: null },
            { $set: { guest: socket.user.sub, status: 'drafting' } },
            { new: true },
          )
        }

        const role = getRoomRole(room, socket.user.sub)
        if (!room || !role || !['waiting', 'drafting'].includes(room.status)) {
          return reply(callback, roomError('You are not a participant in an active room.'))
        }

        socket.join(room.code)
        socket.roomCode = room.code
        socket.roomRole = role
        if (room.status === 'drafting' && room.guest) {
          io.to(room.code).emit('room:ready', {
            code: room.code,
            hostId: String(room.host),
            guestId: String(room.guest),
          })
        }
        reply(callback, { ok: true, code: room.code, role })
      } catch (error) {
        reply(callback, roomError(error.message))
      }
    })

    socket.on('draft:pick', async ({ slotId, cupId, playerId } = {}, callback) => {
      if (socket.isGuest || !socket.roomCode || !socket.roomRole) {
        return reply(callback, roomError('Join an active room before picking.'))
      }
      if (!ALLOWED_SLOT_IDS.has(slotId)) return reply(callback, roomError('Invalid formation slot.'))

      try {
        const room = await Room.findOne({ code: socket.roomCode, status: 'drafting' })
        if (!room || !isRoomParticipant(room, socket.user.sub)) {
          return reply(callback, roomError('You are not a participant in an active room.'))
        }
        const role = getRoomRole(room, socket.user.sub)
        const picksKey = role === 'host' ? 'hostPicks' : 'guestPicks'
        const picks = room[picksKey]
        if (picks.some(pick => pick.slotId === slotId)) {
          return reply(callback, roomError('That slot has already been filled.'))
        }
        if (picks.some(pick => pick.cupId === cupId && pick.playerId === playerId)) {
          return reply(callback, roomError('That player has already been selected.'))
        }

        const player = await resolvePlayer(cupId, playerId)
        const updatedRoom = await Room.findOneAndUpdate(
          {
            _id: room._id,
            status: 'drafting',
            [`${picksKey}.slotId`]: { $ne: slotId },
            [picksKey]: { $not: { $elemMatch: { cupId: player.cupId, playerId: player.playerId } } },
            [`${picksKey}.10`]: { $exists: false },
          },
          { $push: { [picksKey]: { slotId, cupId: player.cupId, playerId: player.playerId } } },
          { new: true },
        )
        if (!updatedRoom) return reply(callback, roomError('That pick is no longer available.'))
        socket.to(room.code).emit('draft:opponent_pick', { slotId, player })
        reply(callback, { ok: true, player })
      } catch (error) {
        reply(callback, roomError(error.message))
      }
    })

    socket.on('draft:complete', async ({ teamId } = {}, callback) => {
      if (socket.isGuest || !socket.roomCode || !socket.roomRole) {
        return reply(callback, roomError('Join an active room before completing a draft.'))
      }

      try {
        const room = await Room.findOne({ code: socket.roomCode, status: 'drafting' })
        if (!room || !isRoomParticipant(room, socket.user.sub)) {
          return reply(callback, roomError('You are not a participant in an active room.'))
        }

        const role = getRoomRole(room, socket.user.sub)
        const picksKey = role === 'host' ? 'hostPicks' : 'guestPicks'
        const team = await Team.findOne({ _id: teamId, userId: socket.user.sub })
        if (!team || room[picksKey].length !== 11) {
          return reply(callback, roomError('Save a team matching your 11 room picks first.'))
        }
        const roomPlayers = new Set(room[picksKey].map(pick => `${pick.slotId}:${pick.cupId}:${pick.playerId}`))
        const teamPlayers = new Set(team.slots.map(slot => `${slot.slotId}:${slot.cupId}:${slot.playerId}`))
        if (roomPlayers.size !== 11 || teamPlayers.size !== 11 ||
            [...roomPlayers].some(playerKey => !teamPlayers.has(playerKey))) {
          return reply(callback, roomError('Saved team does not match your room picks.'))
        }

        if (role === 'host') room.hostTeam = team._id
        else room.guestTeam = team._id

        if (room.hostTeam && room.guestTeam) {
          room.status = 'simulating'
          await room.save()
          io.to(room.code).emit('draft:both_ready')
        } else {
          await room.save()
          socket.to(room.code).emit('draft:opponent_ready')
        }
        reply(callback, { ok: true })
      } catch (error) {
        reply(callback, roomError(error.message))
      }
    })

    socket.on('chat:message', ({ text } = {}, callback) => {
      if (!socket.roomCode || !socket.roomRole) {
        return reply(callback, roomError('Join an active room before chatting.'))
      }
      if (typeof text !== 'string' || !text.trim()) {
        return reply(callback, roomError('Message cannot be empty.'))
      }
      const message = {
        from: socket.user?.sub,
        text: text.trim().slice(0, 200),
        at: new Date().toISOString(),
      }
      io.to(socket.roomCode).emit('chat:message', message)
      reply(callback, { ok: true })
    })

    socket.on('disconnect', () => {
      if (socket.roomCode && socket.roomRole) socket.to(socket.roomCode).emit('room:opponent_left')
    })
  })
}
