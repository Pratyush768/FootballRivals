# Deploying Dream XI

The Vercel app is a browser-only build. Its World Cup players are bundled in `client/src/data/mockData.js`; drafting and match simulations run in the browser. No MongoDB, API URL, or deployment secrets are required.

## Vercel

1. Import the repository into Vercel.
2. For **Root Directory**, choose either `client` or the repository root:
   - With `client`, Vercel uses `client/package.json` and outputs `dist`.
   - With the repository root, `vercel.json` installs and builds the client and publishes `client/dist`.
3. Deploy with no environment variables set.

`client/vercel.json` and the root `vercel.json` route app paths back to `index.html`, so pages such as `/draft` and `/tournament` work after refresh.

## Current limits

Accounts, saved match history, leaderboards, and multiplayer are paused in this browser-only version. The current lineup is saved locally in the browser. Player data and simulations do not need a server or database.
