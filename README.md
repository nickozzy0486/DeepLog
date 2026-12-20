# DeepLog

DeepLog is a scuba diving journal. Its main collection is **dives**. Each entry describes one dive with a site, date, maximum depth in metres, duration in minutes and optional notes on marine life. Visitors will be able to browse dives, while authorized users will manage entries. Milestone 2 stores dives in memory until restart.

## Run locally

Install Node.js 22 or newer. From this directory run `npm ci` once, then `npm start`. Open http://localhost:3000 or use `PORT=4000 npm start` to change the port. Stop with Ctrl+C.

Open /dives to manage dives in Vue without reloading. GET and POST /api/dives list and create records. GET, PUT and DELETE /api/dives/:id read, replace and delete one record. Run `npm test` to check these routes.
