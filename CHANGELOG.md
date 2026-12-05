# Changelog

All notable changes, newest first.

> **Version history:** `0.1.0` through `0.4.0` are retrospective development-milestone labels, not previously tagged or published releases. `1.0.0` is the first formal release, prepared from the completed M6 portfolio work submitted through PR #13 and its follow-up correction PR #14. PR #13 was merged into `main` as merge commit `8a33c4ebfd3d5c7998259c10ef62f3a74c1f7467`; PR #14 was merged as merge commit `1003f3a2e89109059d5125174bd2ed59d96ab9c8`. `v1.0.0` was tagged and published on December 5, 2026: https://github.com/dvlDweller/Bomb-Pass-api/releases/tag/v1.0.0

## 1.0.0 — Weeks 15–16: M5 API documentation and deployment, M6 SE1 portfolio

### Added
- OpenAPI 3.0.3 specification covering 26 API operations, with 26 unique operation IDs and 205 resolved local references.
- Public Swagger UI at `/api/v1/docs/` and OpenAPI JSON at `/api/v1/openapi.json`, mounted before `currentUser`.
- Render Blueprint for a free Node.js web service and PostgreSQL database in Singapore, including production migration and admin-bootstrap startup.
- Live smoke-test Postman collection with 50 requests and 103 `pm.test` assertions. No exported Runner report is committed, so no live pass count is claimed.
- Generated data dictionary covering all 12 application tables.
- Generated API reference for all 26 operations, produced from the OpenAPI document.
- `docs:dictionary` and `docs:api` npm scripts.
- Six system diagrams and six Mermaid source files: use case, class, sequence, activity, ERD, and architecture.

### Changed
- Completed the technical specification, user guide, and SE2 handoff for the SE1 and SE2 handover.
- Enhanced `scripts/make-data-dictionary.js` to preserve hand-written table and column descriptions when regenerating the data dictionary.
- Documented public-route authentication behavior, including `401 INVALID_TOKEN` when an invalid or expired Bearer token is supplied.
- Documented the implemented gameplay contract and explicitly listed bomb passing, functional bomb timers, penalties, elimination, forfeiture, repeated cycles, automatic advancement, automatic ending, duration-based ending, last-player ending, and automatic winner selection as not implemented.

### Fixed
- Corrected the Mermaid sequence diagram source to avoid semicolons that the Mermaid parser treated as statement separators.
- Corrected the activity diagram so finalization is reachable only through the host's explicit end action, not through an automatic question-loop exit.
- Corrected the class diagram to mark `QuestionService` validation and ownership helpers as private, matching the module's actual exports.

### Deployment
- Verified the live API at `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1`, with health check `/api/v1/health`, Swagger UI, and OpenAPI JSON.
- Documented free-plan limits: spin-down after inactivity, ephemeral cover uploads, PostgreSQL expiry, a 1 GB database limit, no backups, and a single web instance.

### Documentation
- Completed `docs/technical-spec.md`, `docs/user-guide.md`, `docs/se2-handoff.md`, `docs/data-dictionary.md`, and `docs/api-reference.md`.
- Added `docs/diagrams/*.png` and `docs/diagrams/src/*.mmd` for the six required diagrams.
- Recorded local validation: six PNGs and six sources present, ERD with 12 tables and 23 relationships, class diagram with eight Sequelize models, and a clean `git diff --check` apart from pre-existing line-ending warnings.

## 0.4.0 — Week 14: M3 gameplay and M4 automated testing and server preparation

### Added
- Host-started gameplay with sequential question progression and a public current-question endpoint that does not expose `correct_index`.
- Server-timed answer submission using `question_id` and `choice_id`, +10 scoring for correct answers and 0 for incorrect answers or timeouts, duplicate-answer protection, and transactional score updates.
- Timeout reconciliation that records `TIMEOUT` answers for unanswered ACTIVE players after the question deadline.
- Shared score-based live leaderboard ranks and separate unique persisted `final_rank` placements.
- Host-ended finalization that marks remaining ACTIVE players FINISHED. No automatic ending, last-player ending, or duration-based ending is implemented.
- A minimum of three players to start a session.
- Helmet security headers, a CORS origin allow-list, trusted-proxy configuration, `DATABASE_URL` support with optional PostgreSQL SSL, and corrected Sequelize URL initialization.
- A guarded test database, `NODE_ENV=test` enforcement, per-suite cleanup, and destructive-wipe protections for protected databases.
- The `start:render` startup path that applies migrations, runs the idempotent admin bootstrap, and starts the server.
- Jest coverage with a 60% line threshold and API tests for authentication, game sessions, answers, leaderboards, results, CORS preflight, and the test-database guard.

