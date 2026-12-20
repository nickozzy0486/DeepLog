# DeepLog

DeepLog is a scuba diving journal. Its main collection is **dives**. Each entry describes one dive with a site, date, maximum depth in metres, duration in minutes and optional notes on marine life. Anyone can read the log. Members have read-only accounts and admins manage dives.

## Run locally

Use Node.js 22.13+ and npm on macOS or Linux with MongoDB binary support. From the project directory, run these once for a fresh checkout.

```sh
npm ci
npm run seed
npm run demo
```

Keep the two generated demo passwords from your terminal for testing. Start with **npm start** and open [the journal](http://localhost:3000/dives). Stop with Ctrl+C. First setup needs internet for the npm packages and MongoDB binary. If port 3000 is busy, use `PORT=4000 npm start`.

| Account | Try this |
| --- | --- |
| Signed out | Browse history and totals, register a member |
| demo-member | Sign in, check read-only access and sign out |
| demo-admin | Add a dive, reload, edit it and delete it |

With the server stopped, `npm run demo` generates fresh passwords for the two demo accounts and invalidates their sessions. The script prints passwords once. Keep them out of Git. `npm run seed` inserts missing sample dives without replacing existing entries. Both commands target the configured database. Use a dedicated development database.

## Review one week at a time

Each Git tag is a complete snapshot. From main, run one command below in a separate terminal. The preview exports the tag into a temporary directory, installs its locked dependencies and starts on its own port. Week 3 and 4 previews have separate sample databases. Each new preview starts fresh. Ctrl+C stops it. The temporary directory printed at startup can then be discarded. Use a Git clone with tags and the tar command available.

| Snapshot | Command | What to check |
| --- | --- | --- |
| milestone-1 | `npm run preview -- 1` | Port 3101, home, sample dives, form echo, missing page |
| milestone-2 | `npm run preview -- 2` | Port 3102, Vue and in-memory REST operations |
| milestone-3 | `npm run preview -- 3` | Port 3103, validated MongoDB records |
| milestone-4 | `npm run preview -- 4` | Port 3104, registration, sessions and roles |

Use `git diff milestone-2 milestone-3` to inspect one week's changes. These snapshots are local drafts for review. Instructor checks and submissions are separate.

## Data and configuration

The default launcher uses mongodb-memory-server-core to run an actual mongod process on loopback with a persistent WiredTiger directory at `.data/`. Local mode is intended for a trusted computer. Run only one instance per data directory. The launcher assigns the local URI to MONGODB_URI at runtime.

Optional settings in an ignored .env file include PORT, MONGODB_URI (your own MongoDB URI with a database name) and SESSION_SECRET (a long random value). Without a configured secret, startup generates a new one and existing logins expire on restart. Use HTTPS for production secure cookies. This setup is for local coursework.

## Walkthrough and checks

- `server.js` logs requests, parses JSON, serves public files and connects middleware. `public/journal.js` fetches the API and updates Vue state.
- `dives.js` handles GET and POST /api/dives and GET, PUT and DELETE /api/dives/:id. Writes accept site (text), date (YYYY-MM-DD), depthMeters (positive number), minutes (positive integer) and optional notes (text). Only validated fields reach the database.
- `auth.js` handles POST /api/auth/register, /api/auth/login, /api/auth/logout and GET /api/auth/session. Registration always grants member access. Argon2id hashes include a random salt. MongoDB holds session data and the browser gets an HTTP-only signed ID cookie.
- Run `npm test` for API tests against an isolated temporary MongoDB database. Check 201 on create, 204 on delete, 400 on invalid fields, 404 on missing records, 401 without a session and 403 as a member.

## Reflection draft for personal review

DeepLog turns a list of dives into a journal that can answer a few questions at a glance. Where was the deepest dive? How much time did the group spend underwater? What did someone spot at a particular site? The first version could only echo a form. The finished version keeps a history in MongoDB and calculates the summary from the same entries displayed on the page.

The most involved course idea in this implementation was the relationship between login and permission. A member and an admin can both log in successfully. The difference appears when they try to change a dive. Vue hides the editing form from members, but someone can still send a request directly to Express. The API checks the session before handling each write. That also explains why the tests expect two different responses. A missing login gets 401 and an authenticated member gets 403.

Logout provides a useful way to see where the session actually lives. One test saves the browser cookie, signs out and sends that same cookie again. The server rejects it because logout destroyed the session in MongoDB. That small experiment connects the browser, Express and the database in a way that simply watching the sign-out button disappear would miss.
