# SE2 handoff: building the Bomb Pass frontend

This handoff describes the API as it is implemented in this repository. Bomb Pass is a multiplayer multiple-choice quiz. The backend does not implement a bomb holder, bomb countdown, penalties, elimination, repeated question cycles, or automatic game ending, so the frontend should not build controls for those features.

## Connection

| Item | Value |
|---|---|
| Production API | `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1` |
| Local API | `http://localhost:3001/api/v1` |
| Production Swagger UI | `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/docs/` |
| Local Swagger UI | `http://localhost:3001/api/v1/docs/` |
| Production OpenAPI JSON | `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/openapi.json` |
| Local OpenAPI JSON | `http://localhost:3001/api/v1/openapi.json` |
| Contract | Hub Contract v1.3; OpenAPI 3.0.3; 26 documented operations; source `src/docs/openapi.yaml` |

All paths in this document are relative to the base URL unless a full URL is shown.

## CORS

`CORS_ORIGINS` is an **exact comma-separated browser-origin allow-list**. The API compares origins as strings; it does not use wildcards.

Example for a local Vite app and a deployed Vercel frontend:

```text
CORS_ORIGINS=http://localhost:5173,https://bomb-pass-se2.vercel.app
```

Rules:

- Include the scheme, host, and port exactly as the browser sends them.
- Do not add a trailing slash to an origin.
- Do not use `*` or partial wildcards.
- Do not add the API’s own Render origin. Swagger UI is same-origin and does not need CORS.
- `CORS_ORIGINS` is required at startup. An empty value prevents the API from starting.
- The frontend origin must be configured in the Render environment **before** the browser app can call the API successfully.
- Restart or redeploy the service after changing the value, because the environment is read at startup.
- CORS is not authentication. An unapproved origin may still send a request, but the browser blocks the response because no `Access-Control-Allow-Origin` header is returned.

## Authentication

Log in with `POST /auth/login`:

```json
{
  "school_id": "2026-1001",
  "password": "ExamplePass2026"
}
```

A successful response is `200 OK`:

```json
{
  "token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": "1h",
  "user": {
    "user_id": 7,
    "school_id": "2026-1001",
    "full_name": "Maya Santos",
    "email": "maya.santos@example.com",
    "role": "PLAYER",
    "created_at": "2026-12-01T09:15:00.000Z"
  }
}
```

Send the token on protected requests:

```http
Authorization: Bearer <token>
```

Use `GET /auth/me` to restore the current account; it returns `{ "user": { ... } }`.

Authentication rules:

- The token expires after one hour by default. `expires_in` reflects the configured lifetime.
- Keep the token in memory or in `sessionStorage`; do not put it in a URL.
- Authentication uses Bearer tokens only. There are **no cookies**, **no CSRF token**, **no refresh token**, and **no logout endpoint**.
- On `401 AUTH_REQUIRED` or `401 INVALID_TOKEN`, clear the stored token and return to the login screen.
- On `401 INVALID_CREDENTIALS`, show a login error; the school ID or password is wrong.
- The role is reloaded from the database on every protected request, so a role change takes effect on the target user’s next request.

Authorization summary:

| Access level | Operations |
|---|---|
| Public | `GET /health`, `GET /game-info`, `GET /docs/`, `GET /openapi.json`, `POST /auth/register`, `POST /auth/login`, `GET /sessions/{code}`, `GET /sessions/{code}/players`, `GET /sessions/{code}/question`, `GET /sessions/{code}/leaderboard` |
| Hub key only | `GET /results` with `X-Hub-Key` |
| Any authenticated account | `GET /auth/me`, `POST /sessions/{code}/players`, `POST /sessions/{code}/answers` (only if seated `ACTIVE`) |
| `HOST` or `ADMIN` | All `/question-sets` routes; `POST /sessions`; `PATCH /sessions/{code}` (the caller must be the session host or an `ADMIN`) |
| `ADMIN` only | `GET /users`; `PATCH /users/{id}/role` |

Nested questions and choices are **owner-only**, even for `ADMIN`. An admin can manage a set’s metadata and cover but cannot read or edit another owner’s nested question content.

## First request

The API runs on Render’s free plan. A free web service sleeps after inactivity, and the first request after a sleep can take about a minute while it wakes.

