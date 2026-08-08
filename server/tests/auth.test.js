import request  from 'supertest'
import mongoose from 'mongoose'
import app      from '../src/app.js'

const TEST_USER = {
  username: 'testmanager',
  email:    'test@dreamxi.com',
  password: 'TestPass123!',
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dreamxi_test')
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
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
})
