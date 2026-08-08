import mongoose from 'mongoose'
import Squad from '../models/Squad.js'
import { rollSquads, getSquad, worldCups } from '../data/squads.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// The static data/squads.js file is only a fallback now — the real
// source of truth is the `squads` collection in MongoDB, populated via
// `npm run seed:squads`. If the DB isn't connected yet (e.g. first run
// before Mongo is configured), we transparently fall back to the static
// data so the app still works out of the box.
function dbReady() {
  return mongoose.connection.readyState === 1
}

// GET /api/squads/roll?count=3
export const roll = asyncHandler(async (req, res) => {
  const count = Math.min(5, parseInt(req.query.count) || 3)

  if (dbReady()) {
    const total = await Squad.countDocuments()
    if (total > 0) {
      // Random sample straight from the database.
      const docs = await Squad.aggregate([{ $sample: { size: Math.min(count, total) } }])
      const rolled = docs.map(d => ({
        id: d.cupId, team: d.team, flag: d.flag, year: d.year, players: d.players,
      }))
      return res.json({ squads: rolled, source: 'database' })
    }
  }

  // Fallback — DB not connected or not seeded yet.
  res.json({ squads: rollSquads(count), source: 'static-fallback' })
})

// GET /api/squads — list all World Cups (no player data)
export const list = asyncHandler(async (req, res) => {
  if (dbReady()) {
    const docs = await Squad.find({}, 'cupId team flag year').lean()
    if (docs.length > 0) {
      const list = docs.map(d => ({ id: d.cupId, country: d.team, flag: d.flag, year: d.year }))
      return res.json({ worldCups: list, source: 'database' })
    }
  }
  res.json({ worldCups, source: 'static-fallback' })
})

// GET /api/squads/:cupId — full squad with players
export const getOne = asyncHandler(async (req, res) => {
  if (dbReady()) {
    const doc = await Squad.findOne({ cupId: req.params.cupId }).lean()
    if (doc) {
      return res.json({
        squad: { id: doc.cupId, team: doc.team, flag: doc.flag, year: doc.year, players: doc.players },
        source: 'database',
      })
    }
  }
  const squad = getSquad(req.params.cupId)
  if (!squad) return res.status(404).json({ message: 'Squad not found.' })
  res.json({ squad: { id: req.params.cupId, ...squad }, source: 'static-fallback' })
})