Recommended client behavior:

- On app boot, call `GET /health` and show a loading state.
- If the request is slow, do not assume failure immediately; allow a generous timeout and offer a retry.
- `GET /health` returns `200` with `status: "ok"` when the API and database are available, and `503` with `status: "degraded"` when the database is down.
- `GET /game-info` is a lightweight way to load the game name, team, developer, description, player limits, and version after the service is awake.

## Cover images

A question set’s `cover_path` is a **bare filename**, for example:

```json
{
  "cover_path": "set-1-2f7c9a4e-1c3d-4f0a-9a4b-8f1d2c3e4a5b.png"
}
```

Display it at:

```text
<origin>/uploads/covers/<cover_path>
```

For example:

```text
https://bomb-pass-api-dvldweller-d9be.onrender.com/uploads/covers/set-1-2f7c9a4e-1c3d-4f0a-9a4b-8f1d2c3e4a5b.png
```

The upload endpoint is `PUT /api/v1/question-sets/{id}/cover`, but the static image URL is **not** under `/api/v1`. Upload with `multipart/form-data` and the field name `cover`. Only PNG and JPEG are accepted, with a maximum size of 1 MB.

On Render, uploaded covers are stored on the service’s local disk and are ephemeral. They can disappear after a restart or redeploy even though the database still stores the filename. Do not treat cover storage as durable.

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| App bootstrap / landing | `GET /health`, `GET /game-info`, link to `/docs/` |
| Register | `POST /auth/register` |
| Login | `POST /auth/login`; use `GET /auth/me` to restore the account |
| Player join / lobby | `GET /sessions/{code}`, `POST /sessions/{code}/players`, `GET /sessions/{code}/players`; poll `GET /sessions/{code}` for the start state |
| Player game | `GET /sessions/{code}/question`, `POST /sessions/{code}/answers`, `GET /sessions/{code}`, `GET /sessions/{code}/leaderboard` |
| Player results | `GET /sessions/{code}`, `GET /sessions/{code}/leaderboard`; use `player_status` and `final_rank`. There is no per-player results endpoint. |
| Host content library | `GET /question-sets`, `POST /question-sets`, `GET/PATCH/DELETE /question-sets/{id}`, `GET /question-sets/{id}?include=questions`, `GET/POST/PATCH/DELETE /question-sets/{id}/questions...`, `PUT /question-sets/{id}/cover` |
| Host game control | `POST /sessions`, `PATCH /sessions/{code}`, `GET /sessions/{code}`, `GET /sessions/{code}/players`, `GET /sessions/{code}/leaderboard` |
| Admin accounts | `GET /users`, `PATCH /users/{id}/role` |
| Library Hub only | `GET /results` with `X-Hub-Key`, optional `?since=`; local URL `http://localhost:3001/api/v1/results` |
| API documentation | `GET /docs/`, `GET /openapi.json` |

Session start, advance, and end all use **`PATCH /sessions/{code}`** with different request bodies:

```json
{ "status": "playing" }
```

```json
{ "current_position": 2 }
```

```json
{ "status": "ended" }
```

There are no separate `/start`, `/advance`, or `/end` endpoints.

**Do not call `GET /results` from a public browser frontend with an exposed `HUB_API_KEY`.** Only a trusted server-side Library Hub integration should use that key. Player and host result screens should use the session leaderboard instead.

## Request and response conventions

### Content types and headers

- Send and receive JSON for all endpoints except `PUT /question-sets/{id}/cover`.
- The cover upload is `multipart/form-data` with the field `cover`.
- Protected requests use `Authorization: Bearer <token>`.
- `GET /results` uses `X-Hub-Key: <HUB_API_KEY>`.
- No cookies or CSRF headers are used.

### Success response shapes

The API does not use one universal success envelope. Common shapes:

