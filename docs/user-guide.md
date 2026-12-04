# User guide: Bomb Pass API

Bomb Pass is a multiplayer multiple-choice quiz. This build implements registration and login, question-set authoring, game sessions, live scoring, and a finished-game results feed. It does **not** implement a bomb holder, bomb countdown, penalties, elimination, repeated question cycles, or automatic game ending. The rules in this guide describe the behavior the API actually enforces.

## Base URL and documentation

Paths in this guide are relative to the API base URL.

| Environment | Base URL |
|---|---|
| Production | `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1` |
| Local | `http://localhost:3001/api/v1` |

Swagger UI is available at `/docs/`, and the OpenAPI JSON is at `/openapi.json`. For example:

- Production Swagger: `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/docs/`
- Local Swagger: `http://localhost:3001/api/v1/docs/`

Use **Authorize** in Swagger UI for `bearerAuth` after logging in. The Library Game Hub uses the separate `hubKey` authorization for `GET /results`.

## Players

### 1. Create an account

Send `POST /auth/register` with a JSON body:

```json
{
  "school_id": "2026-1001",
  "full_name": "Maya Santos",
  "email": "maya.santos@example.com",
  "password": "ExamplePass2026"
}
```

Fields and rules:

| Field | Rule |
|---|---|
| `school_id` | Required string matching `NNNN-NNNN` |
| `full_name` | Required string, 1–120 characters |
| `email` | Required valid email address, maximum 254 characters |
| `password` | 8–72 characters, with at least one letter and one number |

The response is `201 Created`:

```json
{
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

Registration always creates a `PLAYER` account. A `role` field in the request body is ignored; it does not promote the account. An administrator must change the role later with `PATCH /users/{id}/role`.

Common errors:

- `400 VALIDATION_FAILED`: a field is missing or malformed. The response includes a `details` array with the field name and message.
- `409 SCHOOL_ID_TAKEN`: that school ID is already registered.
- `409 EMAIL_TAKEN`: that email address is already registered.

### 2. Log in and keep the token

Send `POST /auth/login`:

```json
{
  "school_id": "2026-1001",
  "password": "ExamplePass2026"
}
```

A successful login returns `200 OK`:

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
Authorization: Bearer <jwt>
```

The token expires after one hour by default. The `expires_in` value reflects the configured lifetime. There is **no refresh-token endpoint and no logout endpoint**; log in again when the token expires.

Use `GET /auth/me` to read the account for the current token. The response is `{ "user": { ... } }`.

Authentication errors:

- `401 INVALID_CREDENTIALS`: the school ID or password is wrong.
- `401 AUTH_REQUIRED`: no Bearer token was sent where authentication is required.
- `401 INVALID_TOKEN`: the token is malformed, expired, or belongs to an account that no longer exists.

If a request returns `401`, clear the stored token and return to the login screen.

### 3. Join or rejoin a game

A host shares a six-digit session code. Send `POST /sessions/{code}/players` with a nickname:

```json
{
  "nickname": "Maya"
}
```

Nicknames must be 2–24 characters and are unique only within that session.

A new seat returns `201 Created`:

```json
{
  "player_id": 55,
  "nickname": "Maya",
  "score": 0,
  "rejoined": false,
  "session": {
    "code": "482913",
    "status": "waiting",
    "current_cycle_number": 1,
    "current_question_id": null
  }
}
```

If the authenticated account already has a seat in that session, the server reuses it and returns `200 OK` with `rejoined: true` and the current score. Rejoining is not a new join; it is not subject to the waiting-only rule, so an existing seat can be retrieved after the game has started.

Join rules:

- A **new** seat is accepted only while the session is `waiting`.
- A session holds at most 15 players.
- The host needs at least 3 players to start.
- A player cannot create a new seat in another game while already seated in a `playing` session.
- A duplicate nickname in the same session returns `409 NICKNAME_TAKEN`.
- A full session returns `409 SESSION_FULL`.
- A session that has already started returns `409 SESSION_NOT_JOINABLE` for new seats.
- An ended session returns `409 SESSION_ENDED` for new seats.
- Being seated in another playing game returns `409 ALREADY_IN_GAME`.
- An unknown code returns `404 SESSION_NOT_FOUND`.

### 4. Answer questions

While the session is `playing`, poll `GET /sessions/{code}/question` for the current question:

```json
{
  "question": {
    "question_id": 10,
    "text": "Which planet is known as the Red Planet?",
    "type": "multiple_choice",
    "time_limit_seconds": 15,
    "choices": [
      { "choice_id": 41, "choice_index": 0, "text": "Venus" },
      { "choice_id": 42, "choice_index": 1, "text": "Mars" },
      { "choice_id": 43, "choice_index": 2, "text": "Jupiter" },
      { "choice_id": 44, "choice_index": 3, "text": "Mercury" }
    ]
  }
}
```

The current-question response never includes `correct_index`. It also does not include a question start time or expiry time. If you need a synchronized countdown, read `question_started_at` from `GET /sessions/{code}` and add the question’s `time_limit_seconds`. The session field `question_expires_at` is not populated by this implementation.

Submit an answer with `POST /sessions/{code}/answers`:

```json
{
  "question_id": 10,
  "choice_id": 42
}
```

A successful submission returns `201 Created`:

```json
{
  "answer": {
    "answer_id": 901,
    "question_id": 10,
    "choice_id": 42,
    "answer_status": "CORRECT",
    "elapsed_ms": 4200,
    "submitted_at": "2026-12-01T09:31:04.200Z"
  }
}
```

Scoring rules:

- A correct answer adds **10 points**.
- An incorrect answer adds **0 points**.
- A timeout adds **0 points**.
- Speed does **not** change the score. `elapsed_ms` is recorded, but scoring is correct/incorrect only.
- When the host advances or ends the session, the server records any unanswered active-player rows as `TIMEOUT` with `choice_id: null`, `elapsed_ms` equal to the full question window, and zero points.
- A late answer after the question window closes is rejected. In the normal path the server has already recorded a `TIMEOUT` row for that player, so the response is `409 ANSWER_ALREADY_SUBMITTED`; if no active question occurrence is available, it can return `409 NO_ACTIVE_QUESTION`.

Answer restrictions:

- Only a seated player with `player_status: "ACTIVE"` may answer. Anyone else gets `403 FORBIDDEN`.
- `question_id` must be the current question. Otherwise the server returns `409 NOT_CURRENT_QUESTION`.
- `choice_id` must belong to the current question. Otherwise the server returns `400 INVALID_CHOICE`.
- A player may submit only one answer per question. A duplicate returns `409 ANSWER_ALREADY_SUBMITTED`.
- The session must be `playing` and have an active question. Otherwise the server returns `409 SESSION_NOT_PLAYING`, `409 SESSION_ENDED`, or `409 NO_ACTIVE_QUESTION`.

There is **no player answer-history endpoint and no per-player result endpoint**. The answer response is the only per-answer payload a player receives.

### 5. Track progress and completion

Use these read endpoints:

| Endpoint | What it returns |
|---|---|
| `GET /sessions/{code}` | The session row: `status`, `current_position`, `current_question_id`, `question_started_at`, `started_at`, `ended_at`, `session_end_reason`, and other session fields |
| `GET /sessions/{code}/leaderboard?limit=10` | `rank`, `nickname`, `score`, `player_status`, and `final_rank` for the top rows |
| `GET /sessions/{code}/players` | Only `nickname` and `score` for every player |

The leaderboard limit is 1–50 and defaults to 10. It is not page-based pagination.

Rank behavior:

- `rank` is the live shared-score rank. Players on the same score share a rank.
- `final_rank` is `null` until the host ends the session. After the end, use `final_rank` for the final placement.
- `final_rank` is a unique placement; `rank` can still be shared by equal scores.
- `player_status` is `JOINED` before the host starts, `ACTIVE` while playing, and `FINISHED` after a playing session is ended. The schema also defines `ELIMINATED` and `FORFEITED`, but this build does not produce those states.

Completion rules:

- A player has completed the game when `player_status` is `FINISHED`.
- When the host ends a session that is `playing`, every `ACTIVE` player becomes `FINISHED` and receives a `final_rank`.
- If the host ends a session while it is still `waiting`, players remain `JOINED`. They are **not** completed, even though the session is `ended` and final ranks are assigned.
- A host-ended session has `session_end_reason: "host_ended"` and `winner_player_id: null`. There is no automatic winner selection.

