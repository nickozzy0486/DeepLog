# DeepLog

DeepLog is a scuba diving journal. Its main collection is **dives**. Each entry describes one dive with a site, date, maximum depth in metres, duration in minutes and optional notes on marine life. Visitors will be able to browse dives, while authorized users will manage entries. Milestone 3 persists dives in MongoDB.

## Run locally

Install Node.js 22 or newer. From this directory run `npm ci` once, then `npm start`. Open http://localhost:3000 or use `PORT=4000 npm start` to change the port. Stop with Ctrl+C.

Open /dives to manage dives in Vue without reloading. GET and POST /api/dives list and create records. GET, PUT and DELETE /api/dives/:id read, replace and delete one record. Run `npm test` to check these routes.

## Database

Run `npm run seed` with the app stopped to insert three sample dives without overwriting edits. The default launcher downloads a real MongoDB binary on first use and stores its data in ignored `.data/`. Keep this setup on a trusted local machine. For your own MongoDB, set MONGODB_URI including a database name in an untracked .env file. PORT can also go there. Tests use a separate temporary database.

Writes require site (text), date (YYYY-MM-DD), depthMeters (positive number), minutes (positive integer) and optionally notes (text). Only validated fields reach MongoDB.