| Operation | Response shape |
|---|---|
| Register | `{ "user": { ... } }` |
| Login | Top-level `token`, `token_type`, `expires_in`, `user` |
| Current account | `{ "user": { ... } }` |
| Create/get/update session | `{ "session": { ... } }` |
| Join or rejoin | Flat `player_id`, `nickname`, `score`, `rejoined`, plus nested `session` |
| Current question | `{ "question": { ... } }` |
| Submit answer | `{ "answer": { ... } }` |
| Question-set list | `{ "data": [...], "meta": { "page", "limit", "total", "pages" } }` |
| Question-set single/create/update/cover | `{ "question_set": { ... } }` |
| Question list | `{ "questions": [...] }` |
| Question create/update | `{ "question": { ... } }` |
| Session players | `{ "players": [...] }` |
| Leaderboard | `{ "leaderboard": [...] }` |
| Users | `{ "users": [...] }` |
| Results | `{ "game", "developer", "generated_at", "results": [...] }` |
| Health / game info | Flat objects |
| Delete | `204 No Content` with no body |

### Status codes

| Status | Meaning |
|---|---|
| `200` | Read, login, update, rejoin, or cover upload succeeded |
| `201` | Account, question set, question, session, new player seat, or answer created |
| `204` | Resource deleted |
| `400` | Validation, malformed JSON, invalid choice, invalid date, or invalid upload |
| `401` | Missing/invalid credentials or token; missing/wrong hub key |
| `403` | Role, ownership, or active-player restriction |
| `404` | Missing resource or unknown route |
| `409` | State conflict, duplicate, capacity, frozen set, or invalid transition |
| `413` | Upload exceeds 1 MB |
| `500` | Unexpected server error |

### IDs, enums, and timestamps

- Numeric IDs are JSON numbers: `user_id`, `session_id`, `question_set_id`, `question_id`, `choice_id`, `player_id`.
- `school_id` is a string in `NNNN-NNNN` format.
- `join_code` and `session_code` are six-digit strings with no leading zero.
- Session status: `waiting`, `playing`, `ended`.
- Player status: `JOINED`, `ACTIVE`, `FINISHED`. The schema also defines `ELIMINATED` and `FORFEITED`, but this build does not produce them.
- Question type: `multiple_choice` or `true_false`.
- Answer status: `CORRECT`, `INCORRECT`, or `TIMEOUT`. A normal answer response contains `CORRECT` or `INCORRECT`; timeout rows are stored server-side.
- Timestamps are ISO 8601 UTC strings, for example `2026-12-01T09:31:00.000Z`.

### Error detection

Detect errors from the HTTP status and the top-level `error` key:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "nickname must be between 2 and 24 characters",
    "details": [
      {
        "field": "nickname",
        "message": "nickname must be between 2 and 24 characters"
      }
    ]
  }
}
```

`details` is present when a validator reports field problems. Treat `code` as the programmatic identifier and `message` as display text.

### Stale tokens on public routes

The session read routes are public when no `Authorization` header is sent. However, `/sessions/...` is mounted after the `currentUser` middleware. If the client attaches an invalid or expired Bearer token, the middleware returns `401 INVALID_TOKEN` before the public handler runs. Clearing stale tokens on any `401` avoids this trap.

## Pagination

Only `GET /question-sets` uses page-based pagination.

| Parameter | Rule |
|---|---|
| `page` | Default `1`; minimum `1` |
| `limit` | Default `10`; range `1–50` |
| `sort` | `question_set_id`, `title`, `subject`, or `grade_level` |
| `order` | `asc` or `desc` |
| `q` | Searches title, description, subject, and grade level |

Response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "pages": 0
  }
}
```

`meta.pages` is `Math.ceil(total / limit)`.

The leaderboard supports only `?limit=1–50` with a default of `10`. It is **not** page-based pagination. `GET /users`, `GET /sessions/{code}/players`, and `GET /results` are not paginated. Do not build page controls for them.

## Known limits and prioritized backlog

### P0 — required core frontend integration

| Item | What the frontend must handle |
|---|---|
| Authentication and token lifecycle | Register, login, `GET /auth/me`, Bearer header, one-hour expiry, 401 re-login. There is no refresh or logout endpoint. |
| Join/rejoin and lobby | Enter a six-digit code, join with a nickname, handle `201` versus `200`, `rejoined`, waiting-only new joins, 3–15 players, and poll the session for start. |
| Gameplay and answer submission | Fetch the current question, count down from `time_limit_seconds` or `question_started_at`, submit an answer, and handle duplicate, expired, wrong-question, and not-active errors. |
| Host game control | Create a session, start with at least 3 players, advance exactly one position, and end explicitly. There is no automatic advance or automatic end and no answer-count endpoint. |
| Results and final ranking | After the end, use leaderboard `final_rank` and `player_status`. There is no per-player results endpoint. |

