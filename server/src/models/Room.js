import { Schema, model } from 'mongoose'

const pickSchema = new Schema({
  slotId:   { type: String, required: true },
  cupId:    { type: String, required: true },
  playerId: { type: String, required: true },
}, { _id: false })

const roomSchema = new Schema({
  code:      { type: String, unique: true, required: true, uppercase: true },
  host:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
  guest:     { type: Schema.Types.ObjectId, ref: 'User' },
  hostTeam:  { type: Schema.Types.ObjectId, ref: 'Team' },
  guestTeam: { type: Schema.Types.ObjectId, ref: 'Team' },
  hostPicks: { type: [pickSchema], default: [] },
  guestPicks: { type: [pickSchema], default: [] },
  matchId:   { type: Schema.Types.ObjectId, ref: 'Match' },
  winner:    { type: Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['waiting', 'drafting', 'simulating', 'done'],
    default: 'waiting',
  },
  // Room auto-deletes 2 hours after creation via MongoDB TTL index
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 2 * 60 * 60 * 1000),
  },
}, { timestamps: true })

// TTL index — MongoDB background job removes the document when expiresAt passes
roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default model('Room', roomSchema)