## Hosts

Host actions require a `HOST` or `ADMIN` account. A `HOST` works with their own question sets and sessions; an `ADMIN` can work with any set and any session.

### 1. Create and manage question sets

Create a set with `POST /question-sets`:

```json
{
  "title": "Science Round 1",
  "description": "A practice set for the Bomb Pass demo.",
  "subject": "Science",
  "grade_level": "Grade 8"
}
```

Rules:

| Field | Rule |
|---|---|
| `title` | Required, maximum 120 characters |
| `description` | Optional string |
| `subject` | Optional string, maximum 80 characters |
| `grade_level` | Optional string, maximum 40 characters |

The response is `201 Created` with `{ "question_set": { ... } }`. The owner is always the authenticated caller; `owner_user_id` is not accepted from the request body.

List sets with `GET /question-sets`:

```http
GET /question-sets?page=1&limit=10&sort=question_set_id&order=asc&q=science
```

- A `HOST` sees only their own sets; an `ADMIN` sees every set.
- `page` defaults to `1` and must be at least `1`.
- `limit` defaults to `10` and must be 1–50.
- `sort` is one of `question_set_id`, `title`, `subject`, or `grade_level`.
- `order` is `asc` or `desc`.
- `q` searches title, description, subject, and grade level.
- The response is `{ "data": [...], "meta": { "page", "limit", "total", "pages" } }`.

Read one set with `GET /question-sets/{id}`. Add `?include=questions` to include questions and choices. You can also use `GET /question-sets/{id}/questions`.

**Nested questions and choices are owner-only, including for `ADMIN` accounts.** An admin can read and change a set’s metadata and cover, but cannot read or edit another owner’s questions or choices. A non-owner gets `403 FORBIDDEN`.

Add a question with `POST /question-sets/{id}/questions`:

```json
{
  "text": "Which planet is known as the Red Planet?",
  "type": "multiple_choice",
  "choices": ["Venus", "Mars", "Jupiter", "Mercury"],
  "correct_index": 1,
  "time_limit_seconds": 15
}
```

Rules:

- `type` is `multiple_choice` or `true_false`; it defaults to `multiple_choice`.
- `multiple_choice` requires 2–4 choices.
- `true_false` requires exactly 2 choices.
- Each choice must be a non-empty string of at most 120 characters.
- `correct_index` is a zero-based index into the supplied choices.
- `time_limit_seconds` is 5–30 and defaults to 15.

The response is `201 Created` with `{ "question": { ... } }`.

Update a question with `PATCH /question-sets/{id}/questions/{questionId}`. If `choices` is supplied, the server replaces the entire choice list and assigns new zero-based `choice_index` values in array order. Delete a question with `DELETE /question-sets/{id}/questions/{questionId}`.

Questions play in creation order, which is `question_id` order. There is no question-reorder endpoint. Choices follow the order of the `choices` array.

Update set metadata with `PATCH /question-sets/{id}`. Delete a set with `DELETE /question-sets/{id}`. A set that is already referenced by any session cannot be deleted; the database rejects it and the API returns `409 CONFLICT`.

**Question-set freezing:** after any game session references a set, its questions and choices are frozen. Creating, updating, or deleting a question or choice returns `409 QUESTION_SET_FROZEN`. The set’s metadata and cover remain editable. The freeze applies even after the session ends.

Upload a cover with `PUT /question-sets/{id}/cover`:

```bash
curl -X PUT "https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/question-sets/1/cover" \
  -H "Authorization: Bearer <jwt>" \
  -F "cover=@cover.png"
```

- Send exactly one file in the multipart field `cover`.
- Only PNG or JPEG is accepted.
- The maximum size is 1 MB.
- The response is `200 OK` with `{ "question_set": { ... } }`; `cover_path` is the stored bare filename.
- To display the image, use `<origin>/uploads/covers/<cover_path>`. This is **not** under `/api/v1`.
- Covers are stored on the service’s local disk. On Render they are ephemeral and disappear after a restart or redeploy, even though the database still stores the filename.

