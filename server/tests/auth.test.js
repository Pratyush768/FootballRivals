import request  from 'supertest'
import app      from '../src/app.js'
import User from '../src/models/User.js'
import { connectTestDatabase, disconnectTestDatabase } from './helpers/testDatabase.js'

const TEST_USER = {
  username: 'testmanager',
  email:    'test@dreamxi.com',
  password: 'TestPass123!',
}

beforeAll(async () => {
  await connectTestDatabase()
  await User.deleteMany({
    $or: [
      { email: { $in: [TEST_USER.email, 'other@test.com'] } },
      { username: { $in: [TEST_USER.username, 'other'] } },
    ],
  })
})

afterAll(async () => {
  if (User.db.readyState === 1) {
    await User.deleteMany({
      $or: [
        { email: { $in: [TEST_USER.email, 'other@test.com'] } },
        { username: { $in: [TEST_USER.username, 'other'] } },
      ],
    })
  }
  await disconnectTestDatabase()
})

describe('POST /api/auth/register', () => {
  it('creates a user and returns an access token', async () => {
    const res = await request(app).post('/api/auth/register').send(TEST_USER)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('accessToken')
    expect(res.body.user.username).toBe(TEST_USER.username)
  })

  it('returns 409 when username already taken', async () => {
    const res = await request(app).post('/api/auth/register').send(TEST_USER)
    expect(res.status).toBe(409)
  })

  it('returns 422 on short password', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ ...TEST_USER, username: 'other', email: 'other@test.com', password: '123' })
    expect(res.status).toBe(422)
  })
})

describe('POST /api/auth/login', () => {
  it('returns an access token for valid credentials', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('accessToken')
  })

  it('returns 401 for wrong password', async () => {
    const res = await request(app).post('/api/auth/login')
      .send({ email: TEST_USER.email, password: 'wrongpassword' })
    expect(res.status).toBe(401)
  })

  it('returns a fresh access token when given the refresh cookie', async () => {
    const login = await request(app).post('/api/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
    const refreshCookie = login.headers['set-cookie'][0].split(';')[0]
    const res = await request(app).post('/api/auth/refresh').set('Cookie', refreshCookie)
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('accessToken')
    expect(res.body.user.username).toBe(TEST_USER.username)
  })
})
