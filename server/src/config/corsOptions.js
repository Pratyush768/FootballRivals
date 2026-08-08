// CLIENT_URL can be a single URL or a comma-separated list, so one server
// can serve a local dev client, a production Vercel domain, and Vercel's
// preview deployments at once, e.g.:
//   CLIENT_URL=https://dream-xi.vercel.app,https://dream-xi-git-main-you.vercel.app
const configured = (process.env.CLIENT_URL || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)

const ALLOWED = [
  'http://localhost:5173',
  'http://localhost:4173',
  ...configured,
]

// Any Vercel preview URL for this project (dream-xi-<hash>-<team>.vercel.app)
// is allowed automatically so preview deploys work without editing env vars
// for every branch.
const VERCEL_PREVIEW = /^https:\/\/[a-z0-9-]+\.vercel\.app$/

export const corsOptions = {
  origin(origin, cb) {
    // Allow requests with no origin (Postman, curl, mobile apps, server-to-server)
    if (!origin || ALLOWED.includes(origin) || VERCEL_PREVIEW.test(origin)) {
      return cb(null, true)
    }
    cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}