Cover errors: `400 COVER_REQUIRED`, `400 INVALID_UPLOAD`, `400 INVALID_FILE_TYPE`, `413 FILE_TOO_LARGE`.

### 2. Create and start a session

Create a session with `POST /sessions`:

```json
{
  "question_set_id": 1,
  "duration_limit_minutes": 10,
  "bomb_time_limit_seconds": 30
}
```

Rules:

- `question_set_id` is required and must be a set the caller can read: a `HOST` may use only their own set; an `ADMIN` may use any set.
- `duration_limit_minutes` is optional, 5–15, default 10.
- `bomb_time_limit_seconds` is optional, 20–60, default 30.
- The response is `201 Created` with `{ "session": { ... } }` and a six-digit `join_code` with no leading zero.
- The session starts in `waiting`.

**`duration_limit_minutes` and `bomb_time_limit_seconds` are stored configuration values. They are not functioning gameplay timers in this build.** The duration limit does not end the game, and the bomb time limit does not create a bomb countdown.

Share the `join_code` with players. A session accepts at most 15 players and needs at least 3 players to start.

Start the session with `PATCH /sessions/{code}`:

```json
{
  "status": "playing"
}
```

Only the session’s host or an `ADMIN` may change it. Start errors:

- `409 QUESTION_SET_EMPTY`: the set has no questions.
- `409 NOT_ENOUGH_PLAYERS`: fewer than 3 players have joined.
- `409 REDUNDANT_STATUS`: the session is already `playing`.
- `409 INVALID_TRANSITION`: the requested status change is not allowed.
- `403 FORBIDDEN`: the caller is not the session host or an admin.

There is no ready-up state. Joined players count toward the minimum; they do not need to mark themselves ready.

### 3. Run and end the game

Advance to the next question with `PATCH /sessions/{code}`:

```json
{
  "current_position": 2
}
```

Behavior:

- The position must be exactly the next position. Skipping ahead returns `409 NOT_NEXT_QUESTION`.
- Advancing past the last question returns `409 NO_MORE_QUESTIONS`.
- The session must be `playing`; otherwise the server returns `409 SESSION_NOT_PLAYING` or `409 SESSION_ENDED`.
- If the answer window is still open and not every `ACTIVE` player has answered, the server returns `409 ANSWER_WINDOW_OPEN`. If all active players have answered, the host may advance before the timer expires.
- There is **no endpoint that reports how many players have answered**. The practical host pattern is to wait out `time_limit_seconds` or retry the advance after the window closes.
- The server does not advance automatically. The host must send each `current_position`.

End the session with `PATCH /sessions/{code}`:

```json
{
  "status": "ended"
}
```

When a `playing` session ends:

- Every `ACTIVE` player becomes `FINISHED`.
- The server records `finished_at` and a unique `final_rank` for each player.
- `session_end_reason` becomes `"host_ended"`.
- `winner_player_id` remains `null`.
- `ended_at` is set.

When a `waiting` session is ended:

- Players remain `JOINED`.
- They are not completed.
- Final ranks are still assigned, but `/results` reports them as `completed: false` with `rank: null`.
- `session_end_reason` is still `"host_ended"`.

The host must explicitly end the game. There is no duration-based automatic ending, no last-player-standing ending, and no automatic winner.

## Admins

### First administrator on a new server

Production uses the Render environment variables `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD`. Set both in the Render dashboard before the first deploy.

The `start:render` command runs the migrations, then `scripts/create-admin.js`, then the API server. The bootstrap:

- Requires `ADMIN_PASSWORD` to be at least 12 characters.
- Creates the account only if `ADMIN_SCHOOL_ID` does not already exist.
- Uses `User.findOrCreate`, so later starts leave an existing account unchanged.
- Uses `full_name: "Library Administrator"` and a synthetic email for the created account.
- Skips quietly if either variable is missing; the API still starts.

Because the bootstrap uses `findOrCreate`, **changing `ADMIN_PASSWORD` in Render later does not reset the existing administrator password**. The bootstrap only creates a missing account; it does not update one. There is no password-reset endpoint.

The bootstrap enforces only the 12-character minimum. It does not apply the registration rule that requires a letter and a number.