### Changed
- Moved `sequelize-cli` to production dependencies for Render startup.
- Updated the Render Blueprint service names and environment settings.
- Extended the README with automated-test setup and database-safety instructions.
- Preserved the `/results` Hub-key contract and the existing session, joining, and Hub endpoints.

### Fixed
- Corrected the Sequelize URL-based initialization.
- Hardened the development database-wipe guard to validate the connection host before destructive operations.
- Corrected the seeded demo-password helper used by the test suite.

### Documentation
- Recorded M3 verification: 14 unit-test suites and 90 tests passed; the Newman whole-game run executed 92 requests with 155 assertions and zero failures.
- Recorded M4 Phase A verification: three CORS HTTP tests passed, migrations completed on a disposable local database, admin creation and login succeeded, and `/api/v1/health` returned HTTP 200.
- Recorded M4 Phase B verification: 20 test suites and 115 tests passed with 0 failures, 72.08% line coverage against the 60% threshold, and all four CORS scenarios passed.
- Noted that M4 prepared production configuration but did not perform the Render deployment; the live deployment followed in M5.

## 0.3.0 — Week 13: M2 question bank

### Added
- Question and Choice models, repository support, central model registration, and associations.
- Paginated question-set lists with safe search, allow-listed sorting, and `?include=questions`.
- Nested question GET, POST, PATCH, and DELETE endpoints with owner-only authorization and transactional question/choice writes.
- Server-generated zero-based `choice_index` values and validation for question and choice payloads.
- Frozen-set protection when any game session references a question set.
- A nullable `cover_path` column, ownership-checked cover upload, and `/uploads` static serving.
- 12 Question bank Postman requests and an oversized upload fixture.

### Changed
- Changed the question-set list response to the `{ data, meta }` envelope.

### Documentation
- M2 Postman Stage 1 passed 17 requests and 28 assertions with 0 failures.
- M2 Postman Stage 2 passed 33 requests and 67 assertions with 0 failures, including 5 login requests and 28 safe Week 11 regression requests.
- All 15 migrations were recorded as applied to the isolated `bomb_pass_test` database.
- The destructive question-set DELETE request was intentionally skipped to preserve data and is not claimed as passed.
- The M2 pull request is #7.

## 0.2.0 — Week 12: M1 accounts, passwords, and tokens

### Added
- Nullable `password_hash` column through the additive migration `20261112100000-add-password-to-users.js`.
- Idempotent demo-password seeder `20261112100100-demo-passwords.js`.
- bcrypt password helpers in `src/security/password.js` and JWT token helpers in `src/security/token.js`.
- `/auth` registration, login, and current-user routes, plus `/users` listing and role-management routes.
- JWT Bearer authentication in the Postman collection.
- A separate `bomb_pass_test` database for verification.

### Changed
- Added user unique-constraint mappings and mounted `/auth` and `/users`.
- Updated the README authentication documentation.
- Registration always creates `PLAYER`; login uses `findForLogin` and `password.matches`; unknown school IDs and wrong passwords return the same `INVALID_CREDENTIALS` response.
- Admin listing and role management are ADMIN-only; self-role changes return `SELF_ROLE_CHANGE`.

### Security
- Passwords are hashed with bcrypt at cost factor 10.
- `/auth/me` requires a valid Bearer token.
- JWT secret and expiry and CORS origins are read from environment values.

### Documentation
- Recorded M1 verification: 5 login requests, 17 Accounts requests, and 16 session regression requests passed; 28 of the 29 original Week 11 requests were exercised successfully, with the destructive DELETE intentionally skipped.
- Recorded GitHub Actions run #25 succeeding with 27 checks covering criteria A–G.
- Recorded local `CHECK_WEEK=12` verification against `bomb_pass_test` on port 5433 passing 38 checks with 0 failures, including H and I; `/api/v1/health` returned HTTP 200.
- The M1 pull request is #6.

## 0.1.0 — Weeks 10–11: Foundation

### Added
- Initial Node.js/Express API structure, PostgreSQL connection, Sequelize models, migrations, and seeders.
- Database migrations for the initial 12-table schema: users, question sets, questions, choices, game sessions, players, session question history, answers, penalties, EXP transactions, voucher catalog, and voucher redemptions.
- Question-set CRUD endpoints with HOST/ADMIN access.
- Session creation, six-digit join codes, joining and rejoining, and player listing.
- Hub `GET /results` protected by `X-Hub-Key`, plus `/game-info` and `/health`.
- Initial Postman collection and README setup documentation.

### Changed
- Established the layered routes → validators → controllers → services → repositories → models structure.
- Added centralized error handling and the `/api/v1` route prefix.

### Documentation
- Recorded the Week 11 baseline and question-set, session, and joining behavior in the README and Postman collection.
