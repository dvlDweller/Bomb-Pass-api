<div class="cover">

<div class="cover-kicker">CS 313 Software Engineering 1 · Weeks 12–18 · Individual</div>

<h1>Test Report: Proving My API Works</h1>

<div class="cover-subtitle">Bomb Pass API — Group 7, Bomb Pass Team</div>

<table class="cover-table">
<tr><th>Student</th><td>Karl Abraham M. Saboco</td></tr>
<tr><th>Section</th><td>BSCS 3-2</td></tr>
<tr><th>Group and game</th><td>Group 7 — Bomb Pass</td></tr>
<tr><th>GitHub username</th><td>dvlDweller</td></tr>
<tr><th>Repository</th><td>https://github.com/dvlDweller/Bomb-Pass-api</td></tr>
<tr><th>Release tested</th><td>v1.0.0<br><span class="small">tag target <code>1003f3a2e89109059d5125174bd2ed59d96ab9c8</code></span></td></tr>
<tr><th>Commit tested</th><td><code>ba4b48b12c07dade8a2a1229837c2386069b63b1</code></td></tr>
<tr><th>Live API</th><td>https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1</td></tr>
<tr><th>Report assembled</th><td>2026-12-11 – 2026-12-12</td></tr>
</table>

<div class="cover-note">
This report uses the official CS 313 Test Report structure: eleven numbered sections. Every screenshot and log quoted here comes from this project and this build. Evidence paths are relative to the repository root and are indexed in <code>M7-Evidence/INDEX.md</code>.
</div>

<div class="signoff">
<table>
<tr><th>Reviewed by</th><td class="blank"></td><th>Signature</th><td class="blank"></td></tr>
<tr><th>Date</th><td class="blank"></td><th>Rating</th><td class="blank"></td></tr>
</table>
<p class="small">Reviewer name, signature, date and rating are intentionally left blank for the actual reviewer. No approval is claimed.</p>
</div>

</div>

## 1. Build information

### 1.1 Verified project identity

| Field | Value |
|---|---|
| Student | Karl Abraham M. Saboco |
| Section | BSCS 3-2 |
| Group and game | Group 7 — Bomb Pass |
| Team | Bomb Pass Team |
| GitHub username | dvlDweller |
| Repository | https://github.com/dvlDweller/Bomb-Pass-api |
| Live API | https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1 |
| Live Swagger UI | https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/docs/ |
| Live OpenAPI JSON | https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/openapi.json |
| Local API used for screenshots | http://localhost:3001/api/v1 |
| Dates tested | 2026-12-05 – 2026-12-11 (evidence capture); report assembled 2026-12-11 – 2026-12-12 |
| Node.js | v26.3.1 on the local test host; Node.js 22 in GitHub Actions |
| PostgreSQL | PostgreSQL 18.6 (local); Render managed PostgreSQL (live) |

### 1.2 Release and exact commit tested

| Item | Value |
|---|---|
| Release | **v1.0.0** |
| Annotated tag object | `8d0efa82c18fd7c50418c8bade2c55977954703c` |
| Tag target (`v1.0.0^{}`) | `1003f3a2e89109059d5125174bd2ed59d96ab9c8` |
| Commit tested | **`ba4b48b12c07dade8a2a1229837c2386069b63b1`** |
| Branch | `main` (the tested commit was `HEAD` and `origin/main` at test time) |
| `git describe --tags --always` | `v1.0.0-3-gba4b48b` |
| Working tree at test time | Tracked working tree clean; `M7-Evidence/` untracked. |

