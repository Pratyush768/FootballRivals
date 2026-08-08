# Deploying Dream XI

## Why not "just Vercel" for everything

This app has two pieces that don't fit on Vercel by themselves:

- **Socket.io** (`server/src/socket/roomEvents.js`) needs a long-running
  server process. Vercel's functions are serverless — they spin up per
  request and don't hold a persistent WebSocket connection.
- The Express server itself (`server/src/index.js`) is written as a
  classic always-on `http.createServer(...).listen(...)` app, not as
  Vercel serverless functions.

Trying to force both onto Vercel means rewriting the whole backend as
serverless functions and dropping real-time sockets. That's a lot of
risk for no benefit — **Render's free tier runs this backend exactly as
it's written, no rewrite needed.**

So the deploy is split three ways, all free-tier:

| Piece            | Where          | Why |
|-------------------|----------------|-----|
| React frontend     | **Vercel**     | What Vercel is built for |
| Express + Socket.io backend | **Render** (or Railway) | Needs a persistent server |
| MongoDB            | **MongoDB Atlas** | Free 512MB cluster |

---

## 1. MongoDB Atlas (database)

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. **Database Access** → add a database user with a username/password
   (not your Atlas login — a separate DB user).
3. **Network Access** → add IP address `0.0.0.0/0` ("allow access from
   anywhere"). This is the #1 cause of "MongoDB connection failing" on
   a cloud deploy — Render's servers don't have a fixed IP, so a
   restricted allow-list will always reject them.
4. **Connect → Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://myuser:[email protected]/dreamxi
   ```
   Replace `myuser`/`mypassword` with the real values (URL-encode any
   special characters in the password).

## 2. Seed the player database

The players live in `server/src/data/squads.js` (6 World Cup squads, 64
players) and get loaded into a real `squads` collection via one script.
You only run this once (or again any time you edit the squad data):

```bash
cd server
cp .env.example .env
# paste your real MONGO_URI into .env
npm install
npm run seed:squads
```

You should see:
```
✅  Seeded 6 squads, 64 players total.
```

That's it — the database is populated. `GET /api/squads/roll` will now
pull real random samples from MongoDB instead of the static fallback.

## 3. Backend → Render

1. Push this repo to GitHub.
2. [render.com](https://render.com) → New → Web Service → connect the repo.
3. Settings:
   - **Root directory:** `server`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Environment variables (Render dashboard → Environment):
   ```
   NODE_ENV=production
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<random 32+ char string>
   JWT_REFRESH_SECRET=<a different random 32+ char string>
   CLIENT_URL=https://your-app.vercel.app
   ```
   Generate the secrets with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. Deploy. Render gives you a URL like `https://dream-xi-api.onrender.com`.
   Confirm it's alive: `https://dream-xi-api.onrender.com/health`.

> Free-tier Render services sleep after 15 minutes idle and take ~30s to
> wake on the next request — normal for free tier, not a bug.

## 4. Frontend → Vercel

1. [vercel.com](https://vercel.com) → New Project → import the repo.
2. Settings:
   - **Root directory:** `client`
   - Framework preset: Vite (auto-detected)
   - Build command: `npm run build` (default)
   - Output directory: `dist` (default)
3. Environment variable:
   ```
   VITE_API_URL=https://dream-xi-api.onrender.com/api
   ```
   (your actual Render URL + `/api`)
4. Deploy. `client/vercel.json` is already set up to redirect all
   routes to `index.html` so React Router's client-side routes
   (`/draft`, `/tournament`, etc.) don't 404 on refresh.

## 5. Wire them together

Once both are deployed, go back to Render and double check
`CLIENT_URL` matches your actual Vercel domain exactly (including
`https://`, no trailing slash). Any Vercel **preview** deploy
(`*.vercel.app` branch URLs) is already allowed automatically by
`server/src/config/corsOptions.js` — only your main production domain
needs to be set explicitly.

## Troubleshooting checklist

- **"MongoDB connection failed" in Render logs** → almost always the
  Atlas Network Access list. Add `0.0.0.0/0`.
- **CORS error in browser console** → `CLIENT_URL` on Render doesn't
  match the Vercel URL exactly, or you're missing `VITE_API_URL` on
  Vercel (frontend is calling its own domain for `/api` instead of
  Render).
- **Login works but refresh logs you out** → cookies need `secure` +
  `sameSite: 'none'` cross-domain, which `authController.js` already
  sets when `NODE_ENV=production` — double check that env var is
  actually set on Render.
- **Squads picker shows the same 6 World Cups only** → that's correct,
  it's the full current dataset (64 players). Add more squads to
  `server/src/data/squads.js` and re-run `npm run seed:squads` to grow it.