Local development is different: `npm run db:seed` creates local demo accounts, including a development admin. Production does **not** run `db:seed` or `db:reset`. Do not use local demo credentials in production.

### Manage accounts and roles

Both endpoints require an `ADMIN` token.

| Endpoint | Behavior |
|---|---|
| `GET /users` | Returns every account ordered by `user_id`. The response is `{ "users": [...] }`. There is no pagination, search, or filter. |
| `PATCH /users/{id}/role` | Changes an account role. Body: `{ "role": "PLAYER" }`, `{ "role": "HOST" }`, or `{ "role": "ADMIN" }`. Returns `{ "user": { ... } }`. |

An admin cannot change their own role. The API returns `409 SELF_ROLE_CHANGE`.

Role changes take effect on the target account’s next request because the authenticated account is reloaded from the database.

There is no endpoint to create, delete, deactivate, or reset the password of an account. There is also no endpoint to change a name or email.

### What an admin can do across owners

- Read any question set’s metadata.
- Update any question set’s metadata, or delete a set that is not referenced by a session.
- Upload a cover for any question set.
- Create a session from any question set.
- Start, advance, or end any session.
- List users and change roles.

**Restriction:** an admin still cannot read or edit another owner’s nested questions or choices. `GET /question-sets/{id}?include=questions`, `GET /question-sets/{id}/questions`, and all nested question create/update/delete routes are owner-only, even for `ADMIN`.

## The Library Game Hub

`GET /results` is the Hub Contract endpoint. It is **not public** and does **not** use a Bearer token. Send the hub key in a header:

```http
X-Hub-Key: <HUB_API_KEY>
```

A missing or wrong key returns `401 HUB_KEY_REQUIRED`. Do not confuse this with `Authorization: Bearer <token>`.

Optional filtering:

```http
GET /results?since=2026-10-20T00:00:00Z
```

`since` is an ISO 8601 date-time. Only games whose `ended_at` is after that instant are returned. An invalid date returns `400 INVALID_SINCE`.

Example response:

```json
{
  "game": "bomb-pass",
  "developer": "dvlDweller",
  "generated_at": "2026-12-04T10:00:00.000Z",
  "results": [
    {
      "session_code": "482913",
      "started_at": "2026-12-01T09:31:00.000Z",
      "ended_at": "2026-12-01T09:45:00.000Z",
      "players": [
        {
          "school_id": "2026-1001",
          "nickname": "Maya",
          "score": 30,
          "completed": true,
          "rank": 1
        },
        {
          "school_id": "2026-1002",
          "nickname": "Leo",
          "score": 20,
          "completed": true,
          "rank": 2
        },
        {
          "school_id": "2026-1003",
          "nickname": "Ana",
          "score": 10,
          "completed": false,
          "rank": null
        }
      ],
      "podium": [
        {
          "rank": 1,
          "school_id": "2026-1001",
          "nickname": "Maya",
          "score": 30
        },
        {
          "rank": 2,
          "school_id": "2026-1002",
          "nickname": "Leo",
          "score": 20
        }
      ]
    }
  ]
}
```

Rules:

- Only sessions with `status: "ended"` are included.
- Each game lists every player with `school_id`, `nickname`, `score`, `completed`, and `rank`.
- `completed` is `true` only when the player’s final `player_status` is `FINISHED`. A player who remains `JOINED`, `ELIMINATED`, or `FORFEITED` is not completed.
- `rank` is a shared score rank. Players on the same score share a rank. A player with `completed: false` gets `rank: null`.
- `podium` contains the players whose shared rank is 1, 2, or 3. Incomplete players are excluded.
- Results are ordered oldest-ended first.
- There is no pagination, `limit`, or offset. The full result set is returned.
- A game that the host never ends never appears in `/results`.
- Local URL: `http://localhost:3001/api/v1/results`

## When something goes wrong

Every API error has the same top-level shape:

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

`details` is present when a validator reports one or more field problems. It contains `field` and `message` entries. Other errors usually contain only `code` and `message`.

