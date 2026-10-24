function idOf(value) {
  return String(value?._id ?? value ?? '')
}

export function isRoomParticipant(room, userId) {
  if (!room || !userId) return false
  return idOf(room.host) === String(userId) || idOf(room.guest) === String(userId)
}

export function getRoomRole(room, userId) {
  if (!room || !userId) return null
  if (idOf(room.host) === String(userId)) return 'host'
  if (idOf(room.guest) === String(userId)) return 'guest'
  return null
}
