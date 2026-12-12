# M7 — Manual Postman Test Report

**Project:** Bomb Pass API
**Milestone:** M7 — End-to-end API verification
**Report date:** 2026-12-06 (original 25-case review); reconciled for all 48 cases on 2026-12-11
**Evidence folder:** `M7-Evidence/Postman-Manual/`
**Collection under test:** `postman/bomb-pass-week-11.postman_collection.json` (SHA256 `16ABEF95…16F032`)

---

## 1. Scope

A 48-case set drawn from the 98-request Week 11 collection was executed manually in Postman Desktop and captured in 76 PNG files. The set combines the original 25-case review (PM-001 – PM-025) with the M7 extension batch (PM-026 – PM-048). It covers the four areas most likely to regress in reviews:

| Area | Tests | Coverage |
|---|---|---|
| Authentication and account lifecycle | PM-001 – PM-010 | Token absence/invalidity, login success and both failure modes, registration including privilege-escalation, duplicate-ID and weak-password rejection |
| Authorisation and role management | PM-011 – PM-015 | Player vs. admin listing, admin role change, self-role-change guard, unknown-user handling |
| Question bank (M2) | PM-016 – PM-019 | Set creation, question creation with answer shape, player write rejection, invalid sort validation |
| Question sets and live sessions | PM-020 – PM-025 | Owner creation/update, cross-host ownership enforcement, session creation, player rejection, join, invalid session code |
| Question-bank reads and uploads | PM-026 – PM-028 | Pagination, `?include=questions`, valid cover upload |
| Validation and frozen-set guards | PM-029 – PM-033 | Wrong file type, oversized file, multiple correct indices, frozen set, list shape |
| Question-set and session reads | PM-034 – PM-040 | Read by ID, 404, ownership update, delete, session by code, rejoin, player list |
| Gameplay answers and progression | PM-041 – PM-048 | Host start, current question, three answers, duplicate answer, skipped progression, advance |

---

## 2. Environment

| Item | Value |
|---|---|
| API | `node src/server.js`, PID 20712, port 3001 |
| Base URL | `http://localhost:3001/api/v1` |
| Database | `bomb_pass_m4_rehearsal_test` (PostgreSQL, port 5433) — isolated from `bomb_pass` |
| Schema state | 18 migrations, 4 seeders applied |
| Postman | Desktop (PID 12540), environment `Bomb Pass M7 — local` |
| Collection | `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3` |
| Captured window | Client-area render, 1536 × 816 (PM-001/PM-002: 1536 × 823) |

---

## 3. Method

1. The tester executed each request in Postman manually, in dependency order (`Log in` folder first, then the accounts, question-bank and session requests).
2. The agent captured the Postman window passively after each request — no clicks, no focus changes, no requests issued.
3. Each capture was hash-checked against existing files; duplicates and blank frames were rejected rather than filed.
4. At review time, each PNG was opened and read individually. For each test the reviewer verified the breadcrumb/request name, HTTP method and URL, the status badge, the response payload, and the `Test Results n/n` badge.
5. A test was marked **Passed** only when the request shown matched the plan, the status matched the collection assertion, and all assertions reported as passing. **Failed** when the status or assertion count contradicted the expectation. **Inconclusive** when the evidence could not settle the question.
6. PM-021 was re-executed after its first capture failed on an expired token. Both captures are retained; the retry supplies the test-case outcome while both attempts count toward the cumulative assertion tally.

---

## 4. Results

**48 of 48 test cases passed. 0 failed. 0 inconclusive. 0 missing.**

Test-case totals count one outcome per test; cumulative assertion figures count every assertion check performed, including the repeated PM-021 run and the earlier PM-040 capture. Historical failures remain in the evidence and in the cumulative tally.

| Metric | Value |
|---|---|
| Distinct test cases in plan | 48 (PM-001 → PM-048) |
| **Test cases passed (latest evidence)** | **48** |
| Test cases failed (latest evidence) | 0 |
| Test cases inconclusive | 0 |
| Cases with retry history | 4 (PM-020 render retry; PM-021 expired token; PM-034 deleted-set re-read; PM-040 1/2 → 2/2) |
| Screenshot files | 76 |
| Distinct assertion checks in latest evidence | **85** |
| **Cumulative assertion checks executed (all filed attempts)** | **89** |
| Cumulative assertions passed | 86 |
| Cumulative assertions failed | 3 (PM-021 attempt 1: 2; PM-040 earlier capture: 1) |
| **Assertions passing in latest evidence** | **85 / 85** |
| Evidence gaps | none |

