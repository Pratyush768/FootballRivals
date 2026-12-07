import 'dotenv/config'
import app from './app.js'

const PORT = process.env.PORT || 5000

// The deployed browser game includes its own player data and simulation logic.
// Keep this optional API server independent from MongoDB and WebSockets.
app.listen(PORT, () => {
  console.log(`Dream XI API server running on http://localhost:${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})
