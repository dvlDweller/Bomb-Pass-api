# Bomb Pass API

[![CS 313 check](https://github.com/dvlDweller/Bomb-Pass-api/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/dvlDweller/Bomb-Pass-api/actions/workflows/check.yml)

Backend API for **Bomb Pass**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Karl Abraham M. Saboco (dvlDweller), BSCS 3-2
- Group and game concept: Bomb Pass Team (Group 7, BSCS 3-2)

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## SE1 Portfolio

- [Technical specification](docs/technical-spec.md)
- [Data dictionary](docs/data-dictionary.md)
- [API reference](docs/api-reference.md)
- [User guide](docs/user-guide.md)
- [SE2 handoff](docs/se2-handoff.md)
- [Six system diagrams](docs/diagrams/)
- [Development journey](docs/development-journey.md)
- [CS 313 Test Report](docs/test-report.pdf)
- [Changelog and version history](CHANGELOG.md)

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone https://github.com/dvlDweller/Bomb-Pass-api.git
cd Bomb-Pass-api
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`. For local development, set `DB_NAME` to your game slug with underscores (for example `bomb_pass`). The commands below run in development mode and use that database.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |
| JWT_SECRET | (your generated 64-char hex secret) | Signs login tokens. Generate locally and never commit it. |
| JWT_EXPIRES_IN | 1h | Login token lifetime |
| CORS_ORIGINS | http://localhost:5173 | Comma-separated browser origins allowed to call the API |
| DATABASE_URL | (Render internal connection string) | Optional locally; required on Render. When set outside test mode, it replaces the `DB_*` settings. |
| DB_SSL | false | Set to `true` for Render's managed PostgreSQL. It applies to both `DATABASE_URL` and the local `DB_*` connection settings. |
| ADMIN_SCHOOL_ID | (your first admin ID) | Production bootstrap only. Used by `scripts/create-admin.js` on startup. |
| ADMIN_PASSWORD | (at least 12 characters) | Production bootstrap only. Never commit it. |

Local development uses the `DB_*` values. Automated tests ignore `DATABASE_URL` and use the guarded test database described below.

## Deploying to Render

Live API: https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1

The repository includes `render.yaml`, a Render Blueprint for one free web service and one free PostgreSQL database in the Singapore region.

### Blueprint configuration

| Setting | Value |
|---|---|
| Service type | Web Service |
| Service name | `bomb-pass-api-dvldweller` |
| Runtime | Node.js, pinned to `24.22.1` with `NODE_VERSION` |
| Plan and region | Free, Singapore |
| Build command | `npm ci` |
| Start command | `npm run start:render` |
| Health check path | `/api/v1/health` |
| Database | Free PostgreSQL `bomb-pass-api-dvldweller-db` (database `bomb_pass`) in the same region, exposed to the service as `DATABASE_URL` |

### Startup sequence

`npm run start:render` runs three steps in order:

1. `sequelize-cli db:migrate` applies every pending migration. Sequelize records applied migrations in `SequelizeMeta`, so repeat starts do not re-run them.
2. `node scripts/create-admin.js` creates the first administrator when `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` are set.
3. `node src/server.js` starts the API on the port Render provides.

Production does **not** run `db:seed` or `db:reset`. The demo accounts in the next section exist only when you seed a local database yourself.

### First administrator

- Set `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` in the Render dashboard before the first deploy. The password must be at least 12 characters.
- `create-admin.js` uses `User.findOrCreate`, so later starts leave an existing account unchanged.
- Changing `ADMIN_PASSWORD` in the Render dashboard later does **not** reset the existing administrator password. The bootstrap only creates a missing account; it does not update one.
- If `ADMIN_SCHOOL_ID` or `ADMIN_PASSWORD` is unset, the bootstrap logs that it skipped and the API still starts.

### Required production variables

| Variable | How to set it |
|---|---|
| `NODE_ENV` | Blueprint: `production` |
| `NODE_VERSION` | Blueprint: `24.22.1` |
| `PORT` | Render provides it automatically; do not hardcode it. |
| `DATABASE_URL` | Blueprint: from the Render PostgreSQL database |
| `DB_SSL` | Blueprint: `true` |
| `JWT_SECRET` | Blueprint: generated by Render |
| `JWT_EXPIRES_IN` | Blueprint: `1h` |
| `HUB_API_KEY` | Render dashboard: the key the Library Game Hub gives you |
| `CORS_ORIGINS` | Render dashboard: comma-separated browser origins of your frontends |
| `ADMIN_SCHOOL_ID` | Render dashboard: your first administrator ID |
| `ADMIN_PASSWORD` | Render dashboard: at least 12 characters, never committed |

`CORS_ORIGINS` must list the browser origins of the frontends that call the API, for example a future Vercel or Netlify site. Do **not** put the API's own Render origin there: Swagger UI is same-origin and does not need CORS, and the API is not a browser client of itself. The value must not be empty because `src/config/env.js` requires it at startup.

### Free-plan limits

- **Spin-down:** a free web service sleeps after inactivity. The first request after a sleep can take about a minute while it wakes.
- **Ephemeral files:** uploaded question-set covers are written to the service's local disk. They disappear on every deploy and restart, even though the database row still stores the file name. Free Render services cannot attach a persistent disk. Do not rely on covers surviving a restart.
- **PostgreSQL expiry:** free PostgreSQL databases have a limited lifetime and can expire (check Render's current policy). After that the service loses its database unless the plan is upgraded or the data is exported.
- **1 GB database limit:** the free database has 1 GB of storage.
- **No backups:** free databases do not include automatic backups.
- **Single instance:** the free plan runs one web instance with limited CPU and memory.

## Demo accounts

Local/development only. These accounts are created only by `npm run db:seed`; production never loads them. Do not use these credentials in production.

Shared demo password: `BombPass-Demo-2026!`

Seeded demo accounts:

| School ID | Name | Role | Email |
|---|---|---|---|
| 2099-0001 | Host Account | HOST | host0001@bombpass.test |
| 2099-0003 | Second Host | HOST | host0003@bombpass.test |
| 2099-1001 | Alice Player | PLAYER | player0001@bombpass.test |
| 2099-1002 | Bob Player | PLAYER | player0002@bombpass.test |
| 2099-1003 | Charlie Player | PLAYER | player0003@bombpass.test |
| 2099-1004 | Diana Player | PLAYER | player0004@bombpass.test |
| 2099-1005 | Eric Player | PLAYER | player0005@bombpass.test |
| 2099-1006 | Free Test Player | PLAYER | player0006@bombpass.test |
| 2099-9001 | Admin Account | ADMIN | admin9001@bombpass.test |

## Authentication

Week 12 replaces the temporary `X-Demo-User` header with JWT Bearer authentication.

1. Log in:
   `POST /api/v1/auth/login` with `{ "school_id": "...", "password": "..." }`.
2. Receive a JWT in the response.
3. Send protected requests with:
   `Authorization: Bearer <token>`

Protected Week 11 routes (`/question-sets`, `/sessions` host actions) now require a valid Bearer token. `/api/v1/auth/me` also requires a valid Bearer token and returns the authenticated account.

The legacy `X-Demo-User` header is no longer accepted; `/auth/me` rejects it with 401.

## API documentation

The API is documented with OpenAPI 3.0.3. The documentation routes are public and are mounted before `currentUser`, so they do not need a login.

- Swagger UI: http://localhost:3001/api/v1/docs/
- OpenAPI JSON: http://localhost:3001/api/v1/openapi.json

The same documentation routes are live at the deployment:

- Swagger UI: https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/docs/
- OpenAPI JSON: https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/openapi.json

### Authorizing in Swagger UI

1. Log in with `POST /api/v1/auth/login` using a local seeded account, or the Render-created administrator in production.
2. Copy the `token` from the response.
3. Click **Authorize** in Swagger UI.
4. Paste the token into the `bearerAuth` field and authorize.
5. For `GET /api/v1/results`, use the `hubKey` field with the value of `HUB_API_KEY` from `.env`.

Public operations declare `security: []`. Protected operations use `bearerAuth` (HTTP Bearer JWT). The Hub results operation uses `hubKey` (the `X-Hub-Key` header).

## Endpoints (Hub Contract v1.3)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Who may call it |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | Public |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | Public |
| GET | /results | Finished games, every player, and the top 3. Needs `X-Hub-Key`; optional `?since=` | Anyone with the hub key |
| POST | /auth/register | Create a PLAYER account | Public |
| POST | /auth/login | Log in and receive a JWT | Public |
| GET | /auth/me | Get the authenticated account | Any authenticated user |
| GET | /users | List all accounts | ADMIN |
| PATCH | /users/{id}/role | Change an account role | ADMIN |
| GET | /question-sets | List question sets; optional `?page=`, `?limit=`, `?sort=`, `?order=`, `?q=` | HOST (own sets) or ADMIN (all sets) |
| GET | /question-sets/{id} | Get one question set; `?include=questions` is owner-only | ADMIN or the owner |
| POST | /question-sets | Create a question set | HOST or ADMIN |
| PATCH | /question-sets/{id} | Update a question set | The owner or ADMIN |
| DELETE | /question-sets/{id} | Remove a question set | The owner or ADMIN |
| PUT | /question-sets/{id}/cover | Upload a PNG/JPEG cover, maximum 1 MB, field `cover` | The owner or ADMIN |
| GET | /question-sets/{id}/questions | List the questions and choices in a set | The owner only |
| POST | /question-sets/{id}/questions | Add a question with 2–4 choices | The owner only |
| PATCH | /question-sets/{id}/questions/{questionId} | Update a question | The owner only |
| DELETE | /question-sets/{id}/questions/{questionId} | Delete a question | The owner only |
| POST | /sessions | Create a game session | HOST or ADMIN |
| GET | /sessions/{code} | Retrieve a session by join code | Public |
| PATCH | /sessions/{code} | Start, advance, or end a session | The session host or ADMIN |
| POST | /sessions/{code}/players | Join or rejoin a session | Any authenticated user |
| GET | /sessions/{code}/players | List session players and scores | Public |
| GET | /sessions/{code}/question | Current question without `correct_index` | Public |
| POST | /sessions/{code}/answers | Submit an answer using `question_id` and `choice_id` | A seated ACTIVE player |
| GET | /sessions/{code}/leaderboard | Live shared score ranks; optional `?limit=` 1–50 | Public |

## What "completed" means in my game

A player is considered to have completed the game if their `player_status` is `'FINISHED'`. Players with any other status (e.g., `ELIMINATED`, `FORFEITED`) are considered not completed. TIMEOUT answer events do not affect completion status.

## Tables

users
question_sets
questions
choices
game_sessions
players
session_question_history
answers
penalties
exp_transactions
voucher_catalog
voucher_redemptions

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Gameplay rules

The three gameplay endpoints are listed in the main endpoint inventory above.

Scoring: +10 points for a correct answer, 0 for incorrect or timeout. Answer timing is server-controlled using `question_started_at` and the question `time_limit_seconds`. TIMEOUT answers use `choice_id = null`, elapsed time equal to the full question window, and zero points.

Completion: remaining ACTIVE players become `FINISHED` when the session ends. Eliminated and forfeited players remain unchanged. Host-ended sessions have no winner and no normal completion EXP.

Ranking: during play, equal scores share the same M3 rank. After ending, `final_rank` contains the unique persisted placement. These are separate concepts.

Known limitations: normal last-player and duration-limit ending mechanisms, repeated question cycles, bomb passing, penalties, elimination, and automatic winner selection are not implemented in this M3 scope.

## Automated tests

Run unit and API tests:

```bash
npm test
```

Run with coverage:

```bash
npm run test:coverage
```

Tests use the isolated `bomb_pass_m4_rehearsal_test` database enforced by `scripts/lib/test-db-guard.js`. `DATABASE_URL` is ignored in test mode.

### Test database (Windows PowerShell)

Local development and automated tests use different databases:

- **Local development** (`NODE_ENV=development`, the default in `.env`): the API and the `db:*` scripts use `DB_NAME` exactly as written. Set it to your game slug (for example `bomb_pass`).
- **Automated tests** (`NODE_ENV=test`): `src/config/database.js` appends `_test` to `DB_NAME` when it does not already end in `_test`, and `scripts/lib/test-db-guard.js` refuses to run unless the effective database is exactly `bomb_pass_m4_rehearsal_test`.

Override `DB_NAME` for the test run only, so your development database is not touched:

```powershell
# Development mode: uses DB_NAME from .env (for example bomb_pass).
npm run db:create
npm run db:migrate
npm run db:seed
npm run dev

# Test mode: DB_NAME=bomb_pass_m4_rehearsal becomes bomb_pass_m4_rehearsal_test.
$env:NODE_ENV = 'test'
$env:DB_NAME = 'bomb_pass_m4_rehearsal'
npm test
Remove-Item Env:NODE_ENV, Env:DB_NAME -ErrorAction SilentlyContinue
```

`tests/setup/global-setup.js` creates and rebuilds only the guarded test database: it runs `db:create`, drops the test schema, applies migrations, and loads seed data. Test mode never uses `DATABASE_URL`.

If you set `DB_NAME=bomb_pass_m4_rehearsal` permanently in `.env`, local development also uses that database, and `npm run db:reset` refuses to wipe it because `bomb_pass_m4_rehearsal` is protected by the guard.

The API documentation contract and Swagger UI are covered by `tests/api/docs.api.test.js`.