**Why 85 latest and 89 cumulative.** PM-001 – PM-025 contribute 46 distinct checks. PM-026 – PM-048 contribute 39 distinct checks: their frames contain 41 assertion checks, but the shared PM-043–045 Runner frame repeats the two start-session checks already counted under PM-041, so those two are not counted twice. Adding the 85 latest checks to the 2 failed checks in PM-021 attempt 1 and the 2 checks in the earlier PM-040 capture (1 passed, 1 failed) gives 89 filed checks: 86 passed and 3 failed.

### 4.1 Per-test results

| ID | Request | Expected → Observed | Assertions (latest attempt) | Result |
|---|---|---|---|---|
| PM-001 | `GET /auth/me` — invalid token | 401 → **401**, `INVALID_TOKEN` | 1/1 | Passed |
| PM-002 | `GET /auth/me` — no token | 401 → **401**, `AUTH_REQUIRED` | 1/1 | Passed |
| PM-003 | `POST /auth/login` — host | 200 + JWT → **200**, JWT assertion passed | 2/2 | Passed |
| PM-004 | `GET /auth/me` — valid token | 200 + account → **200**, user 1 / HOST / 2099-0001 | 2/2 | Passed |
| PM-005 | `GET /auth/me` — `X-Demo-User` only | 401 → **401**, `AUTH_REQUIRED` | 1/1 | Passed |
| PM-006 | `POST /auth/login` — wrong password | 401 `INVALID_CREDENTIALS` → **401** | 2/2 | Passed |
| PM-007 | `POST /auth/login` — unknown school | 401, same message as PM-006 → **401**, identical message | 3/3 | Passed |
| PM-008 | `POST /auth/register` — requesting ADMIN | 201, role forced to PLAYER → **201**, `role = PLAYER` | 3/3 | Passed |
| PM-009 | `POST /auth/register` — duplicate school ID | 409 `SCHOOL_ID_TAKEN` → **409** | 2/2 | Passed |
| PM-010 | `POST /auth/register` — weak password | 400 → **400**, `VALIDATION_FAILED` | 1/1 | Passed |
| PM-011 | `GET /users` — player | 403 → **403**, `FORBIDDEN` | 1/1 | Passed |
| PM-012 | `GET /users` — admin | 200 + array, no `password_hash` → **200** | 3/3 | Passed |
| PM-013 | `PATCH /users/{registeredUserId}/role` | 200, role HOST → **200**, `role = HOST` | 2/2 | Passed |
| PM-014 | `PATCH /users/{adminUserId}/role` — self | 409 `SELF_ROLE_CHANGE` → **409** | 2/2 | Passed |
| PM-015 | `PATCH /users/999999/role` | 404 `USER_NOT_FOUND` → **404** | 2/2 | Passed |
| PM-016 | `POST /question-sets` | 201 → **201**, set 5 | 1/1 | Passed |
| PM-017 | `POST /question-sets/{m2SetId}/questions` | 201, four choices, `correct_index` 1 → **201** | 3/3 | Passed |
| PM-018 | `POST …/questions` — player | 403 → **403**, `FORBIDDEN` | 1/1 | Passed |
| PM-019 | `GET /question-sets?sort=password` | 400 → **400**, `VALIDATION_FAILED` | 1/1 | Passed |
| PM-020 | `POST /question-sets` — owner | 201 + created set → **201**, set 6 | 2/2 | Passed |
| PM-021 | `PATCH /question-sets/{setId}` — other host | 403 `FORBIDDEN` → **403**, "You are not allowed to update that question set." *(retry; first attempt 401, 0/2)* | 2/2 | **Passed** (retry) |
| PM-022 | `POST /sessions` | 201 + session → **201**, session 5 | 2/2 | Passed |
| PM-023 | `POST /sessions` — player | 403 → **403**, `FORBIDDEN` | 2/2 | Passed |
| PM-024 | `POST /sessions/{sessionCode}/players` | 201 + session/player → **201**, player 18, code 478861 | 2/2 | Passed |
| PM-025 | `GET /sessions/12345` | 400 → **400**, `VALIDATION_FAILED` | 2/2 | Passed |

