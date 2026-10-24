import { customAlphabet } from 'nanoid'
import Room from '../models/Room.js'
import { isRoomParticipant } from '../services/roomAccess.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const createRoomCode = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', 6)

function badRequest(message) {
  const error = new Error(message)
  error.statusCode = 400
  return error
}

export const createRoom = asyncHandler(async (req, res) => {
  let room
  for (let attempt = 0; attempt < 5 && !room; attempt += 1) {
    try {
      room = await Room.create({ code: createRoomCode(), host: req.user.sub })
    } catch (error) {
      if (error.code !== 11000) throw error
    }
  }
  if (!room) return res.status(503).json({ message: 'Could not create a room. Please try again.' })
  res.status(201).json({ room: { id: room._id, code: room.code, status: room.status } })
})

export const joinRoom = asyncHandler(async (req, res) => {
  const code = String(req.params.code || '').toUpperCase()
  if (!/^[A-Z0-9]{6}$/.test(code)) throw badRequest('Room code must be 6 letters or numbers.')

  const current = await Room.findOne({ code })
  if (!current) return res.status(404).json({ message: 'Room not found or already started.' })
  if (String(current.host) === req.user.sub) throw badRequest("You can't join your own room.")
  if (String(current.guest) === req.user.sub && current.status === 'drafting') {
    return res.json({ room: { id: current._id, code: current.code, status: current.status } })
  }

  const room = await Room.findOneAndUpdate(
    { code, status: 'waiting', host: { $ne: req.user.sub }, guest: null },
    { $set: { guest: req.user.sub, status: 'drafting' } },
    { new: true },
  )
  if (!room) return res.status(409).json({ message: 'Room is no longer available.' })
  res.json({ room: { id: room._id, code: room.code, status: room.status } })
})

export const getRoom = asyncHandler(async (req, res) => {
  const code = String(req.params.code || '').toUpperCase()
  const room = await Room.findOne({ code })
    .populate('host', 'username handle')
    .populate('guest', 'username handle')

  if (!room || !isRoomParticipant(room, req.user.sub)) {
    return res.status(404).json({ message: 'Room not found.' })
  }
  res.json({ room })
})