### P1 — secondary integration

| Item | What the frontend must handle |
|---|---|
| Content management | Question sets, questions, choices, and covers. Questions play in creation/ID order; there is no reorder endpoint. Nested content is owner-only. |
| Admin account management | `GET /users` and `PATCH /users/{id}/role` only. There is no account create/delete or password reset. |
| Error handling | Map `code` to user-facing messages; show `details` for validation errors; refresh state on `409` rather than blindly retrying. |
| CORS and deployment behavior | Configure the exact frontend origin in Render, redeploy, and handle the free-service cold start. Covers are ephemeral. |

### P2 — backend capabilities not implemented

These are **backend limitations**, not frontend tasks that can be completed with the existing API.

| Limitation | Consequence |
|---|---|
| Real-time updates | No WebSocket or SSE. Poll the session, question, players, and leaderboard. |
| Session history and player-game discovery | There is no session list or “my games” endpoint. Players need the session code. |
| Leave, forfeit, and kick | No endpoints exist. A player seated in a `playing` session cannot join another until the host ends it. |
| Bomb/pass/penalty/elimination features | No bomb holder, bomb countdown, bomb expiration, penalties, elimination, or forfeiture. |
| Duration/last-player/automatic-winner behavior | No duration-based ending, last-player-standing ending, repeated cycles, or automatic winner. The host must end the session. |
| Player answer history and per-player results | No endpoint exposes a player’s answers or a single-player result. |
| Durable cover storage | Render local disk is ephemeral; covers can disappear on restart or redeploy. |
| EXP/voucher UI | No EXP or voucher endpoints. |
| Pagination for users and results | `GET /users` and `GET /results` return the full collection. Use client-side filtering or virtualization if needed. |
| Account lifecycle gaps | No logout, refresh token, password reset, or account deletion endpoint. |
| Readiness and answer counts | No readiness endpoint and no endpoint that reports how many players have answered. |
| Question reordering | No reorder endpoint. Questions play in creation/ID order. |

### Specific implementation notes

- Questions play in creation order, which is `question_id` order. There is no reorder endpoint. Choices follow the `choices` array order.
- There is no readiness endpoint and no answer-count endpoint. The host should wait out `time_limit_seconds` or retry an advance after the window closes.
- `GET /sessions/{code}/players` returns only `nickname` and `score`. It does not return `player_id`, `player_status`, connection state, or readiness.
- `question_expires_at` is not set by the service. Use `question_started_at` plus the question’s `time_limit_seconds`, or run a local countdown.
- A late answer after the window closes is usually rejected as `409 ANSWER_ALREADY_SUBMITTED`, because the server reconciles a `TIMEOUT` row before checking the submission. Do not rely on a distinct late-answer code.
- `current_cycle_number` remains `1` in this implementation.
- `winner_player_id` remains `null` when a host ends a session.
- `session_end_reason` is `"host_ended"` when the host ends a session.
- `bomb_holder_player_id` and `bomb_expires_at` remain `null`.
- `duration_limit_minutes` and `bomb_time_limit_seconds` are stored configuration values, not functioning gameplay timers.
- `/results` requires the hub key and should not be called by a public browser app with an embedded key.
- Join codes are not authentication secrets. `GET /sessions/{code}`, `GET /sessions/{code}/players`, `GET /sessions/{code}/question`, and `GET /sessions/{code}/leaderboard` are public read routes.
- Join codes are unique among open sessions, not permanently. A session read returns the newest session with that code.
- Leaderboard and player-list rows do not include `player_id`. The join response is the only place the client receives its `player_id`, so plan any “my row” matching around the nickname or the join response.
- A question set freezes after any session references it. Question and choice mutations then return `409 QUESTION_SET_FROZEN`; set metadata and cover remain editable.
- Only ended sessions appear in `/results`. A game the host never ends does not appear.
- `/results` is ordered oldest-ended first and has no pagination.
- Covers are served from `<origin>/uploads/covers/<cover_path>`, not from `/api/v1`.
