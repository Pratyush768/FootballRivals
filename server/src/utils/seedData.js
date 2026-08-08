// Run with: npm run seed
import 'dotenv/config'
import { connectDB } from '../config/db.js'
import User  from '../models/User.js'
import Match from '../models/Match.js'
import Team  from '../models/Team.js'

async function seed() {
  const connected = await connectDB()
  if (!connected) {
    console.error('❌  Cannot seed — no MongoDB connection. Set MONGO_URI in server/.env first.')
    process.exit(1)
  }

  console.log('🌱  Seeding database…')

  // Clear
  await User.deleteMany({})
  await Team.deleteMany({})
  await Match.deleteMany({})

  // Demo users
  const users = await User.insertMany([
    { username: 'maradona_fan', email: 'demo1@dreamxi.com', passwordHash: 'Password123!',
      stats: { gamesPlayed: 12, wins: 8, perfectRuns: 2, elo: 1180 } },
    { username: 'pele_lover',   email: 'demo2@dreamxi.com', passwordHash: 'Password123!',
      stats: { gamesPlayed: 5,  wins: 3, perfectRuns: 1, elo: 1060 } },
  ])

  console.log(`✅  Created ${users.length} users`)
  console.log('    Login: demo1@dreamxi.com / Password123!')
  console.log('    Login: demo2@dreamxi.com / Password123!')

  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })
