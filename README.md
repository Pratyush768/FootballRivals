# Dream XI

Dream XI is a browser-based World Cup squad drafting and tournament game. Historic squad data is bundled with the client, and player draws and match simulations run locally. The deployed app does not require MongoDB, an API server, or environment variables.

## Run locally

```bash
npm --prefix client install
npm run dev
```

Or run the client directly:

```bash
cd client
npm install
npm run dev
```

For a production build, run `npm run build` from the repository root or `npm run build` from `client`.

## Player data

Squads and their players are preloaded in `client/src/data/mockData.js`. The current game includes six World Cup squads and 66 player records. Draft state is stored in the browser's local storage.

## Current limits

Account registration, profile history, leaderboards, saved online teams, and multiplayer are paused while the app runs without a database. Vercel only needs to build and host the client.
