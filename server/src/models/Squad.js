import { Schema, model } from 'mongoose'

// A player as they appeared in one specific World Cup squad. Kept
// embedded inside the squad (rather than a separate top-level
// collection) because players are always fetched together with their
// squad — nothing in the app needs to query "all players" independent
// of a squad.
const playerSchema = new Schema({
  id:       { type: String, required: true }, // stable id, e.g. 'p1'
  name:     { type: String, required: true },
  number:   { type: Number, required: true },
  position: { type: String, required: true }, // GK, CB, ST, etc.
  rating:   { type: Number, required: true, min: 1, max: 99 },
  legend:   { type: Boolean, default: false },
}, { _id: false })

const squadSchema = new Schema({
  cupId:   { type: String, required: true, unique: true, index: true }, // e.g. 'br1970'
  team:    { type: String, required: true },
  flag:    { type: String, required: true },
  year:    { type: Number, required: true, index: true },
  players: { type: [playerSchema], validate: v => v.length > 0 },
}, { timestamps: true })

squadSchema.index({ team: 1, year: 1 })

export default model('Squad', squadSchema)
