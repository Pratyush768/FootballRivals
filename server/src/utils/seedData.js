// Run with: npm run seed
import 'dotenv/config'
import { connectDB } from '../config/db.js'
import User  from '../models/User.js'

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seed data is disabled in production.')
  }
  const connected = await connectDB()
  if (!connected) {
    console.error('❌  Cannot seed — no MongoDB connection. Set MONGO_URI in server/.env first.')
    process.exit(1)
  }

  console.log('🌱  Seeding database…')

  const demoUsers = [
    { username: 'maradona_fan', email: 'demo1@dreamxi.com', passwordHash: 'Password123!',
      stats: { gamesPlayed: 12, wins: 8, perfectRuns: 2, elo: 1180 } },
    { username: 'pele_lover', email: 'demo2@dreamxi.com', passwordHash: 'Password123!',
      stats: { gamesPlayed: 5, wins: 3, perfectRuns: 1, elo: 1060 } },
  ]
  let created = 0
  for (const demoUser of demoUsers) {
    if (await User.exists({ email: demoUser.email })) continue
    await User.create(demoUser)
    created += 1
  }

  console.log(`✅  Created ${created} demo users; existing users and matches were left untouched.`)
  console.log('    Login: demo1@dreamxi.com / Password123!')
  console.log('    Login: demo2@dreamxi.com / Password123!')

  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })
