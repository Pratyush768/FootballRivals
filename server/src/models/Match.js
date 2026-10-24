import { Schema, model } from 'mongoose'

const matchEventSchema = new Schema({
  minute: Number,
  side:   { type: String, enum: ['home', 'away'] },
}, { _id: false })

const penaltySchema = new Schema({
  home:       [Number],
  away:       [Number],
  homeScore:  Number,
  awayScore:  Number,
  winner:     { type: String, enum: ['home', 'away'] },
}, { _id: false })

const roundResultSchema = new Schema({
  id:           String,
  label:        String,
  stage:        { type: String, enum: ['group', 'knockout'] },
  opponent:     String,
  opponentRating: Number,
  opponentFlag: String,
  home:         Number,
  away:         Number,
  won:          Boolean,
  result:       { type: String, enum: ['win', 'draw', 'loss'] },
  events:       [matchEventSchema],
  penalties:    penaltySchema,
}, { _id: false })

const matchSchema = new Schema({
  userId:       { type: Schema.Types.ObjectId, ref: 'User' },   // null = guest
  teamId:       { type: Schema.Types.ObjectId, ref: 'Team' },
  mode:         { type: String, enum: ['solo', 'pvp', 'daily', 'ai'], default: 'solo' },
  tactic:       String,
  sevenOMode:   { type: Boolean, default: false },
  roundResults: [roundResultSchema],
  isPerfect:    { type: Boolean, default: false },  // 7–0 every round
  isUnbeaten:   { type: Boolean, default: false },
  wonTournament: { type: Boolean, default: false },
  totalGoals:   { type: Number, default: 0 },
  totalConceded: { type: Number, default: 0 },
}, { timestamps: true })

matchSchema.index({ userId: 1, createdAt: -1 })

export default model('Match', matchSchema)
