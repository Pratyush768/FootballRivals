import 'dotenv/config'
import express    from 'express'
import cors       from 'cors'
import helmet     from 'helmet'
import morgan     from 'morgan'
import cookieParser from 'cookie-parser'
import { corsOptions } from './config/corsOptions.js'
import { apiLimiter }  from './middleware/rateLimiter.js'
import { errorHandler } from './middleware/errorHandler.js'

// Routes
import squadsRouter      from './routes/squads.js'
import matchRouter       from './routes/match.js'

const app = express()

// ── Security & parsing ─────────────────────────────
app.use(helmet())
app.use(cors(corsOptions))
app.options('*', cors(corsOptions))       // preflight
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

// ── Rate limit all /api/* ──────────────────────────
app.use('/api', apiLimiter)

// ── Health check ───────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date() }))

// ── Routes ─────────────────────────────────────────
app.use('/api/squads',      squadsRouter)
app.use('/api/match',       matchRouter)

// ── 404 ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` })
})

// ── Global error handler (must be last) ───────────
app.use(errorHandler)

export default app
