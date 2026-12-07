import { getRoomRole, isRoomParticipant } from '../src/services/roomAccess.js'

describe('room participant checks', () => {
  const room = { host: 'host-user', guest: 'guest-user' }

  it('recognizes only the host and assigned guest', () => {
    expect(isRoomParticipant(room, 'host-user')).toBe(true)
    expect(isRoomParticipant(room, 'guest-user')).toBe(true)
    expect(isRoomParticipant(room, 'other-user')).toBe(false)
    expect(isRoomParticipant(room, null)).toBe(false)
  })

  it('returns a role only for an assigned participant', () => {
    expect(getRoomRole(room, 'host-user')).toBe('host')
    expect(getRoomRole(room, 'guest-user')).toBe('guest')
    expect(getRoomRole(room, 'other-user')).toBeNull()
  })

  it('handles populated user documents', () => {
    const populatedRoom = { host: { _id: 'host-user' }, guest: { _id: 'guest-user' } }
    expect(isRoomParticipant(populatedRoom, 'guest-user')).toBe(true)
    expect(getRoomRole(populatedRoom, 'host-user')).toBe('host')
  })
})
