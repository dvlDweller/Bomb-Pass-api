# Bomb Pass API

[![CS 313 check](https://github.com/dvlDweller/Bomb-Pass-api/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/dvlDweller/Bomb-Pass-api/actions/workflows/check.yml)

Backend API for **Bomb Pass**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Karl Abraham M. Saboco (dvlDweller), BSCS 3-2
- Group and game concept: Bomb Pass Team (Group 7, BSCS 3-2)

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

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

## Demo accounts

Local/development only. Do not use these credentials in production.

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

### Authorizing in Swagger UI

1. Log in with `POST /api/v1/auth/login` using a seeded account.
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

Tests use an isolated `<DB_NAME>_test` database. `DATABASE_URL` is ignored in test mode.

The API documentation contract and Swagger UI are covered by `tests/api/docs.api.test.js`.
