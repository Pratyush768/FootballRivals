import mongoose from 'mongoose'

// Doesn't crash the process if MongoDB isn't reachable — routes that can
// (squads, for example) fall back to static data so the app is still
// usable while you get Mongo set up. Routes that truly need the DB
// (auth, saved teams) will return a clear error instead of a silent hang.
export async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.warn('⚠️   No MONGO_URI set — running without a database. Squads will use static fallback data; auth/profile features need MongoDB.')
    return false
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, { dbName: 'dreamxi' })
    console.log(`✅  MongoDB connected: ${conn.connection.host}`)
    return true
  } catch (err) {
    console.error(`❌  MongoDB connection failed: ${err.message}`)
    console.warn('⚠️   Continuing without a database — squads will use static fallback data.')
    return false
  }
}