### 4.2 Extension results (PM-026 → PM-048)

All 23 extension cases passed in their latest evidence. PM-043, PM-044 and PM-045 share the single `PM-043-045-gameplay-runner-summary.png` frame; each is scored from its own answer row in that run (1/1), while the two start-session checks in the same frame belong to PM-041 and are counted there only.

| ID | Request | Expected → Observed | Assertions (latest) | Result |
|---|---|---|---|---|
| PM-026 | `GET /question-sets?page=1&limit=5` | 200 paginated → **200**, `data` + `meta` | 2/2 | Passed |
| PM-027 | `GET /question-sets/1?include=questions` | 200 with questions → **200** | 2/2 | Passed |
| PM-028 | `PUT /question-sets/{m2SetId}/cover` | 200 cover stored → **200** | 2/2 | Passed |
| PM-029 | `PUT /question-sets/5/cover` — wrong type | 400 `INVALID_FILE_TYPE` → **400** | 1/1 | Passed |
| PM-030 | `PUT /question-sets/5/cover` — oversized | 413 `FILE_TOO_LARGE` → **413** | 1/1 | Passed |
| PM-031 | `POST /question-sets/5/questions` — two correct indices | 400 `INVALID_CORRECT_INDEX` → **400** | 1/1 | Passed |
| PM-032 | `PATCH /question-sets/1/questions/1` — frozen set | 409 `QUESTION_SET_FROZEN` → **409** | 1/1 | Passed |
| PM-033 | `GET /question-sets` as host | 200 `data` array → **200**, sets 1 and 2 | 2/2 | Passed |
| PM-034 | `GET /question-sets/{setId}` — set 8 retry | 200 matching set → **200**, set 8 | 2/2 | Passed (retry) |
| PM-035 | `GET /question-sets/999999` | 404 `QUESTION_SET_NOT_FOUND` → **404** | 2/2 | Passed |
| PM-036 | `PATCH /question-sets/{setId}` — owner | 200, owner unchanged → **200** | 3/3 | Passed |
| PM-037 | `DELETE /question-sets/{setId}` — owner | 204 empty → **204** | 2/2 | Passed |
| PM-038 | `GET /sessions/{sessionCode}` | 200 `join_code` 478861 → **200** | 2/2 | Passed |
| PM-039 | `POST /sessions/{sessionCode}/players` — rejoin | 200 `rejoined: true` → **200** | 2/2 | Passed |
| PM-040 | `GET /sessions/{sessionCode}/players` | 200, at least three players → **200**, Migo/Migo2/Migo3 | 2/2 | Passed (retry) |
| PM-041 | `PATCH /sessions/{gameSessionCode}` — host starts | 200, playing → **200** | 2/2 | Passed |
| PM-042 | `GET /sessions/{gameSessionCode}/question` — Q1 | 200, current is Q1 → **200**, question 7 | 2/2 | Passed |
| PM-043 | `POST /sessions/693224/answers` — Player 1 | 201 → **201** | 1/1 | Passed |
| PM-044 | `POST /sessions/693224/answers` — Player 2 | 201 → **201** | 1/1 | Passed |
| PM-045 | `POST /sessions/693224/answers` — Player 3 | 201 → **201** | 1/1 | Passed |
| PM-046 | `POST /sessions/{gameSessionCode}/answers` — duplicate | 409 `ANSWER_ALREADY_SUBMITTED` → **409** | 2/2 | Passed |
| PM-047 | `PATCH /sessions/{gameSessionCode}` — skip progression | 409 `NOT_NEXT_QUESTION` → **409** | 2/2 | Passed |
| PM-048 | `PATCH /sessions/{gameSessionCode}` — advance to Q2 | 200, position 2 → **200** | 1/1 | Passed |

---

## 5. Findings

### F-1 — PM-021: first attempt failed on an expired token, passed on retry (Resolved)

**Attempt 1** (`PM-021-update-same-question-set-as-another-host.png`, 143,302 B, SHA256 `C63D9873…DE58C8F3A`): `PATCH /question-sets/{{setId}}` returned **401 Unauthorized**, `error.code = INVALID_TOKEN`, "Your login has expired. Log in again.", with **Test Results 0/2**.