| Status | Likely codes | Practical recovery |
|---|---|---|
| `400` | `VALIDATION_FAILED`, `INVALID_JSON`, `INVALID_CHOICE`, `INVALID_SINCE`, `INVALID_FILE_TYPE`, `INVALID_UPLOAD`, `COVER_REQUIRED` | Fix the request. Show the first `details[].message` when present. For an answer, choose a `choice_id` from the current question. For a cover, send one PNG/JPEG file of at most 1 MB in the `cover` field. |
| `401` | `AUTH_REQUIRED`, `INVALID_TOKEN`, `INVALID_CREDENTIALS`, `HUB_KEY_REQUIRED` | Missing or expired token: log in again and retry. Wrong login: re-enter the school ID and password. Hub key: only the Library Game Hub should call `/results`, using `HUB_API_KEY`. |
| `403` | `FORBIDDEN` | The account lacks the required role, does not own the set, is not the session host, or is not a seated `ACTIVE` player. Do not retry the same request without changing the account or state. |
| `404` | `SESSION_NOT_FOUND`, `QUESTION_SET_NOT_FOUND`, `QUESTION_NOT_FOUND`, `USER_NOT_FOUND`, `NOT_FOUND` | Check the session code, set ID, question ID, or user ID. An unknown route also returns `404 NOT_FOUND`. |
| `409` | `NICKNAME_TAKEN`, `SESSION_FULL`, `SESSION_NOT_JOINABLE`, `SESSION_ENDED`, `ALREADY_IN_GAME`, `NOT_ENOUGH_PLAYERS`, `QUESTION_SET_EMPTY`, `NO_MORE_QUESTIONS`, `NOT_NEXT_QUESTION`, `ANSWER_WINDOW_OPEN`, `ANSWER_ALREADY_SUBMITTED`, `NO_ACTIVE_QUESTION`, `NOT_CURRENT_QUESTION`, `QUESTION_SET_FROZEN`, `REDUNDANT_STATUS`, `INVALID_TRANSITION`, `SESSION_CODE_UNAVAILABLE`, `SELF_ROLE_CHANGE`, `CONFLICT` | Refresh the session and leaderboard, then retry only when the state has changed. `NICKNAME_TAKEN`: choose another nickname. `SESSION_FULL`: join another game. `ALREADY_IN_GAME`: finish the current game. `NOT_NEXT_QUESTION`: advance to the actual next position. `ANSWER_WINDOW_OPEN`: wait for the window or for all active players to answer. `QUESTION_SET_FROZEN`: create a new set. `SELF_ROLE_CHANGE`: ask another admin. |
| `413` | `FILE_TOO_LARGE` | Use a cover image of at most 1 MB. |
| `500` | `INTERNAL_ERROR` | The server hit an unexpected problem. Show a generic message and try again later or contact the host/admin. |

Additional notes:

- A malformed JSON body returns `400 INVALID_JSON`.
- An unknown route returns `404 NOT_FOUND` with a message naming the method and URL.
- `409 CONFLICT` is the generic fallback for an unlisted database constraint, such as deleting a question set that is referenced by a session.
- Content endpoints can also return `400 INVALID_QUESTION_TYPE`, `400 INVALID_CHOICES`, `400 INVALID_CHOICE_COUNT`, `400 INVALID_CHOICE_TEXT`, or `400 INVALID_CORRECT_INDEX` when a service-level question check fails.
- `409 SESSION_CODE_UNAVAILABLE` means the server could not allocate a unique join code; retrying `POST /sessions` is reasonable.

## What this build does not implement

The following are **not** available through the API and must not be presented as working features:

- Bomb passing, a bomb holder, a bomb countdown, or automatic bomb expiration.
- Penalties, elimination, or forfeiture.
- Repeated question cycles. `current_cycle_number` remains `1`.
- Duration-based automatic ending or last-player-standing ending.
- Automatic winner selection. `winner_player_id` remains `null` when the host ends a session.
- Automatic question advancement or automatic session ending.
- Player answer-history or per-player result endpoints.
- Player session discovery or game history. Players need the session code.
- Leave, forfeit, or kick-player endpoints.
- Logout, refresh-token, password-reset, or account-deletion endpoints.
- EXP or voucher endpoints.
- Admin account creation, deletion, or profile editing.
- Question reordering. Questions play in creation/ID order.
- A readiness endpoint or an answer-count endpoint for hosts.
- Durable cover storage on Render. Covers may disappear after a restart or redeploy.
