import request from 'supertest'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Room from '../src/models/Room.js'
import Team from '../src/models/Team.js'
import Match from '../src/models/Match.js'
import { connectTestDatabase, disconnectTestDatabase } from './helpers/testDatabase.js'

const users = [
  { username: 'room_host_test', email: 'room-host@dreamxi.test', password: 'TestPass123!' },
  { username: 'room_guest_test', email: 'room-guest@dreamxi.test', password: 'TestPass123!' },
  { username: 'room_other_test', email: 'room-other@dreamxi.test', password: 'TestPass123!' },
]
const userIds = []

beforeAll(async () => {
  await connectTestDatabase()
  const emails = users.map(user => user.email)
  const usernames = users.map(user => user.username)
  const previousUsers = await User.find({ $or: [{ email: { $in: emails } }, { username: { $in: usernames } }] })
  const previousIds = previousUsers.map(user => user._id)
  if (previousIds.length) {
    await Promise.all([
      Room.deleteMany({ $or: [{ host: { $in: previousIds } }, { guest: { $in: previousIds } }] }),
      Team.deleteMany({ userId: { $in: previousIds } }),
      Match.deleteMany({ userId: { $in: previousIds } }),
      User.deleteMany({ _id: { $in: previousIds } }),
    ])
  }
})

afterAll(async () => {
  if (userIds.length && User.db.readyState === 1) {
    await Promise.all([
      Room.deleteMany({ $or: [{ host: { $in: userIds } }, { guest: { $in: userIds } }] }),
      Team.deleteMany({ userId: { $in: userIds } }),
      Match.deleteMany({ userId: { $in: userIds } }),
      User.deleteMany({ _id: { $in: userIds } }),
    ])
  }
  await disconnectTestDatabase()
})

it('limits room access and joining to the assigned participants', async () => {
  const sessions = []
  for (const user of users) {
    const response = await request(app).post('/api/auth/register').send(user)
    expect(response.status).toBe(201)
    sessions.push({ token: response.body.accessToken, id: response.body.user.id })
    userIds.push(response.body.user.id)
  }

  const host = sessions[0]
  const guest = sessions[1]
  const other = sessions[2]
  const created = await request(app)
    .post('/api/pvp/room')
    .set('Authorization', `Bearer ${host.token}`)
  expect(created.status).toBe(201)
  const { code } = created.body.room

  const hiddenRoom = await request(app)
    .get(`/api/pvp/room/${code}`)
    .set('Authorization', `Bearer ${other.token}`)
  expect(hiddenRoom.status).toBe(404)

  const joined = await request(app)
    .post(`/api/pvp/room/${code}/join`)
    .set('Authorization', `Bearer ${guest.token}`)
  expect(joined.status).toBe(200)

  const visibleRoom = await request(app)
    .get(`/api/pvp/room/${code}`)
    .set('Authorization', `Bearer ${guest.token}`)
  expect(visibleRoom.status).toBe(200)

  const rejectedJoin = await request(app)
    .post(`/api/pvp/room/${code}/join`)
    .set('Authorization', `Bearer ${other.token}`)
  expect(rejectedJoin.status).toBe(409)
})
