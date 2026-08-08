import Room from '../models/Room.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

// POST /api/pvp/room — host creates a room
export const createRoom = asyncHandler(async (req, res) => {
  let code, attempts = 0
  do {
    code = generateCode()
    attempts++
    if (attempts > 10) return res.status(500).json({ message: 'Could not generate unique room code.' })
  } while (await Room.exists({ code }))

  const room = await Room.create({ code, host: req.user.sub })
  res.status(201).json({ room: { id: room._id, code: room.code, status: room.status } })
})

// POST /api/pvp/room/:code/join — guest joins
export const joinRoom = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase(), status: 'waiting' })

  if (!room) return res.status(404).json({ message: 'Room not found or already started.' })
  if (room.host.toString() === req.user.sub) {
    return res.status(400).json({ message: "You can't join your own room." })
  }

  room.guest  = req.user.sub
  room.status = 'drafting'
  await room.save()

  res.json({ room: { id: room._id, code: room.code, status: room.status } })
})

// GET /api/pvp/room/:code — poll room state
export const getRoom = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() })
    .populate('host',  'username handle')
    .populate('guest', 'username handle')

  if (!room) return res.status(404).json({ message: 'Room not found.' })
  res.json({ room })
})