**Why the tested commit is not the tag target.** Three commits follow `v1.0.0`: `ba4b48b` (merge of PR #15), `0f700cd` and `3b74b1d`. `git diff --stat v1.0.0..ba4b48b` reports only `CHANGELOG.md` and `docs/development-journey.md` (4 insertions, 4 deletions). The runtime code, database schema, tests and Postman collection at `ba4b48b` are identical to the release at `1003f3a`. The accurate statement is therefore: **tested `ba4b48b`, whose runtime code is the same as release `v1.0.0` at `1003f3a`; only release documentation differs.** The API itself reports `"version": "1.0.0"`.

### 1.3 Evidence conventions

- Evidence IDs such as **E-3.1** map to the files listed in `M7-Evidence/INDEX.md`.
- Screenshots are readable at normal zoom and show the request URL, method and status, or the command and output.
- No password, JWT, Hub key or other secret appears in this report or in the filed screenshots.
- Historical failures are retained. Retries are reported as retries, not as first-attempt passes.
- AI assistance: OpenCode was used to inspect code and evidence, assist with Postman collection repair and Newman export, execute the approved Jest coverage and Newman runs, perform documented Swagger, browser/curl security checks and public Render probes, and prepare this report. It also performed an authorized reset of the isolated bomb_pass_m4_rehearsal_test database. The student performed the manual Postman cases and S4.1 Collection Runner execution and reviewed the recorded results. During M7 evidence and report assembly, application source code, test source files and .env were not modified, protected databases were not reset, and no Git write operations were performed.

---

## 2. Test plan

### 2.1 Scope

The report covers the whole implemented API: the Hub Contract endpoints (`/health`, `/game-info`, `/results`, `/openapi.json`, `/docs/`), accounts and role management, the Module 1 question-set CRUD and ownership rules, the question bank (paging, sort, include, nested question writes, cover upload), sessions and join/rejoin, gameplay (current question, answer, duplicate answer, progression, leaderboard), the deployed Render service, and the security boundaries around the Hub key, CORS, malformed JSON and invalid tokens.

It does **not** cover load or stress testing, concurrent multi-host races, the SE2 frontend, the deferred full-game mechanics (bomb passing, functional bomb timers, penalties, elimination, repeated cycles, automatic ending, last-player ending, automatic winner selection), or a privileged six-step gameplay smoke test on the live deployment. Live administrator and Hub credentials were not available, so that live gameplay flow remains incomplete.

### 2.2 The eight testing tools

| # | Tool | Version | Environment | Used for |
|---|---|---|---|---|
| 1 | Postman (manual) | Postman Desktop, 2026-12 build (version not captured in evidence) | Localhost, own database `bomb_pass_m4_rehearsal_test` | Each endpoint and rule by hand; 48 cases and 76 screenshots |
| 2 | Postman Collection Runner and newman | Runner (Postman Desktop); newman 6.2.3 | Localhost after the isolated test database was prepared | The whole 98-request collection in one run |
| 3 | Jest (unit, `jest.mock`) | 30.5.2 | No database; repository and service collaborators mocked | Service and validator rules in isolation |
| 4 | supertest (HTTP) | 7.3.2 | Test database `<DB_NAME>_test` | Each module through the real Express stack |
| 5 | Jest coverage | 30.5.2 (`--coverage`) | Test database | Which statements, branches, functions and lines the tests ran |
| 6 | Swagger UI | `swagger-ui-express` 5.0.1, OpenAPI 3.0.3 | Localhost and live | Documentation matches the running API |
| 7 | Browser and curl | Chrome (current); curl shipped with Windows | Localhost and live | CORS, Hub key, malformed JSON, invalid-token safety |
| 8 | GitHub Actions and Render | Actions on GitHub-hosted runner (Node.js 22); Render free web service | GitHub's machine; Render free plan | Clean-machine check; live public probes |

### 2.3 Test accounts

Only school IDs and roles are listed. No password is reproduced.

| School ID | Role | How it exists | Used for |
|---|---|---|---|
| `2099-0001` | HOST | Seeded demo account | Host login, question sets, session start, Swagger `/auth/me` |
| `2099-1001` – `2099-1006` | PLAYER | Seeded demo accounts | Player joins, answers, role-guard rejections, leaderboard |
| `2099-9001` | ADMIN | Seeded demo account | User listing, role change, self-role-change guard |
| `2099-7865` | PLAYER → HOST | Registered during PM-008 and promoted in PM-013 | Registration privilege-escalation check and admin role change |
| `2099-9838`, `2099-8870`, `2099-7915` | PLAYER | Registered during the S4.1/S4.2 collection run | Gameplay answers and results fixture |

The live accounts were created by the deployment bootstrap or the live smoke collection; their credentials remain in the Render dashboard and are not reproduced.

---

## 3. Manual tests with Postman (tool 1)

### 3.1 Method

The tester executed each request manually in Postman Desktop against the local API and the isolated database. Captures were taken only after the tester pressed Send; the agent did not send requests. Each PNG was opened and checked for the request name and breadcrumb, HTTP method and URL, status badge, response body, and the `Test Results n/n` badge. A case was marked **Passed** only when the request matched the plan, the status matched the collection assertion, and every assertion in the latest evidence passed. Failed or superseded captures were retained.

### 3.2 Final totals

| Metric | Value |
|---|---|
| Distinct manual cases | **48** (PM-001 → PM-048) |
| Manual cases passed | **48 / 48** |
| Manual cases failed (latest evidence) | 0 |
| Inconclusive | 0 |
| Screenshot files | **76** |
| Distinct assertion checks in latest evidence | **85 / 85** |
| Cumulative filed checks (all attempts) | **89** (86 passed + 3 failed) |
| Cases with retry history | PM-020 (render), PM-021 (expired token), PM-034 (deleted set), PM-040 (1/2 → 2/2) |

**Assertion arithmetic.** PM-001 – PM-025 contribute 46 checks. PM-026 – PM-048 contribute 39 distinct checks: their frames contain 41, but the shared PM-043–045 Runner frame repeats the two start-session checks already counted under PM-041, so those two are counted once. The 85 latest checks plus the 2 failed checks in PM-021 attempt 1 and the 2 checks in the earlier PM-040 capture (1 passed, 1 failed) give 89 filed checks: 86 passed and 3 failed.

### 3.3 The 48 manual cases

| ID | Request | Expected → observed | Assertions | Result |
|---|---|---|---|---|
| PM-001 | `GET /auth/me` — invalid token | 401 `INVALID_TOKEN` → **401** | 1/1 | Passed |
| PM-002 | `GET /auth/me` — no token | 401 `AUTH_REQUIRED` → **401** | 1/1 | Passed |
| PM-003 | `POST /auth/login` — host | 200 + JWT → **200** | 2/2 | Passed |
| PM-004 | `GET /auth/me` — valid token | 200, HOST `2099-0001` → **200** | 2/2 | Passed |
| PM-005 | `GET /auth/me` — `X-Demo-User` only | 401 → **401** | 1/1 | Passed |
| PM-006 | `POST /auth/login` — wrong password | 401 `INVALID_CREDENTIALS` → **401** | 2/2 | Passed |
| PM-007 | `POST /auth/login` — unknown school | 401, same message as PM-006 → **401** | 3/3 | Passed |
| PM-008 | `POST /auth/register` — asks for ADMIN | 201, role forced to PLAYER → **201** | 3/3 | Passed |
| PM-009 | `POST /auth/register` — duplicate school ID | 409 `SCHOOL_ID_TAKEN` → **409** | 2/2 | Passed |
| PM-010 | `POST /auth/register` — weak password | 400 `VALIDATION_FAILED` → **400** | 1/1 | Passed |
| PM-011 | `GET /users` — player | 403 `FORBIDDEN` → **403** | 1/1 | Passed |
| PM-012 | `GET /users` — admin | 200, no `password_hash` → **200** | 3/3 | Passed |
| PM-013 | `PATCH /users/{id}/role` — admin | 200, role HOST → **200** | 2/2 | Passed |
| PM-014 | `PATCH /users/{id}/role` — self | 409 `SELF_ROLE_CHANGE` → **409** | 2/2 | Passed |
| PM-015 | `PATCH /users/999999/role` | 404 `USER_NOT_FOUND` → **404** | 2/2 | Passed |
| PM-016 | `POST /question-sets` | 201 → **201**, set 5 | 1/1 | Passed |
| PM-017 | `POST /question-sets/{id}/questions` | 201, four choices, index 1 → **201** | 3/3 | Passed |
| PM-018 | `POST …/questions` — player | 403 `FORBIDDEN` → **403** | 1/1 | Passed |
| PM-019 | `GET /question-sets?sort=password` | 400 `VALIDATION_FAILED` → **400** | 1/1 | Passed |
| PM-020 | `POST /question-sets` — owner | 201 → **201**, set 6 | 2/2 | Passed (render retry) |
| PM-021 | `PATCH /question-sets/{id}` — other host | 403 `FORBIDDEN` → **403** | 2/2 | Passed (retry) |
| PM-022 | `POST /sessions` | 201 → **201**, session 5 | 2/2 | Passed |
| PM-023 | `POST /sessions` — player | 403 `FORBIDDEN` → **403** | 2/2 | Passed |
| PM-024 | `POST /sessions/{code}/players` | 201, player 18, code 478861 → **201** | 2/2 | Passed |
| PM-025 | `GET /sessions/12345` | 400 `VALIDATION_FAILED` → **400** | 2/2 | Passed |
| PM-026 | `GET /question-sets?page=1&limit=5` | 200 `data` + `meta` → **200** | 2/2 | Passed |
| PM-027 | `GET /question-sets/1?include=questions` | 200 with questions → **200** | 2/2 | Passed |
| PM-028 | `PUT /question-sets/{id}/cover` | 200 cover stored → **200** | 2/2 | Passed |
| PM-029 | `PUT /question-sets/5/cover` — wrong type | 400 `INVALID_FILE_TYPE` → **400** | 1/1 | Passed |
| PM-030 | `PUT /question-sets/5/cover` — oversized | 413 `FILE_TOO_LARGE` → **413** | 1/1 | Passed |
| PM-031 | `POST /question-sets/5/questions` — two correct indices | 400 `INVALID_CORRECT_INDEX` → **400** | 1/1 | Passed |
| PM-032 | `PATCH /question-sets/1/questions/1` — frozen set | 409 `QUESTION_SET_FROZEN` → **409** | 1/1 | Passed |
| PM-033 | `GET /question-sets` — host | 200 `data` array → **200** | 2/2 | Passed |
| PM-034 | `GET /question-sets/{id}` — set 8 retry | 200 matching set → **200** | 2/2 | Passed (retry) |
| PM-035 | `GET /question-sets/999999` | 404 `QUESTION_SET_NOT_FOUND` → **404** | 2/2 | Passed |
| PM-036 | `PATCH /question-sets/{id}` — owner | 200, owner unchanged → **200** | 3/3 | Passed |
| PM-037 | `DELETE /question-sets/{id}` — owner | 204 empty → **204** | 2/2 | Passed |
| PM-038 | `GET /sessions/{code}` | 200, join code 478861 → **200** | 2/2 | Passed |
| PM-039 | `POST /sessions/{code}/players` — rejoin | 200 `rejoined: true` → **200** | 2/2 | Passed |
| PM-040 | `GET /sessions/{code}/players` | 200, at least three players → **200** | 2/2 | Passed (retry) |
| PM-041 | `PATCH /sessions/{code}` — host starts | 200, playing → **200** | 2/2 | Passed |
| PM-042 | `GET /sessions/{code}/question` — Q1 | 200, current is Q1 → **200** | 2/2 | Passed |
| PM-043 | `POST /sessions/693224/answers` — player 1 | 201 → **201** | 1/1 | Passed |
| PM-044 | `POST /sessions/693224/answers` — player 2 | 201 → **201** | 1/1 | Passed |
| PM-045 | `POST /sessions/693224/answers` — player 3 | 201 → **201** | 1/1 | Passed |
| PM-046 | Duplicate answer | 409 `ANSWER_ALREADY_SUBMITTED` → **409** | 2/2 | Passed |
| PM-047 | Skip progression | 409 `NOT_NEXT_QUESTION` → **409** | 2/2 | Passed |
| PM-048 | Advance to question 2 | 200, position 2 → **200** | 1/1 | Passed |

### 3.4 Retry and failure history (retained, not erased)

| Case | Retained history | Final outcome |
|---|---|---|
| PM-020 | Postman was minimised; invalid frames were discarded and the request re-captured. No request outcome changed. | 201, 2/2 |
| PM-021 | Attempt 1: `401 INVALID_TOKEN`, **0/2**, expired "Login as Other Host" JWT. Attempt 2: `403 FORBIDDEN`, **2/2**. | Passed on retry |
| PM-034 | Original read set 6; set 6 had been deleted by PM-037, so the 404 attempt was not captured. Set 8 was created and read. | 200, 2/2 |
| PM-040 | Earlier capture: **200 OK, 1/2**, `expected 1 to be at least 3`. After two more players joined, the retry reached **2/2**. | Passed on retry |

PM-021 attempt 1 contributes 2 failed checks and the earlier PM-040 capture contributes 1 failed check. These are the only 3 failures in the cumulative tally; neither has been deleted or overwritten.

### 3.5 Representative screenshots

![PM-003 host login, Test Results 2/2, JWT deliberately not displayed](../M7-Evidence/Postman-Manual/PM-003-login-as-host-test-results-2.png)

*Figure 3.1 — PM-003: host login returns 200 and a JWT; the Test Results tab is shown so the token is not photographed. Evidence E-3.1.*

![PM-021 first attempt, 401 INVALID_TOKEN, 0/2](../M7-Evidence/Postman-Manual/PM-021-update-same-question-set-as-another-host.png)

*Figure 3.2 — PM-021 attempt 1 (retained failure): expired token produced 401 `INVALID_TOKEN` and 0/2. Evidence E-3.2.*

![PM-021 retry, 403 FORBIDDEN, 2/2](../M7-Evidence/Postman-Manual/PM-021-update-same-question-set-as-another-host-retry.png)

*Figure 3.3 — PM-021 attempt 2: the cross-host write is refused with 403 `FORBIDDEN` and 2/2. Evidence E-3.3.*

![PM-034 retry reads question set 8, 200 OK, 2/2](../M7-Evidence/Postman-Manual/PM-034-retry-test-results-200-set8.png)

*Figure 3.4 — PM-034 retry: the re-created set 8 is read successfully with 2/2. Evidence E-3.4.*

![PM-040 earlier capture, 200 OK, 1/2](../M7-Evidence/Postman-Manual/PM-040-m2-list-session-players.png)

*Figure 3.5 — PM-040 earlier capture (retained failure): only one seat existed, so "at least three players" failed at 1/2. Evidence E-3.5.*

![PM-043–PM-045 gameplay Runner summary](../M7-Evidence/Postman-Manual/PM-043-045-gameplay-runner-summary.png)

*Figure 3.6 — PM-043–PM-045: one Runner frame covers #84, #86, #87 and #88; five assertion checks, zero errors. PM-041 owns the two start-session checks; PM-043/044/045 each own one answer check. Evidence E-3.6.*

![PM-048 advance to question 2, 200 OK, position 2](../M7-Evidence/Postman-Manual/PM-048-body-200-advance.png)

*Figure 3.7 — PM-048: the session advances to position 2 / question 8 with 200 OK. Evidence E-3.7.*

The complete 76-file screenshot register, with per-file sizes, dimensions, hashes and tab notes, is `M7-Evidence/Postman-Manual/INDEX.md`.

---

## 4. The whole collection: Runner and newman (tool 2)

Two separate full-collection executions were completed. They are reported separately and are not merged into one count.

### 4.1 S4.1 — Postman Collection Runner

| Item | Value |
|---|---|
| Runner run ID | `190ef05d-ebfc-46ee-a9c6-01f5eac60984` |
| Collection | `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3` |
| Environment | `Bomb Pass M7 — local` |
| Iterations | 1 |
| Requests | **98** |
| Assertions | **167 / 167** |
| Failed / errors / skipped | **0 / 0 / 0** |
| Duration | 11 s 653 ms |
| Average response time | 36 ms |
| Screenshot | `M7-Evidence/S4.1/S4.1-runner-summary-98-requests.png` (240,578 B, SHA256 `E07E84B3…C9D46`) |
| API log | `M7-Evidence/Logs/api-start-20261211-095317.out.log` |

![S4.1 Runner summary: 167 tests, 0 errors](../M7-Evidence/S4.1/S4.1-runner-summary-98-requests.png)

*Figure 4.1 — S4.1 Postman Collection Runner summary. The frame shows 167 assertion checks, 0 errors, 1 iteration and an 11 s 653 ms duration. Evidence E-4.1.*

**Disclosure.** A separately exported full Runner result file (JSON or HTML) is not available. The verified run ID, the screenshot above and the API log from the same execution are the filed evidence. The run is not described as a Newman run, and the two executions are not added together.

### 4.2 S4.2 — newman

| Item | Value |
|---|---|
| Timestamp | `20261211-111528` |
| Collection | `bomb-pass-week-11-m7-s42.postman_collection.json` |
| Environment | `M7 S4.2 in-memory environment` |
| Requests | **98** |
| Assertions | **167 / 167** |
| Failed / errors / skipped | **0 / 0 / 0** |
| Exit code | **0** |
| JUnit testcases | **167**, with 0 failures, 0 errors, 0 skipped |
| Average response time | 25 ms (min 2 ms, max 345 ms) |
| Evidence | `M7-Evidence/S4.2/newman-cli-20261211-111528.log`, `newman-summary-20261211-111528.json`, `newman-junit-20261211-111528.xml` |

**The JUnit `tests="98"` quirk.** The XML root element says `tests="98"` because the reporter counts **requests** at the root. Inside the root there are **167 `<testcase>` elements**, one per `pm.test` assertion, and every one has no `<failure>` or `<error>` child. The root attribute is a reporter summary of requests, not an assertion count; it is not a failure and it does not contradict 167/167.

### 4.3 Folder distribution

| Folder | Requests |
|---|---|
| Log in (run this folder first) | 5 |
| Accounts | 17 |
| Question bank | 12 |
| Collection root (Module 1 question-set CRUD and session flow) | 35 |
| Play a whole game | 29 |
| **Total** | **98** |

### 4.4 Representative `pm.test` excerpt

From `Log in (run this folder first) / Login as Host`:

```js
pm.test("host login returns 200", function () {
  pm.response.to.have.status(200);
});
const json = pm.response.json();
pm.test("host login returns a JWT", function () {
  pm.expect(json.token).to.be.a("string").and.to.have.length.above(0);
});
pm.collectionVariables.set("hostToken", json.token);
```

### 4.5 What this section proves, and what it does not

The two runs prove that the same 98-request collection completed with 167 passing assertions and no failed request in both the Runner and newman. They do **not** prove that a single exported Runner artifact exists; that limitation is disclosed above. The Newman JUnit file independently contains 167 assertion testcases with zero failures and zero errors.

---

## 5. Jest unit testing (tool 3)

### 5.1 Result

| Metric | Value |
|---|---|
| Test suites | **22 passed / 22 total** |
| Tests | **145 passed / 145 total** |
| Snapshots | 0 |
| Time | 31.34 s |
| Command | `npm run test:coverage` (`jest --runInBand --coverage`) |
| Evidence | `M7-Evidence/Logs/jest-coverage-20261209-120333.txt` |

The 22 suites are the 16 unit files and the 6 HTTP files. Jest and supertest are one execution stream; there is no separate supertest total. Section 6 explains which files exercise the HTTP layer.

### 5.2 Inventory of the 16 unit test files

| File | Main functions under test | Mocking approach | Representative edge cases |
|---|---|---|---|
| `answer.controller.test.js` | `answer.controller.submit` response mapping | 2 module mocks, 3 `jest.fn()` | Returns only approved DTO fields; does not leak internals |
| `answer.service.test.js` | `answer.service.submitAnswer` | 5 module mocks, 7 `jest.fn()` | Correct/incorrect scoring; unknown/ended/waiting session; no seat; JOINED vs ACTIVE; wrong question; foreign choice; missing occurrence; invalid timestamp; late request creates TIMEOUT; server-derived elapsed time; rollback on answer/score failure; duplicate constraint → 409 |
| `answer.timeout.test.js` | `reconcileExpiredAnswers`, late submission | 5 module mocks, 3 `jest.fn()` | No timeout before deadline; one TIMEOUT per unanswered ACTIVE player; skips answered and non-ACTIVE players; idempotent; no score change; late answer → `ANSWER_ALREADY_SUBMITTED`; invalid choice does not commit |
| `answer.validator.test.js` | Answer payload validator | No mocks | Exactly two numeric IDs; missing fields; numeric strings; zero/negative; extra fields; nulls |
| `db-wipe.host.test.js` | `db-wipe` host guard | 2 module mocks, 2 `jest.fn()` | Sequelize resolves a PostgreSQL URI without connecting; a remote resolved host is rejected before `DROP SCHEMA` |
| `example.results.service.test.js` | Results ranking helper | No mocks | Equal scores share a rank and the next rank skips; unfinished player has `rank: null` |
| `game-session.advance-window.test.js` | Advance window and early termination | 5 module mocks, 3 `jest.fn()` | Early advance with unanswered players → `ANSWER_WINDOW_OPEN`; early advance after all answered succeeds; early host termination creates no timeouts before the deadline |
| `game-session.controller.leaderboard.test.js` | Leaderboard controller | 2 module mocks, 5 `jest.fn()` | Default limit 10 when missing; supplied valid limit passed as an integer |
| `game-session.current-question.test.js` | `getCurrentQuestion` service and controller | 2 module mocks, 2 `jest.fn()` | Playing session returns its question; unknown/waiting/ended session; missing current question; missing referenced question; no session mutation; controller serializes only safe fields |
| `game-session.finalization.test.js` | Host-ended finalization and `calculateFinalRanks` | 5 module mocks, 3 `jest.fn()` | Active players finalized with unique sequential ranks; FINISHED/ELIMINATED/FORFEITED preserved |
| `game-session.leaderboard.test.js` | Leaderboard service | 1 module mock | 404 for unknown session; empty array with no players; limit forwarded; shared ranks mapped |
| `game-session.min-players.test.js` | Minimum-player start rule | 4 module mocks, 3 `jest.fn()` | Rejects fewer than three players; starts at exactly three |
| `game-session.service.test.js` | `changeStatus`, `advancePosition` | 4 module mocks, 3 `jest.fn()` | Start initializes the session and activates JOINED seats; reuses an occurrence; rollback on failure; redundant status is a no-op; ending preserves initialization; non-host/admin rejected; ended session, no questions, same/skipped/earlier/late position; rollback on update failure |
| `leaderboard.validator.test.js` | Leaderboard `limit` validator | No mocks | Missing, 1, 10, 50 accepted; 0, −1, 1.5, `abc`, 51 rejected |
| `rank-players.test.js` | Shared-rank helper | No mocks | Equal scores share rank and next rank skips; non-completed players keep `rank: null`; all players ranked on leaderboard; secondary order does not split equal scores |
| `test-db-guard.test.js` | Test/development database guard | No mocks | Effective-name resolution; protected names; non-test mode; approved target; `ci_game` on localhost; remote host; unknown environment; production; host-selection regression where `DB_HOST` is local but the resolved host is remote |

### 5.3 What the unit layer establishes

The unit tests isolate business rules from HTTP and PostgreSQL. They make the failure paths explicit — wrong session state, wrong seat, wrong question, wrong choice, late answer, duplicate answer, rollback, role checks and the database-wipe guard — rather than testing only the happy path. This is the layer that catches a rule regression before it reaches a request.

---

## 6. Supertest HTTP testing (tool 4)

### 6.1 The six HTTP test files

| File | Area | Representative checks |
|---|---|---|
| `auth.api.test.js` | Authentication and registration | Player registration without `password_hash`; weak-password rejection; identical 401 for wrong password and unknown school; `/auth/me` returns the account |
| `cors.api.test.js` | CORS | Approved origin receives `Access-Control-Allow-Origin`; unapproved origin does not; no-Origin request is not rejected; OPTIONS preflight is accepted |
| `docs.api.test.js` | OpenAPI and Swagger | OpenAPI 3 document with package version; exactly 26 operations; every method/path; unique operation IDs; tags/summaries/responses; every local `$ref` resolves; path parameters declared; `bearerAuth` and `hubKey` schemes; correct security per operation; 401 documented after `currentUser`; `/docs/` serves Swagger UI; docs stay public with an invalid token; no starter placeholders; no `correct_index` in the public CurrentQuestion schema; valid response fields; request-body examples |
| `example.hub.api.test.js` | Hub contract and basic routing | `/health` 200 with the database up; unknown address returns the formatted 404; `/results` requires the Hub key; listed Origin allowed; other Origin gets no permission |
| `game-session.api.test.js` | Session lifecycle | Requires at least three players before starting; plays a two-question session to completion |
| `answer-leaderboard-results.api.test.js` | Results and leaderboard | `/results` requires the Hub key; leaderboard rejects invalid limits |

### 6.2 Separate test database

The HTTP tests run with `NODE_ENV=test`. The application resolves `<DB_NAME>_test` and the guard allows only the approved test target; `DATABASE_URL` is ignored in test mode so a developer cannot accidentally point the suite at a remote database. The manual and Runner work used `bomb_pass_m4_rehearsal_test`; the demo database `bomb_pass` was never reset.

### 6.3 What the HTTP layer establishes

Supertest starts the real Express app and sends real HTTP requests through routing, middleware, authentication, validation, controllers and the JSON error handler, with PostgreSQL behind it. It covers behavior that mocks cannot: status codes, headers, CORS, body shapes, role guards, and the `/docs/` and `/openapi.json` routes.

**No separate supertest total is claimed.** The recorded run reports 22 suites and 145 tests for the combined Jest execution; the 6 HTTP files are part of that total. The archived evidence does not contain a separate HTTP-only tally, so inventing one would be dishonest.

---

## 7. Coverage (tool 5)

### 7.1 Summary

| Metric | Covered |
|---|---|
| Statements | **72.27%** |
| Branches | **48.50%** |
| Functions | **59.50%** |
| Lines | **73.19%** |

The suite enforces a 60% line threshold and passed it. Coverage was measured in the same `jest --runInBand --coverage` run that produced the 22 suites / 145 tests.

### 7.2 Lowest-covered files

| File | Statements | Branches | Functions | Lines | Main gap |
|---|---|---|---|---|---|
| `src/services/question.service.js` | 8.69% | 0% | 0% | **9.09%** | Lines 10–135: question CRUD and choice handling were exercised mainly through the API collection, not through direct Jest tests |
| `src/services/question-set.service.js` | 24.48% | 17.50% | 14.28% | **24.48%** | Lines 10–94: list/create/update/delete paths and ownership branching |

![Jest coverage summary, 72.27% statements and 73.19% lines](../M7-Evidence/Coverage/S7.1-coverage-summary-20261209.png)

*Figure 7.1 — Jest coverage summary. The image shows the `All files` row and the per-file table. Evidence E-7.1.*

### 7.3 Practical improvement discussion

The lowest coverage is concentrated in the two question-bank services, not in the security, middleware, route or gameplay layers. A focused improvement would add direct unit tests for `question.service.js` (create/update/delete, choice ordering, invalid correct index, transaction rollback) and for `question-set.service.js` (pagination envelope, sort allow-list, `include=questions`, frozen-set check, ownership branches). Those paths are now covered mainly by the 98-request collection, which proves behavior but does not isolate the branch. Branch coverage (48.50%) is the weaker number: error-path cases for a missing row, wrong owner, invalid input and rollback would raise it most. The honest target is not 100%, but moving both question services above the 60% line threshold and improving branch coverage in the session and validation services.

---

## 8. Swagger UI (tool 6)

### 8.1 Captured evidence

Four screens are captured: the Swagger UI landing page, a public `GET /health` returning 200, `GET /auth/me` without a token returning 401, and the same call with a valid HOST token returning 200. Each figure below names the screen and what it proves.

![Swagger UI landing page](../M7-Evidence/Swagger/S1-swagger-ui-overview.png)

*Figure 8.1 — Swagger UI overview: title, version, OAS 3.0, server and operation groups. Evidence E-8.1.*

![Swagger public GET /health, 200 with database up](../M7-Evidence/Swagger/S2-swagger-public-health-200.png)

*Figure 8.2 — Public `GET /health`: 200 OK with `database: "up"`. Evidence E-8.2.*

![Swagger GET /auth/me without a token, 401 AUTH_REQUIRED](../M7-Evidence/Swagger/S3-swagger-auth-me-401-no-token.png)

*Figure 8.3 — Unauthenticated `GET /auth/me`: 401 `AUTH_REQUIRED`. Evidence E-8.3.*

![Swagger GET /auth/me with a valid token, 200](../M7-Evidence/Swagger/S4-swagger-auth-me-200-valid-token.png)

*Figure 8.4 — Authenticated `GET /auth/me`: 200 with the HOST account. Evidence E-8.4.*

### 8.2 Public, unauthenticated and authenticated comparison

| Path | Caller state | Observed | Contract |
|---|---|---|---|
| `/health` | Public | 200, database up | Public, no security |
| `/auth/me` | No token | 401 `AUTH_REQUIRED` | Bearer required |
| `/auth/me` | Valid Bearer token | 200, account payload | Bearer required |
| `/auth/me` | Invalid/expired token | 401 `INVALID_TOKEN` (curl, SEC-06) | Bearer required |

**Disclosure.** The Swagger **Authorize** dialog is deliberately not shown. Its input is a plain-text bearer field; photographing it would put a live JWT into the evidence. The 200 response in Figure 8.4 is the proof that authorization succeeded. The token was obtained inside the page context, held in memory, never written to disk or printed, and the generated `curl` block was scrolled out of frame.

---

## 9. Browser and curl security checks (tool 7)

### 9.1 Method

Six checks were run against the local API with `curl` and a real browser origin header. The Hub key was read from `.env` into process memory only; it is not printed, and no evidence file contains it. The commands below use `$HUB_API_KEY` as a placeholder.

| ID | Check | Expected | Observed | Result |
|---|---|---|---|---|
| SEC-01 | `/results` without the Hub key | 401 `HUB_KEY_REQUIRED` | 401, `HUB_KEY_REQUIRED` | **PASS** |
| SEC-02 | `/results` with the valid Hub key | 200, results contract, key not echoed | 200, results array, key absent | **PASS** |
| SEC-03 | CORS preflight from the allowed origin | ACAO = `http://localhost:5173` | 204, ACAO matches | **PASS** |
| SEC-04 | CORS preflight from an unlisted origin | No ACAO header | 200, no ACAO | **PASS** |
| SEC-05 | Malformed JSON body | 400 JSON envelope, no stack trace | 400 `INVALID_JSON` | **PASS** |
| SEC-06 | Invalid Bearer token | 401 `INVALID_TOKEN` | 401 `INVALID_TOKEN` | **PASS** |

### 9.2 Commands and sanitized outputs

**SEC-01 — no Hub key**

```bash
curl -sS -i http://localhost:3001/api/v1/results
```

```http
HTTP/1.1 401 Unauthorized
content-type: application/json; charset=utf-8

{"error":{"code":"HUB_KEY_REQUIRED","message":"Send the library key in the X-Hub-Key header."}}
```

**SEC-02 — valid Hub key**

```bash
curl -sS -i -H "X-Hub-Key: $HUB_API_KEY" http://localhost:3001/api/v1/results
```

```http
HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
content-length: 3148
```

The sanitized body begins `{"game":"bomb-pass","developer":"dvlDweller","generated_at":"…","results":[…]}`. The key does not appear in the response.

**SEC-03 — allowed origin**

```bash
curl -sS -i -X OPTIONS \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type,authorization" \
  http://localhost:3001/api/v1/auth/login
```

```http
HTTP/1.1 204 No Content
access-control-allow-origin: http://localhost:5173
access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE
access-control-allow-headers: content-type,authorization
```

**SEC-04 — unlisted origin**

```bash
curl -sS -i -X OPTIONS \
  -H "Origin: http://evil.test" \
  -H "Access-Control-Request-Method: POST" \
  http://localhost:3001/api/v1/auth/login
```

```http
HTTP/1.1 200 OK
access-control-allow-origin: (not present)
```

**SEC-05 — malformed JSON**

```bash
curl -sS -i -X POST -H "Content-Type: application/json" \
  --data-binary '{"school_id":' http://localhost:3001/api/v1/auth/login
```

```http
HTTP/1.1 400 Bad Request
content-type: application/json; charset=utf-8

{"error":{"code":"INVALID_JSON","message":"The request body is not valid JSON."}}
```

No stack trace, `SyntaxError` or ORM text is returned.

**SEC-06 — invalid token**

```bash
curl -sS -i -H "Authorization: Bearer invalid-token" \
  http://localhost:3001/api/v1/auth/me
```

```http
HTTP/1.1 401 Unauthorized
content-type: application/json; charset=utf-8

{"error":{"code":"INVALID_TOKEN","message":"This token is not valid. Log in again."}}
```

### 9.3 Secret handling

- The Hub key was read from `.env` into memory; it is not printed in any command output.
- The evidence files use `$HUB_API_KEY`; a scan found no Hub key and no `eyJ…` bearer literal in the new evidence.
- The invalid-token check uses the literal `invalid-token`, not a real JWT.

---

## 10. Clean machine and live API (tool 8)

### 10.1 GitHub Actions

| Item | Value |
|---|---|
| Workflow | `.github/workflows/check.yml` — "CS 313 check" |
| Run | **#58**, ID `47479163847` |
| URL | https://github.com/dvlDweller/Bomb-Pass-api/actions/runs/47479163847 |
| Event / branch | `push` / `main` |
| Head commit | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| Created / finished | 2026-12-05 04:32:06 UTC / 04:32:51 UTC |
| Conclusion | **success** |
| Result | **26 passed, 0 failed, 1 warning** |
| Scope | **A–G only** |
| Warning | `G` — 51 of 68 commit messages start with a type |

The log records `Using the official check from SorSuAi/cs313-game-api-template`. On 2026-12-05 that official check covered A–G; **no H–O lines appear** in the run. The repository copy of `scripts/ci-check.js` supports A–O (`CHECK_WEEK` defaults to 16), but the workflow replaces it with the official copy at run time, and a new run would require a push or `workflow_dispatch`, which was outside this evidence pass.

**Disclosure.** There is **no current A–O GitHub Actions run** in this repository. The A–O criteria were not re-run for this report, and the A–G run is not relabeled as A–O. Evidence: `M7-Evidence/Actions/run-47479163847-metadata.json`, `run-47479163847-full.log`, `run-47479163847-scorecard.txt`, and `ACTIONS-AUDIT.md`.

### 10.2 Render live service

Public probes were run on 2026-12-11 against `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1`:

| Probe | Status | Time | Observed |
|---|---|---|---|
| `GET /health` | **200** | 28.42 s (cold start) | `status: ok`, `database: up`, version 1.0.0 |
| `GET /game-info` | **200** | 0.42 s | slug `bomb-pass`, version 1.0.0, Group 7 / BSCS 3-2 |
| `GET /docs/` | **200** | 0.12 s | Swagger UI HTML shell |
| `GET /openapi.json` | **200** | 0.14 s | 58,393 bytes, 19 paths, title "Bomb Pass API" |
| `GET /results` without key | **401** | 0.12 s | `HUB_KEY_REQUIRED` |

The first probe includes the free-plan cold start; the service was asleep and took 28.42 s to answer. Evidence: `M7-Evidence/Live/L1`–`L5` and `LIVE-AUDIT.md`.

**Disclosure.** The privileged six-step live gameplay smoke test was **not completed**. The live smoke collection needs `adminSchoolId`, `adminPassword` and `hubKey`; those exist only in the Render dashboard (`render.yaml` marks them `sync: false`) and were not available. The five public probes prove the deployment is reachable and its public contract and Hub-key guard work. They do not prove a live game can be played end to end, and this report does not claim that.

---

## 11. Defects found, fixes, and conclusion

The three defects below are runtime defects. Each fix commit is an ancestor of `main`; each was re-read with read-only `git show` for this report.

### D-01 — Public player list exposed full player rows

| Field | Detail |
|---|---|
| Symptom | `GET /sessions/{code}/players` returned the service's full player objects instead of a public projection. |
| Impact | Internal seat fields (player ID, user ID, status, connection metadata) could reach any caller of a public route. That is unnecessary data exposure and makes the public response shape unstable. |
| Fix | `ab415bd` — map each player to `{ nickname, score }` before responding. |
| Commit | `ab415bdb6df28cb132b45c645469c4af17501442` (2026-10-25) — `fix(sessions): limit public player fields` |
| Change | `src/controllers/game-session.controller.js`, +5 / −1 |
| Evidence | `git show ab415bd`; the public player list is also exercised by the collection and PM-040. |

### D-02 — Question-set update could modify ownership

| Field | Detail |
|---|---|
| Symptom | `PATCH /question-sets/{id}` passed the raw request body to the service. A client could include fields that were not part of the validated update contract. |
| Impact | Ownership metadata could be changed through an update request, weakening the owner-only rule and the integrity of `owner_user_id`. |
| Fix | `c3f0b0a` — use `matchedData(req, { locations: ['body'] })` so only validated body fields reach the service. |
| Commit | `c3f0b0a4c68a4cfd67df746e0238477e16f987a3` (2026-10-23) — `fix(question-sets): prevent ownership changes on update` |
| Change | `src/controllers/question-set.controller.js`, +3 / −1; the Week 11 collection was updated alongside it |
| Evidence | `git show c3f0b0a`; PM-036 later asserts that `PATCH` cannot change ownership. |

### D-03 — Late answers lost the timeout record

| Field | Detail |
|---|---|
| Symptom | When a player submitted after the deadline, the service created the TIMEOUT row(s), then threw `ANSWER_ALREADY_SUBMITTED`; the catch block rolled the transaction back, so the timeout record was not persisted. |
| Impact | A late answer could leave the game without the timeout record it had just reconciled, so later reads and scoring could disagree with what happened. |
| Fix | `63f80a4` — commit the transaction before throwing the conflict, track `committed`, and skip the rollback when the transaction is already committed; always reconcile expired answers. |
| Commit | `63f80a43c3ed67d7524ffcec1561c906717d73cf` (2026-11-29) — `fix: persist timeout records after late answers` |
| Change | `src/services/answer.service.js`, `tests/unit/answer.service.test.js`, `tests/unit/answer.timeout.test.js`; +57 / −18 |
| Evidence | `git show 63f80a4`; `answer.service.test.js` now asserts the late request creates and persists the TIMEOUT and returns `ANSWER_ALREADY_SUBMITTED`; `answer.timeout.test.js` covers idempotent timeout reconciliation. |

### 11.1 What the evidence actually supports

| Area | Result | Evidence |
|---|---|---|
| Manual Postman | **48 / 48** cases passed; 76 PNGs; 85/85 latest assertions; 89 filed checks = 86 passed + 3 failed | `M7-Evidence/Postman-Manual/` |
| Postman Collection Runner (S4.1) | **98** requests, **167 / 167** assertions, 0 failures/errors/skips | `M7-Evidence/S4.1/` |
| newman (S4.2) | **98** requests, **167 / 167** assertions, exit 0; JUnit 167 testcases | `M7-Evidence/S4.2/` |
| Jest | **22 / 22** suites, **145 / 145** tests | `M7-Evidence/Logs/jest-coverage-20261209-120333.txt` |
| Coverage | 72.27% statements, 48.50% branches, 59.50% functions, 73.19% lines | `M7-Evidence/Coverage/` |
| Swagger UI | 4 screenshots: overview, public 200, 401 without token, 200 with token | `M7-Evidence/Swagger/` |
| Security | **SEC-01 – SEC-06 all passed** | `M7-Evidence/Security/` |
| GitHub Actions | Run #58: **26 passed, 0 failed, 1 warning**, A–G only | `M7-Evidence/Actions/` |
| Live Render | 5 public probes passed; privileged six-step flow incomplete | `M7-Evidence/Live/` |
| Defects | 3 verified runtime defects with fix commits | `M7-Evidence/GIT-AUDIT.md` |

### 11.2 Conclusion

The Bomb Pass API is demonstrably working across the layers this project implemented. The full collection completed twice with 167/167 assertions, the manual pass covers 48 cases with every final assertion passing, and the Jest suite passes 145/145 tests. The six browser/curl security checks and four Swagger UI operations were performed against the local API. Separate public probes against the live Render service confirmed health, game information, Swagger UI availability, OpenAPI availability, and the Hub-key protection on `/results`. The three defect fixes show that the testing found real problems — an over-broad public response, an ownership-injection risk, and a lost timeout record — and that each was corrected and the corrected behavior is demonstrated by the filed evidence.

This is not a claim that every rubric requirement is complete. Two major rubric items remain incomplete: there is no current A–O GitHub Actions run, and the privileged six-step live gameplay smoke test could not be completed without live credentials. Additional evidence limitations are documented in Section 11.3.

### 11.3 Remaining limitations

1. **No current A–O CI run.** The latest `main` run (#58) is A–G only. A new run needs a push or `workflow_dispatch` with the current official check.
2. **Live privileged smoke incomplete.** Live admin and Hub credentials are dashboard-only; the six-step live game flow was not executed.
3. **No exported S4.1 Runner file.** The S4.1 evidence is the run ID, the Runner screenshot and the API log; a JSON/HTML export is unavailable.
4. **Swagger Authorize dialog not photographed.** Showing it would expose a live JWT; the 200 response is the proof of authorization.
5. **Coverage is uneven.** The two question-bank services remain below 30% line coverage even though their behavior is exercised by the collection.
6. **Free Render limits.** The service sleeps, uploaded covers are ephemeral, and the free database has no backups.
7. **Manual screenshots prove the UI, not the database.** Side effects are corroborated by the Runner/Newman run, not by per-case row counts.

**Evidence index:** `M7-Evidence/INDEX.md` maps every figure and claim in this report to a file and a status (COMPLETE, PARTIAL or MISSING). **Submission checklist:** `M7-Evidence/SUBMISSION-CHECKLIST.md`.
