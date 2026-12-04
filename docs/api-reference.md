# API reference: Bomb Pass API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200, 503 |
| GET | `/game-info` | Get the game card shown by the Hub | nothing | 200 |
| GET | `/results` | List finished games, every player, and the podium | X-Hub-Key | 200, 400, 401, 500 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 401, 409, 500 |
| POST | `/auth/login` | Log in and receive a JWT | nothing | 200, 400, 401, 500 |
| GET | `/auth/me` | Get the account of the token | login | 200, 401, 500 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all accounts | login | 200, 401, 403, 500 |
| PATCH | `/users/{id}/role` | Change an account role | login | 200, 400, 401, 403, 404, 409, 500 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets | login | 200, 400, 401, 403, 500 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403, 500 |
| GET | `/question-sets/{id}` | Get one question set | login | 200, 400, 401, 403, 404, 500 |
| PATCH | `/question-sets/{id}` | Update a question set | login | 200, 400, 401, 403, 404, 500 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 400, 401, 403, 404, 409, 500 |
| PUT | `/question-sets/{id}/cover` | Upload a question-set cover | login | 200, 400, 401, 403, 404, 413, 500 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List the questions in a question set | login | 200, 400, 401, 403, 404, 500 |
| POST | `/question-sets/{id}/questions` | Add a question to a question set | login | 201, 400, 401, 403, 404, 409, 500 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question | login | 200, 400, 401, 403, 404, 409, 500 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 400, 401, 403, 404, 409, 500 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game session | login | 201, 400, 401, 403, 404, 409, 500 |
| GET | `/sessions/{code}` | Get a session by join code | nothing | 200, 400, 401, 404, 500 |
| PATCH | `/sessions/{code}` | Start, advance, or end a session | login | 200, 400, 401, 403, 404, 409, 500 |
| GET | `/sessions/{code}/players` | List the players in a session | nothing | 200, 400, 401, 404, 500 |
| POST | `/sessions/{code}/players` | Join or rejoin a session | login | 200, 201, 400, 401, 404, 409, 500 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/question` | Get the current question without the correct answer | nothing | 200, 400, 401, 404, 409, 500 |
| POST | `/sessions/{code}/answers` | Submit an answer to the current question | login | 201, 400, 401, 403, 404, 409, 500 |
| GET | `/sessions/{code}/leaderboard` | Get the live leaderboard | nothing | 200, 400, 401, 404, 500 |