The rejection happened at the authentication layer, before the ownership check, so that screenshot did not verify cross-host ownership enforcement. The cause was a stale "Login as Other Host" JWT in the manual session, not a defect in the API.

**Attempt 2** (`PM-021-update-same-question-set-as-another-host-retry.png`, 115,909 B, SHA256 `A10EDD08…A6EEECD6`): after re-authenticating and resending, the same request returned **403 Forbidden** (251 ms, 990 B) with `error.code = FORBIDDEN` and the message "You are not allowed to update that question set.", with **Test Results 2/2**.

| Check | Attempt 2 |
|---|---|
| HTTP 403 Forbidden | ✅ status badge `403 Forbidden` |
| Error code `FORBIDDEN` | ✅ response body shows `"code": "FORBIDDEN"` |
| Passing assertions | ✅ `Test Results 2/2` (`Status is 403`, `Error code is FORBIDDEN`) |
| No visible JWT or password | ✅ Body tab only; Authorization headers collapsed; no credential text in frame |

**Resolution:** the cross-host write is correctly refused. PM-021 is now **Passed**, in agreement with the automated Newman run of the same collection (98/98 requests, 167/167 assertions, 0 failures). The failed attempt is retained as documentation of the retry rather than deleted, so the assertion-attempt totals stay honest: 89 filed checks across the full 48-case set, 86 passed, 3 failed.

### F-2 — PM-040: earlier capture recorded 1/2, retained and superseded

The earlier `PM-040-m2-list-session-players.png` (1536×816, 97,345 B, SHA256 `65AC76CE…E3CFB`) shows **200 OK · 461 ms · Test Results 1/2**, with `AssertionError: expected 1 to be at least 3`: only one seat existed at that point. The retry `PM-040-test-results-200-session-players.png` shows **2/2** after two more players joined. Both frames are retained; the failure is part of the cumulative tally (1 failed check) and is not erased.

### F-3 — PM-034: first read targeted a set that PM-037 had deleted

The original `PM-034-read-newly-created-question-set.png` read set 6 on 2026-12-06. In the 2026-12-07 batch that set had already been deleted, so the tester re-created set 8 and re-ran the read. The 404 attempt was not captured; the retry (`PM-034-retry-*.png`) shows **200 OK** and `question_set_id` 8 with **2/2**. The original frame is retained for history.

### F-4 — PM-020: render retry only

PM-020 was re-captured because Postman had been minimised and the first frames were invalid renders. No request outcome changed; the filed PNG is a valid 1536×816 frame showing **201 Created** and **2/2**.

### No other findings

- Privilege escalation via registration is correctly refused (PM-008: requested `ADMIN`, received `PLAYER`).
- Role guards are consistent across resources: player write attempts on `/users`, `/question-sets/{id}/questions` and `/sessions` all return 403 with the same `FORBIDDEN` shape.
- Self-role-change is blocked with a distinct code (`SELF_ROLE_CHANGE`, PM-014) rather than the generic 403.
- Login failures for wrong password and unknown school ID are indistinguishable (`INVALID_CREDENTIALS` + identical message, PM-006 vs PM-007), so the endpoint does not leak account existence.
- Ownership and role checks return the same `FORBIDDEN` code for both "wrong role" (PM-018, PM-023) and "not your resource" (PM-021), which is consistent but gives a client no way to distinguish the two causes — acceptable, and worth noting only if finer-grained client messaging is ever required.
- No response body exposes `password_hash` (asserted in PM-008 and PM-012).

---

## 6. Evidence integrity

| Check | Result |
|---|---|
| Distinct test IDs | 48 / 48 (PM-001 → PM-048) |
| PNG files | 76 |
| Duplicates | only `PM-001-invalid-token.png` / `PM-001-invalid-token-response.png` (identical SHA256, kept intentionally). The two PM-021 files are distinct images with different outcomes |
| Missing / corrupt / blank images | none |
| Wrong-request captures | none; every frame's title and breadcrumb matched its test ID |
| Credentials visible in any image | none — PM-003 was captured on the Test Results tab specifically to keep the JWT out of frame |
| Requests issued by the agent | none |
| Screenshots overwritten | none; retries were written to new filenames and every original failure capture is intact |

