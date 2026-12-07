import request from 'supertest'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Team from '../src/models/Team.js'
import Match from '../src/models/Match.js'
import { connectTestDatabase, disconnectTestDatabase } from './helpers/testDatabase.js'

const TEST_USER = {
  username: 'match_persistence_test',
  email: 'match-persistence-test@dreamxi.test',
  password: 'TestPass123!',
}
const slotIds = ['GK', 'LB', 'CB1', 'CB2', 'RB', 'CDM', 'CM1', 'CM2', 'LW', 'ST', 'RW']
const playerIds = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11']
let userId

beforeAll(async () => {
  await connectTestDatabase()
  const previousUser = await User.findOne({
    $or: [{ email: TEST_USER.email }, { username: TEST_USER.username }],
  })
  if (previousUser) {
    await Promise.all([
      Match.deleteMany({ userId: previousUser._id }),
      Team.deleteMany({ userId: previousUser._id }),
      User.deleteOne({ _id: previousUser._id }),
    ])
  }
})

afterAll(async () => {
  if (userId && User.db.readyState === 1) {
    await Promise.all([
      Match.deleteMany({ userId }),
      Team.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ])
  }
  await disconnectTestDatabase()
})

it('persists a server-rated team, match result, and user progress', async () => {
  const registration = await request(app).post('/api/auth/register').send(TEST_USER)
  expect(registration.status).toBe(201)
  userId = registration.body.user.id
  const token = registration.body.accessToken
  const slots = slotIds.map((slotId, index) => ({
    slotId,
    cupId: 'br1970',
    playerId: playerIds[index],
    rating: 1,
    name: 'Forged player name',
  }))

  const simulation = await request(app)
    .post('/api/match/simulate')
    .set('Authorization', `Bearer ${token}`)
    .send({ formation: '4-3-3', slots, tactic: 'balanced' })

  expect(simulation.status).toBe(201)
  expect(simulation.body.roundResults).toHaveLength(7)

  const team = await Team.findOne({ userId }).lean()
  expect(team.avgRating).toBe(86)
  expect(team.slots[0]).toMatchObject({ playerId: 'p1', rating: 78, name: 'Félix' })

  const match = await Match.findById(simulation.body.matchId).lean()
  expect(match).not.toBeNull()
  expect(match.teamId.toString()).toBe(team._id.toString())

  const user = await User.findById(userId).lean()
  expect(user.stats.gamesPlayed).toBe(1)
  expect(user.achievements.some(achievement => achievement.id === 'first-xi')).toBe(true)

  const history = await request(app)
    .get('/api/match/history?limit=5')
    .set('Authorization', `Bearer ${token}`)
  expect(history.status).toBe(200)
  expect(history.body.matches).toHaveLength(1)
  expect(history.body.matches[0]._id).toBe(simulation.body.matchId)

  await Team.updateOne(
    { _id: team._id },
    { $set: { avgRating: 99, 'slots.0.rating': 99 } },
  )
  const savedTeamSimulation = await request(app)
    .post('/api/match/simulate')
    .set('Authorization', `Bearer ${token}`)
    .send({ teamId: team._id, tactic: 'balanced' })

  expect(savedTeamSimulation.status).toBe(201)
  const canonicalTeam = await Team.findById(team._id).lean()
  expect(canonicalTeam.avgRating).toBe(86)
  expect(canonicalTeam.slots[0].rating).toBe(78)
})
