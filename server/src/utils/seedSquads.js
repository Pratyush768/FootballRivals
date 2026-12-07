// Run with: npm run seed:squads
// Loads every World Cup squad + player from src/data/squads.js (the
// original static data) into the real `squads` collection in MongoDB.
// This is what makes players a real, queryable database instead of a
// file bundled into the server code — the static file becomes just the
// one-time source of truth you seed from, or fall back to if the DB
// is empty (see squadController.js).

import 'dotenv/config'
import { connectDB } from '../config/db.js'
import Squad from '../models/Squad.js'
import { worldCups, squads } from '../data/squads.js'
import mongoose from 'mongoose'

async function seedSquads() {
  const connected = await connectDB()
  if (!connected) {
    console.error('❌  Cannot seed — no MongoDB connection. Set MONGO_URI in server/.env first.')
    process.exit(1)
  }

  console.log('🌱  Seeding squads + players…')

  const docs = worldCups
    .filter(cup => squads[cup.id])
    .map(cup => {
      const squad = squads[cup.id]
      return {
        cupId:   cup.id,
        team:    squad.team,
        flag:    squad.flag,
        year:    squad.year,
        players: squad.players,
      }
    })

  await Squad.bulkWrite(docs.map(doc => ({
    replaceOne: { filter: { cupId: doc.cupId }, replacement: doc, upsert: true },
  })))

  console.log(`✅  Seeded ${docs.length} squads and ${docs.reduce((n, squad) => n + squad.players.length, 0)} players.`)
  await mongoose.disconnect()
  process.exit(0)
}

seedSquads().catch(err => { console.error('❌  Seeding failed:', err); process.exit(1) })
