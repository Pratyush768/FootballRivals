import { Schema, model } from 'mongoose'

const playerSlotSchema = new Schema({
  slotId:    { type: String, required: true },
  cupId:     { type: String, required: true },
  playerId:  { type: String, required: true },
  name:      String,
  number:    Number,
  position:  String,
  rating:    Number,
  legend:    Boolean,
  team:      String,
  cupYear:   Number,
  cupFlag:   String,
}, { _id: false })

const teamSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, default: 'My Dream XI' },
  formation: { type: String, enum: ['4-3-3', '4-4-2', '4-2-3-1'], default: '4-3-3' },
  tactic:    { type: String, enum: ['tiki-taka', 'counter', 'total-football', 'catenaccio', 'balanced'], default: 'balanced' },
  style:     { type: String, enum: ['attacking','balanced','defensive'], default: 'balanced' },
  captainId: String,               // playerId of the captain
  slots:     [playerSlotSchema],
  avgRating: Number,               // pre-computed for fast simulation
  chemistry: Number,               // 0–100 chemistry score
}, { timestamps: true })

// Pre-save: compute avgRating from slots
teamSchema.pre('save', function (next) {
  if (this.slots?.length) {
    const sum = this.slots.reduce((acc, s) => acc + (s.rating ?? 0), 0)
    this.avgRating = Math.round(sum / this.slots.length)
  }
  next()
})

teamSchema.index({ userId: 1, createdAt: -1 })

export default model('Team', teamSchema)
