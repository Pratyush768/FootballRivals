# Dream XI — Full-Stack Monorepo

```
dream-xi/
├── client/   ← React + Vite frontend
└── server/   ← Node.js + Express + MongoDB backend
```

## Quick Start

### Backend
```bash
cd server
cp .env.example .env        # fill in your MONGO_URI + JWT secrets
npm install
npm run seed:squads         # loads all World Cup squads/players into MongoDB
npm run dev                 # starts on http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev                 # starts on http://localhost:5173
```

## API Base URL
- Dev: `http://localhost:5000/api`
- Health check: `GET /health`

## Root Scripts

Install dependencies in `client` and `server` using the Quick Start steps, then use these shortcuts from the project root:

```bash
npm run dev          # frontend
npm run dev:server   # backend
npm run build        # production frontend build
npm test             # backend tests
```

Tests require `MONGO_TEST_URI` to point to a dedicated MongoDB database whose name ends in `_test`. The test suite does not use `MONGO_URI` or drop the whole database. Do not point `MONGO_TEST_URI` at production data.

Player vs Player is planned and is not playable yet. The current release supports solo drafting, Quick Sim, and the AI knockout tournament.

## Recent fixes (this update)

- **Player database** — players now live in a real `squads` collection in
  MongoDB (`server/src/models/Squad.js`), not just a JS file bundled with
  the server. Run `npm run seed:squads` once to load them in. The dice
  roll (`GET /api/squads/roll`) now pulls a random sample straight from
  the database. If MongoDB isn't connected yet, the server automatically
  falls back to the old static data so the app still works — but you'll
  want to seed the DB for the real experience.
- **Dice-roll-wipes-your-team bug, fixed** — rolling the dice used to
  reset your entire squad back to empty shirts, even players you'd
  already picked. Now rolling only refreshes which squads are available
  for the shirts you *haven't* filled yet; players you've locked in stay
  locked in. A separate "Clear Team" button (with a confirmation) was
  added for when you actually want to start over.
- **Removed World Cups with no player data** — a few World Cup entries in
  the picker had no players behind them, which made the picker look
  broken when the dice landed on one. Trimmed the list to only the World
  Cups that have full squads.
- **Knockout bracket** already runs Round of 32 → Round of 16 →
  Quarter-Final → Semi-Final → Final (32 → 16 → 8 → 4 → 2 teams), each
  round against a different real World Cup squad-year — opponents no
  longer repeat across rounds.
