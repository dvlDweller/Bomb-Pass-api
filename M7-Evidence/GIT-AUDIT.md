# Git audit for the M7 Test Report

Read-only inspection performed on 2026-12-11. No commit, checkout, reset, push, or branch change was made.

## Repository state

| Item | Value |
|---|---|
| Branch | `main` |
| HEAD | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| `main` ref | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| `origin/main` | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| `v1.0.0` tag object | annotated tag `8d0efa82c18fd7c50418c8bade2c55977954703c` |
| `v1.0.0^{}` (tag target) | `1003f3a2e89109059d5125174bd2ed59d96ab9c8` |
| `git describe --tags --always` | `v1.0.0-3-gba4b48b` |
| Tracked working tree | clean |
| Untracked files | `M7-Evidence/` only (this evidence folder) |

## Exact source commit tested

**`ba4b48b12c07dade8a2a1229837c2386069b63b1`** (HEAD of `main`).

Three commits follow the `v1.0.0` tag, and they are documentation-only:

```
ba4b48b Merge pull request #15 from dvlDweller/docs/record-v1.0.0-release
0f700cd docs(release): clarify tag and release evidence
3b74b1d docs(release): record v1.0.0 publication
```

```
git diff --stat v1.0.0..HEAD
 CHANGELOG.md                | 2 +-
 docs/development-journey.md | 6 +++---
 2 files changed, 4 insertions(+), 4 deletions(-)
```

Therefore the runtime code tested is identical to release `v1.0.0` at `1003f3a`; `ba4b48b` adds only release documentation. The API itself reports `"version": "1.0.0"` on `/health` and `/game-info`.

## Verified commits

| Commit | Date | Subject | Files changed | What changed |
|---|---|---|---|---|
| `09a4946` | 2026-11-30 | `fix: harden development database wipe guard` | `scripts/db-wipe.js`, `scripts/lib/test-db-guard.js`, `tests/unit/test-db-guard.test.js` (3 files, +97/-5) | Added `assertSafeDatabase`, a local-host allowlist (`localhost`, `127.0.0.1`, `::1`), and a protected-database set; `db-wipe.js` now passes the host to the guard before `DROP SCHEMA public CASCADE`. |
| `aef486b` | 2026-11-30 | `fix: validate database wipe connection host` | `README.md`, `scripts/db-wipe.js`, `tests/unit/db-wipe.host.test.js`, `tests/unit/test-db-guard.test.js` (4 files, +56/-10) | The guard now reads `sequelize.config.host` (the host the connection actually resolves, including from `DATABASE_URL`) instead of the `DB_HOST` environment value; added `db-wipe.host.test.js` proving a remote URL is rejected before `sequelize.query`. |
| `697df94` | 2026-12-03 | `docs(api): distinguish missing auth from invalid tokens` | `src/docs/openapi.yaml`, `tests/api/docs.api.test.js` (2 files, +29/-6) | Added the `InvalidToken` response component (`INVALID_TOKEN`) and documented 401 on operations mounted after `currentUser`, separating "no credentials" (`AUTH_REQUIRED`) from "bad/expired credentials". |
| `9f2bd0b` | 2026-12-03 | `docs(api): document invalid token responses on public routes` | `src/docs/openapi.yaml`, `tests/api/docs.api.test.js` (2 files, +53/-15) | Extended the same distinction to public routes that still inspect a supplied `Authorization` header (`POST /auth/register`, public session reads), and asserted it in the docs test. |
| `1ef26ee` | 2026-12-03 | `docs(deploy): add verified Render API links` | `README.md`, `docs/technical-spec.md` (2 files) | Replaced "the live URL is intentionally not written ... does not claim the service is currently live" and "pending the first deployment" with the verified origin `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1` and the live Swagger/OpenAPI links. |

## Three defensible defects

### D-01 - Destructive reset could validate the wrong host

- **Defect:** `npm run db:reset` / `db-wipe` are destructive (`DROP SCHEMA public CASCADE`). Development mode had no host check, and the first fix validated `env.db.host`, which can differ from the host Sequelize resolves from `DATABASE_URL`. A production URL in `DATABASE_URL` could therefore pass the guard while pointing at a remote database.
- **Found:** during the M4 database-safety tests.
- **Fix:** `09a4946` introduced `assertSafeDatabase` plus the local-host allowlist; `aef486b` corrected the source of the host to `sequelize.config.host` and added a unit test proving a remote PostgreSQL URI is rejected before any `DROP`.
- **Commits:** `09a4946`, `aef486b`.

### D-02 - Published contract conflated "no token" with "invalid token"

- **Defect:** OpenAPI/Swagger documented only `AUTH_REQUIRED` for 401. The runtime already returned `INVALID_TOKEN` for a malformed, expired, or rejected Bearer token - including on public routes that still inspect a supplied header - so the published contract and the tests did not describe real behaviour.
- **Found:** while testing `/auth/me` with expired and invalid tokens (manual PM-021) and reviewing the OpenAPI document.
- **Fix:** `697df94` added the `InvalidToken` component and 401 documentation; `9f2bd0b` extended it to the public routes and added docs assertions.
- **Commits:** `697df94`, `9f2bd0b`.

### D-03 - Deployment documentation still said the API was not live

- **Defect:** after the Render deployment, `README.md` still said the live URL was intentionally omitted and the repository "does not claim the service is currently live", and `docs/technical-spec.md` still said the live address was pending. A reader could not reach the deployed API or its Swagger UI from the repository.
- **Found:** during M5 live-deployment verification.
- **Fix:** `1ef26ee` recorded the verified Render API, Swagger UI, and OpenAPI JSON links.
- **Commit:** `1ef26ee`.

## Additional verified runtime fixes (available as substitutes)

If the rubric expects product-runtime defects rather than documentation defects, these are also verified and suitable:

| Commit | Date | Defect fixed |
|---|---|---|
| `ab415bd` | 2026-10-25 | Public session player list returned full player rows; fixed to expose only `nickname` and `score`. |
| `c3f0b0a` | 2026-10-23 | Question-set update could change ownership; fixed in `question-set.controller.js`. |
| `63f80a4` | 2026-11-29 | Timeout records were not persisted after a late answer; fixed in `answer.service.js` with tests. |
| `6758077` | 2026-10-25 | Join/rejoin responses were not formatted consistently. |
| `a674a31` | 2026-10-25 | Question-set responses were not serialized through validated input. |

## Caution for the report

Do not state that `v1.0.0` itself was tested at `1003f3a` unless the report names `ba4b48b` as the tested checkout. The accurate sentence is: "Tested commit `ba4b48b` (HEAD of `main`); runtime code identical to release `v1.0.0` at `1003f3a`, with only release documentation added."
