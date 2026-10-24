import { Schema, model } from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new Schema({
  username: {
    type: String, required: true, unique: true,
    trim: true, minlength: 3, maxlength: 24,
    match: [/^[a-zA-Z0-9_]+$/, 'Username: letters, numbers, underscores only'],
  },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true,
  },
  passwordHash: { type: String, required: true, select: false },
  handle:       { type: String, unique: true, sparse: true },

  stats: {
    gamesPlayed: { type: Number, default: 0 },
    wins:        { type: Number, default: 0 },
    losses:      { type: Number, default: 0 },
    draws:       { type: Number, default: 0 },
    cleanSheets: { type: Number, default: 0 },
    perfectRuns: { type: Number, default: 0 },  // 7–0 all the way
    tournamentsWon: { type: Number, default: 0 },
    elo:         { type: Number, default: 1000 },
  },

  achievements: [{
    id:          String,
    label:       String,
    unlockedAt:  Date,
  }],
}, { timestamps: true })

// Hash password before every save (only when modified)
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next()
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12)
  next()
})

// Instance method — compare plaintext to hash
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash)
}

// Auto-set handle from username
userSchema.pre('save', function (next) {
  if (!this.handle) this.handle = `@${this.username.toLowerCase()}`
  next()
})

// Compound index: fast leaderboard queries
userSchema.index({ 'stats.elo': -1 })

export default model('User', userSchema)
