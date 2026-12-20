# DeepLog

DeepLog is a scuba diving journal. Its main collection is **dives**. Each entry describes one dive with a site, date, maximum depth in metres, duration in minutes and optional notes on marine life. Visitors will be able to browse dives, while authorized users will manage entries. Milestone 1 previews the submitted details without saving them.

## Run locally

Install Node.js 22 or newer. From this directory run `npm ci` once, then `npm start`. Open http://localhost:3000 or use `PORT=4000 npm start` to change the port. Stop with Ctrl+C.

## Walkthrough

- GET / opens the journal.
- GET /dives shows sample dives.
- GET /dives/new opens the form.
- POST /dives echoes the submitted fields as JSON. Express parses form or JSON input before the route reads req.body.
- The last handler returns 404 for unmatched requests.

Run `npm test` to check the routes. The next milestone replaces the examples with an in-memory API and a Vue page after Week 1 is checked.