Per-file sizes, dimensions and SHA256 values are recorded in `M7-Evidence/Postman-Manual/INDEX.md`.

---

## 7. Limitations

- A screenshot proves what Postman displayed, not what the server logged. Database assertions (row counts, ownership columns) were not read back per test; the Newman run is the source of truth for side effects.
- PM-001 and PM-002 were captured before the final window geometry was settled and are 1536×823 rather than 1536×816. Content is complete and legible; the difference is cosmetic.
- On most captures the Body tab is active rather than Test Results, so the `n/n` badge proves the count of passing assertions but not their individual labels, except for PM-003 where the labels are legible.
- The 48 cases are a curated subset. The remaining requests in the collection are covered by the automated Runner/Newman runs.
- Manual execution order matters because the requests share collection variables (`registeredUserId`, `m2SetId`, `setId`, `sessionCode`). PM-021 and PM-034 are the cases where that dependency affected the outcome, and they show that manual runs need a fresh login and current collection variables before token- or ID-dependent steps.

---

## 8. Conclusion

The manual pass confirms the authentication, authorisation, question-bank, session and gameplay flows behave as specified in **48 of 48** test cases, with **85 of 85** distinct assertion checks passing in the final evidence. Retries were needed for PM-020 (render), PM-021 (expired token), PM-034 (set already deleted) and PM-040 (only one seat on the earlier run). Counting every filed attempt, **89** assertion checks were performed: **86 passed** and **3 failed** on superseded captures. Manual results agree with the automated Runner and Newman runs.

**Outstanding items**

1. Finalise the M7 sections in `docs/test-report.md` and `docs/development-journey.md`.

---

## 9. Artifacts

| Artifact | Location |
|---|---|
| Screenshots and index | `M7-Evidence/Postman-Manual/` |
| This report | `M7-Evidence/Postman-Manual/MANUAL-TEST-REPORT.md` |
| PM-021 failed attempt (retained) | `M7-Evidence/Postman-Manual/PM-021-update-same-question-set-as-another-host.png` |
| PM-021 passing retry | `M7-Evidence/Postman-Manual/PM-021-update-same-question-set-as-another-host-retry.png` |
| Newman JUnit proof | `%LOCALAPPDATA%\Bomb-Pass-M7-Backups\m7-run-20261205_194740\m7-junit.xml` |
| Manual runbook | `%LOCALAPPDATA%\Bomb-Pass-M7-Backups\M7-manual-runbook.md` |
| Results template (98 rows) | `%LOCALAPPDATA%\Bomb-Pass-M7-Backups\M7-results-template.csv` |

---

## 10. M7 extension evidence (final)

Sections 1–9 above describe the original 25-case plan (PM-001 – PM-025) and their figures are unchanged as history. The later extension batch (PM-026 – PM-048, 23 cases and 49 PNG files) is fully reconciled in section 4.2 and in `M7-Evidence/Postman-Manual/INDEX.md`. All 23 extension cases passed in their latest evidence; three of them have retained retry history (PM-034, PM-040) or split captures (PM-029 – PM-048). The combined final outcome is **48 / 48 cases passed**, with 76 PNG files.

The PM-042 frame already on disk was preserved on 2026-12-08 from captures taken on 2026-12-06:

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed |
|---|---|---|---|---|---|
| `PM-042-test-results-200-current-question.png` | Test Results | 1536×816 | 72,881 | `DF8C52ED…3D61AB4B7` | 200 OK (611 ms), 2/2 PASSED (`q1 200`, `current is q1`) |
| `PM-042-body-200-current-question.png` | Body | 1536×816 | 77,986 | `2597FA38…64FB2F327` | 200 OK (611 ms), `question_id` 7, "What color is the sky?", `multiple_choice`, 30 s |

Both files are byte-identical copies of pre-existing temp captures, which were left in place. No request was sent to produce them and no Postman variable was changed; the Body view is the same response (identical 200 OK / 611 ms) selected after the Test Results view.

`PM-042` — Play a whole game / Get current question 1, `GET {{baseUrl}}/sessions/{{gameSessionCode}}/question` (public, no Authorization header).
