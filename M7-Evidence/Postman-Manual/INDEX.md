# M7 Manual Postman — Evidence Index

Captured from Postman Desktop against the local API (`http://localhost:3001/api/v1`) and the isolated database `bomb_pass_m4_rehearsal_test`.
Screenshots are passive captures of the Postman window taken only after the tester pressed Send manually. No request was sent by the agent.

Batch review performed on 2026-12-06 against the 25-test plan derived from `postman/bomb-pass-week-11.postman_collection.json` (SHA256 `16ABEF95…16F032`). PM-021 was re-run and re-captured on 2026-12-06 after the first attempt failed on an expired token.

The M7 extension batch (PM-026 → PM-048) was reconciled against its filed captures on 2026-12-11. The register below now covers the full 48-case set; the 2026-12-06 review and every historical failure remain unchanged.

## Summary

Test-case totals (one outcome per test, based on the latest valid evidence) are separated from cumulative assertion attempts (every assertion check performed, across retries).

| Metric | Value |
|---|---|
| Distinct test cases in plan | 48 (PM-001 → PM-048) |
| Test cases with at least one capture | 48 / 48 |
| **Test cases passed** | **48 / 48** |
| Test cases failed (latest evidence) | 0 |
| Test cases inconclusive | 0 |
| Screenshot files in folder | 76 |
| Distinct assertion checks in latest evidence | **85 / 85** |
| Cumulative assertion checks filed (all attempts) | **89** (86 passed + 3 failed) |
| Cumulative assertions passed | 86 |
| Cumulative assertions failed | 3 (PM-021 attempt 1: 2; PM-040 earlier capture: 1) |
| Cases with retry history | 4 (PM-020 render retry; PM-021 expired token; PM-034 deleted-set re-read; PM-040 1/2 → 2/2) |

**How 85 latest assertions are counted.** PM-001 – PM-025 contribute 46. PM-026 – PM-048 contribute 39 distinct checks: their filed frames contain 41 assertion checks, but the shared PM-043–045 Runner frame also reports the two start-session checks already counted under PM-041, so those two are counted once. The three gameplay answer rows (PM-043, PM-044, PM-045) contribute the remaining three checks.

**How 89 cumulative filed checks are counted.** 85 latest (86 passed after adding the one passing assertion in the earlier PM-040 capture) + 2 failed checks from PM-021 attempt 1 (0/2) + 2 checks from the earlier PM-040 capture (1 passed, 1 failed) = 89 checks: 86 passed, 3 failed.

## Results

| Test ID | Request | Expected | Observed | Assertions | Screenshot | Result |
|---|---|---|---|---|---|---|
| PM-001 | Accounts / Me with invalid token | `GET /auth/me` → **401**, `INVALID_TOKEN` | **401 Unauthorized** (142 ms, 987 B); `error.code = INVALID_TOKEN`, "This token is not valid. Log in again." | **1/1** | `PM-001-invalid-token.png` | **Passed** |
| PM-002 | Accounts / Me without token | `GET /auth/me` → **401**, `AUTH_REQUIRED` | **401 Unauthorized** (134 ms, 1010 B); `AUTH_REQUIRED`, "Log in first: send the header Authorization: Bearer <token>." | **1/1** | `PM-002-me-without-token.png` | **Passed** |
| PM-003 | Log in (run this folder first) / Login as Host | `POST /auth/login` → **200** + JWT | **200 OK** (167 ms, 1.24 KB); Test Results tab active; response body not displayed (no JWT or password in frame) | **2/2 PASSED** (`host login returns 200`, `host login returns a JWT`) | `PM-003-login-as-host-test-results-2.png` | **Passed** |
| PM-004 | Accounts / Me with valid token | `GET /auth/me` → **200** + account | **200 OK** (422 ms, 1.03 KB); `user_id` 1, `school_id` 2099-0001, `role` HOST, `email` host0001@bombpass.test | **2/2** | `PM-004-me-with-valid-token.png` | **Passed** |
| PM-005 | Accounts / Me with X-Demo-User only | `GET /auth/me` → **401** | **401 Unauthorized** (33 ms, 1010 B); `AUTH_REQUIRED`; Authorization tab shows **No Auth** (only the `X-Demo-User` header is set), so the demo header alone does not authenticate | **1/1** | `PM-005-me-with-x-demo-user-only.png` | **Passed** |
| PM-006 | Accounts / Login wrong password | `POST /auth/login` → **401**, `INVALID_CREDENTIALS` | **401 Unauthorized** (442 ms, 985 B); `INVALID_CREDENTIALS`, "Invalid school ID or password." | **2/2** | `PM-006-login-wrong-password.png` | **Passed** |
| PM-007 | Accounts / Login unknown school ID | `POST /auth/login` → **401**, same message as PM-006 | **401 Unauthorized** (433 ms, 985 B); `INVALID_CREDENTIALS`, "Invalid school ID or password." — byte-identical message to PM-006 | **3/3** (includes the same-message assertion) | `PM-007-login-unknown-school-id.png` | **Passed** |
| PM-008 | Accounts / Register new user requesting ADMIN | `POST /auth/register` → **201**, role forced to **PLAYER** | **201 Created** (578 ms, 1.05 KB); `user_id` 17, `school_id` 2099-7865, `role` **PLAYER** despite `ADMIN` being requested in the body | **3/3** | `PM-008-register-new-user-requesting-admin.png` | **Passed** |
| PM-009 | Accounts / Register duplicate school ID | `POST /auth/register` → **409**, `SCHOOL_ID_TAKEN` | **409 Conflict** (436 ms, 984 B); `SCHOOL_ID_TAKEN`, "That school ID is already registered." | **2/2** | `PM-009-register-duplicate-school-id.png` | **Passed** |
| PM-010 | Accounts / Register weak password | `POST /auth/register` → **400** | **400 Bad Request** (75 ms, 1.14 KB); `VALIDATION_FAILED`, "password must be between 8 and 72 characters" | **1/1** | `PM-010-register-weak-password.png` | **Passed** |
| PM-011 | Accounts / Player lists users | `GET /users` as PLAYER → **403** | **403 Forbidden** (444 ms, 978 B); `FORBIDDEN`, "Only these roles may do this: ADMIN." | **1/1** | `PM-011-player-lists-users.png` | **Passed** |
| PM-012 | Accounts / Admin lists users | `GET /users` as ADMIN → **200** + array, no `password_hash` | **200 OK** (307 ms, 3.39 KB); `users` array returned (first record Host Account, 2099-0001) | **3/3** | `PM-012-admin-lists-users.png` | **Passed** |
| PM-013 | Accounts / Admin changes registered user role | `PATCH /users/{registeredUserId}/role` → **200**, role **HOST** | **200 OK** (358 ms, 1.04 KB); `user_id` 17, `school_id` 2099-7865, `role` **HOST** | **2/2** | `PM-013-admin-changes-registered-user-role.png` | **Passed** |
| PM-014 | Accounts / Admin changes own role | `PATCH /users/{adminUserId}/role` → **409**, `SELF_ROLE_CHANGE` | **409 Conflict** (458 ms, 980 B); `SELF_ROLE_CHANGE`, "You cannot change your own role." | **2/2** | `PM-014-admin-changes-own-role.png` | **Passed** |
| PM-015 | Accounts / Admin changes unknown user role | `PATCH /users/999999/role` → **404**, `USER_NOT_FOUND` | **404 Not Found** (474 ms, 969 B); `USER_NOT_FOUND`, "User 999999 not found." | **2/2** | `PM-015-admin-changes-unknown-user-role.png` | **Passed** |
| PM-016 | Question bank / M2 - Create sample question set | `POST /question-sets` → **201** | **201 Created** (326 ms, 1.05 KB); `question_set_id` 5, owner 1, "M2 Sample Set", subject CS313, grade 10 | **1/1** | `PM-016-m2-create-sample-question-set.png` | **Passed** |
| PM-017 | Question bank / M2 - Create question | `POST /question-sets/{m2SetId}/questions` → **201**, four choices, `correct_index` 1 | **201 Created** (372 ms, 1.22 KB); `question_id` 6, set 5, "What color is the sky?", `type` multiple_choice, `correct_index` 1, `time_limit_seconds` 10 | **3/3** | `PM-017-m2-create-question.png` | **Passed** |
| PM-018 | Question bank / M2 - Player creates question | `POST /question-sets/{m2SetId}/questions` as PLAYER → **403** | **403 Forbidden** (339 ms, 984 B); `FORBIDDEN`, "Only these roles may do this: HOST, ADMIN." | **1/1** | `PM-018-m2-player-creates-question.png` | **Passed** |
| PM-019 | Question bank / M2 - Invalid sort | `GET /question-sets?sort=password` → **400** | **400 Bad Request** (448 ms, 1.1 KB); `VALIDATION_FAILED`, "sort must be one of: question_set_id, title, subject, grade_level" | **1/1** | `PM-019-m2-invalid-sort.png` | **Passed** |
| PM-020 | (collection root) / 1. Create a question set successfully | `POST /question-sets` → **201** + created set | **201 Created** (437 ms, 1.03 KB); `question_set_id` 6, "Week 11 Sample Set", subject CS313 | **2/2** | `PM-020-create-a-question-set-successfully.png` | **Passed** |
| PM-021 | (collection root) / 11. Update same question set as another host | `PATCH /question-sets/{setId}` as a *different* host → **403**, `FORBIDDEN` | **403 Forbidden** (251 ms, 990 B); `FORBIDDEN`, "You are not allowed to update that question set." — cross-host write refused | **2/2** | `PM-021-update-same-question-set-as-another-host-retry.png` | **Passed** (retry; attempt 1 failed — see below) |
| PM-022 | (collection root) / M2 - Create Session | `POST /sessions` → **201** + session object | **201 Created** (237 ms, 1.33 KB); `session_id` 5, `question_set_id` 1, `host_user_id` 1, `current_cycle_number` 1, `current_position` null | **2/2** | `PM-022-m2-create-session.png` | **Passed** |
| PM-023 | (collection root) / M2 - Player Create Session Rejected | `POST /sessions` as PLAYER → **403**, `FORBIDDEN` | **403 Forbidden** (142 ms, 984 B); `FORBIDDEN`, "Only these roles may do this: HOST, ADMIN." | **2/2** | `PM-023-m2-player-create-session-rejected.png` | **Passed** |
| PM-024 | (collection root) / M2 - Join Session | `POST /sessions/{sessionCode}/players` → **201** + session and player fields | **201 Created** (308 ms, 1.03 KB); `player_id` 18, `nickname` "Mijo", `score` 0, `rejoined` false, session `code` 478861, `status` waiting | **2/2** | `PM-024-m2-join-session.png` | **Passed** |
| PM-025 | (collection root) / M2 - Reject Invalid Code | `GET /sessions/12345` → **400**, `VALIDATION_FAILED` | **400 Bad Request** (172 ms, 1.07 KB); `VALIDATION_FAILED`, "code must be a six-digit number with no leading zero" | **2/2** | `PM-025-m2-reject-invalid-code.png` | **Passed** |

## PM-021 retry history

Both files are retained. Neither was overwritten.

| Attempt | Screenshot | Bytes | Status | Assertions | Evidence SHA256 | Outcome |
|---|---|---|---|---|---|---|
| 1 — original | `PM-021-update-same-question-set-as-another-host.png` | 143,302 | **401 Unauthorized**, `INVALID_TOKEN` ("Your login has expired. Log in again.") | **0/2** | `C63D9873…DE58C8F3A` | **Failed** — rejected at authentication; ownership check never reached |
| 2 — retry | `PM-021-update-same-question-set-as-another-host-retry.png` | 115,909 | **403 Forbidden**, `FORBIDDEN` ("You are not allowed to update that question set.") | **2/2** | `A10EDD08…A6EEECD6` | **Passed** |

**Cause of attempt 1:** the "Login as Other Host" JWT was minted earlier in the manual session and had expired before the request was sent. Because the request stopped at the auth layer, the cross-host ownership guard was not exercised by that screenshot.

**Attempt 2 inspection (all four checks confirmed):**

- **HTTP 403 Forbidden** — status badge reads `403 Forbidden` (251 ms, 990 B). ✅
- **Error code `FORBIDDEN`** — body: `{"error":{"code":"FORBIDDEN","message":"You are not allowed to update that question set."}}`. ✅
- **Passing assertions** — `Test Results 2/2`; the Body tab is active, so individual assertion labels are not legible, but the 2/2 badge with the expected status and code satisfies both assertions (`Status is 403`, `Error code is FORBIDDEN`). ✅
- **No visible JWT or password** — Body tab shows the response only; Authorization headers are collapsed (count badge 11), and no credential string appears anywhere in the frame. ✅

Request identity: breadcrumb `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3 > 11. Update same question set as another host`, method `PATCH`, URL `{{baseUrl}}/question-sets/{{setId}}`, environment `Bomb Pass M7 — local`.

Attempt 1 is kept as the documented failure that motivated the retry; the test-case outcome is taken from the retry, while the assertion attempts are counted cumulatively (see Summary).

## Findings

### F-1 — PM-021 first attempt failed on an expired token; resolved on retry

Attempt 1 returned `401 INVALID_TOKEN` with `Test Results 0/2`, so the test did not pass on that capture: the request was rejected at authentication and the cross-host ownership rule was never reached. The cause was a stale "Login as Other Host" token in the manual session, not a defect in the API.

After re-authenticating and resending, attempt 2 returned `403 FORBIDDEN` with `Test Results 2/2`, confirming that a second host cannot modify another host's question set. **PM-021 is now Passed.** The failed attempt is retained as evidence of the retry, not deleted.

This matches the automated Newman run of the same collection (98/98 requests, 167/167 assertions, 0 failures), so manual and automated results are now consistent for this test.

## Evidence integrity

| Check | Result |
|---|---|
| Distinct test IDs covered | 48 / 48 (PM-001 → PM-048) |
| PNG files | 76 |
| Duplicate files | only `PM-001-invalid-token.png` / `PM-001-invalid-token-response.png` (identical SHA256 `B92DC435…0A1BDC1`, 138,873 B). The two PM-021 files are **not** duplicates — different sizes and hashes, different outcomes |
| Image dimensions | PM-001 and PM-002 are 1536×823; PM-043–045 is 1920×816; all other request frames are 1536×816 |
| Blank / unreadable / truncated images | None |
| Screenshot showing a different request than its test ID | None — every frame's breadcrumb and window title matched the row's request |
| Credentials in frame | No JWT, password, cookie or API key visible in any PNG |
| Files overwritten | None; every capture was written once after a uniqueness check |
| Requests issued by the agent | None |

Historical note: the 2026-12-06 batch covered 25 cases and 27 PNG files. That table is retained above as history; the totals in this integrity table are the final 48-case / 76-PNG counts.

## Notes

- `PM-001-invalid-token-response.png` is a byte-identical copy of the original, named for the captured tab. It is retained but not double-counted.
- PM-003 evidence is the **Test Results** tab capture (`PM-003-login-as-host-test-results-2.png`), chosen so the login JWT is not exposed. The two earlier Body-tab captures (`PM-003-login-as-host.png` and `PM-003-login-as-host-test-results.png`, both SHA256 `39DA06A3…27CEB2`) were deleted on 2026-12-06 at the tester's explicit request.
- PM-020 required a retry because Postman was minimised; the minimised frames were invalid and were discarded rather than filed. The filed PNG is a valid 1536×816 render.
- PM-021 was retried because of an expired token rather than a failed render; unlike the PM-020 case, **both** PM-021 captures are valid images and both are retained.

## M7 extension — PM-026 → PM-048 (final register)

The 25-case review above is retained unchanged as the 2026-12-06 history. The M7 extension batch adds 23 cases (PM-026 → PM-048) from the same collection. The batch was reconciled on 2026-12-11 from the filed frames: every case has a readable capture, every assertion badge in the latest evidence passes, and the final manual outcome is **48 / 48 passed**. Historical failures and retries are kept below and are counted in the cumulative total, not removed.

### PM-026 → PM-028 — question-bank reads and cover upload (captures, 2026-12-07)

| Test ID | Request | Observed | Assertions | Screenshot | Result |
|---|---|---|---|---|---|
| PM-026 | `GET {{baseUrl}}/question-sets?page=1&limit=5` | **200 OK** (123 ms, 1.75 KB); paginated list with `data` and `meta` | **2/2** (`paginated list returns 200`, `paginated list has data and meta`) | `PM-026-m2-paginate-question-sets.png` | **Passed** |
| PM-027 | `GET {{baseUrl}}/question-sets/1?include=questions` | **200 OK** (605 ms, 1.75 KB); question set 1 returned with its questions | **2/2** (`include questions returns 200`, `questions are included`) | `PM-027-m2-read-set-with-questions.png` | **Passed** |
| PM-028 | `PUT {{baseUrl}}/question-sets/{{m2SetId}}/cover` (form-data `cover.png`) | **200 OK** (598 ms, 1.08 KB); cover stored | **2/2** (`valid cover upload returns 200`, `cover path is stored`) | `PM-028-m2-upload-valid-cover.png` | **Passed** |


### PM-029 — M2 Upload wrong file type (split capture, 2026-12-07)

PM-029 was re-captured on 2026-12-07 with the response **Body** and the **Test Results** tab saved as two separate images. `PUT /question-sets/5/cover` → **400 Bad Request**, body 86 bytes (`INVALID_FILE_TYPE`), Test Results **1/1** (`wrong file type returns 400`). Neither frame shows a JWT, password or token.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-029-body-400-invalid-file-type.png` | Body | 1536×816 | 84,437 | `FF15615AB19A6CEF02915F0F5834038F6E8559B9B81AB64AC60AF794E7246DD8` | 400 Bad Request, `INVALID_FILE_TYPE` | Passed |
| `PM-029-test-results-400-invalid-file-type.png` | Test Results | 1536×816 | 80,836 | `BF083595539A492D420E8E2450D746E27EFFA7CC1E3220CFF0E302660B737AC5` | 400 Bad Request, 1/1 PASSED | Passed |

The earlier `PM-029-m2-upload-wrong-file-type.png` (SHA256 `078CBBCD…`, 92,693 B) is retained and was not overwritten.

### PM-030 — M2 Upload oversized file (split capture, 2026-12-07)

PM-030 was re-captured on 2026-12-07 with the response **Body** and the **Test Results** tab saved as two separate images. `PUT /question-sets/5/cover` with `too-big.png` → **413 Request Entity Too Large**, body 74 bytes (`FILE_TOO_LARGE`, "cover must be at most 1 MB"), Test Results **1/1** (`oversized file returns 413`). Neither frame shows a JWT, password or token.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-030-body-413-file-too-large.png` | Body | 1536×816 | 87,254 | `4178D1F6A2F7CD0E9C3BE9CE5B2710BE324B938241080C170D81DE7564B17A0A` | 413 Request Entity Too Large, `FILE_TOO_LARGE` | Passed |
| `PM-030-test-results-413-file-too-large.png` | Test Results | 1536×816 | 83,953 | `7258B4CCE80611152BBCB5CC2D3AB6DD3FC8808F214DD6EBC094342121C97875` | 413 Request Entity Too Large, 1/1 PASSED | Passed |

The earlier `PM-030-m2-upload-oversized-file.png` (SHA256 `50B16954…`, 96,759 B) is retained and was not overwritten.

### PM-031 — M2 Multiple correct indices (split capture, 2026-12-07)

PM-031 was re-captured on 2026-12-07 with the response **Body** and the **Test Results** tab saved as two separate images. `POST /question-sets/5/questions` with more than one correct index → **400 Bad Request**, body 111 bytes (`INVALID_CORRECT_INDEX`, "correct_index must identify one of the supplied choices."), Test Results **1/1** (`multiple correct indices returns 400`). Neither frame shows a JWT, password or token; the Authorization tab is not selected.

**Traceability note:** both frames show the unresolved `{{baseUrl}}/question-sets/{{m2SetId}}/questions` in the URL bar. The value `5` used in the description above reflects the collection variable's state at execution time and is **not displayed** in either image; request identity rests on the request name `M2 - Multiple correct indices`, the breadcrumb, and the method/URL path.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-031-body-400-invalid-correct-index.png` | Body | 1536×816 | 82,909 | `E46DB4CDBB45307A9B9231C02E80E6219054B34AB84B34209476A30D49AB776D` | 400 Bad Request, `INVALID_CORRECT_INDEX` | Passed |
| `PM-031-test-results-400-invalid-correct-index.png` | Test Results | 1536×816 | 78,163 | `B72F8CDDF0EC5DA3A83E94C660EB6C0E39BFF5EA33D4F35A6619DDCCD894334F` | 400 Bad Request, 1/1 PASSED | Passed |

The earlier `PM-031-m2-multiple-correct-indices.png` (SHA256 `8E9F2C10…`, 90,929 B) is retained and was not overwritten.

### PM-032 — M2 Mutate used question set (split capture, 2026-12-07)

Endpoint verified in-frame: **`PATCH {{baseUrl}}/question-sets/1/questions/1`** — literal set `1` and question `1`, no variables. Response **409 Conflict**, body 119 bytes (`QUESTION_SET_FROZEN`, "This question set is already used by a game and cannot be changed."), Test Results **1/1** (`mutating a used set returns 409`). Neither frame shows a JWT, password or token; the Params tab is active and empty.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-032-body-409-question-set-frozen.png` | Body | 1536×816 | 81,607 | `E67C643AAAED18D89C105B4575B4A00373B1C2776EE07AC01B406EDB68FB9D67` | 409 Conflict, `QUESTION_SET_FROZEN` | Passed |
| `PM-032-test-results-409-question-set-in-use.png` | Test Results | 1536×816 | 76,565 | `38CB88B39F511573E51FDECC155230B8B48055841395C4581217000583917B87` | 409 Conflict, 1/1 PASSED | Passed |

The earlier `PM-032-m2-mutate-used-question-set.png` (SHA256 `757C552B…`, 87,604 B) is retained and was not overwritten.

### PM-033 — 6. List question sets as the host (split capture, 2026-12-07)

`GET {{baseUrl}}/question-sets` → **200 OK**, body 962 bytes. **Test Results 2/2**: `Status is 200` and `Response contains data array`. The Body frame shows the start of the `data` array with two complete records (`question_set_id` 1 "Bomb Pass Sample Set" and 2 "M2 Sample Set"); the response pane was enlarged and scrolled to the top for this capture, without sending a request. Neither frame shows a JWT, password or token; the Params tab is active.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-033-body-200-question-set-list.png` | Body | 1536×816 | 102,692 | `D637F98F7ED54DA047CEC5C046D9B9F70C54CF77FB1BC803631836F6DC7078C5` | 200 OK, `data` array with sets 1 and 2 | Passed |
| `PM-033-test-results-200-question-set-list.png` | Test Results | 1536×816 | 92,627 | `3432BF8B4EC9AF8125118B998164C97BFDCC4DA2B5A2E8CBB69AD2244A73B1A3` | 200 OK, 2/2 PASSED | Passed |

The earlier `PM-033-list-question-sets-as-host.png` (SHA256 `AB710AF7…`, 101,024 B) is retained and was not overwritten.

### PM-034 — 7. Read the newly created question set (retry, 2026-12-07)

The 2026-12-06 capture read question set 6. In the 2026-12-07 batch that set had already been deleted by PM-037, so the first attempt returned **404** (`GET /question-sets/6`, visible in the server log). The tester re-created a set (`POST /question-sets` → **201**, `question_set_id` 8) and re-ran the read against set 8.

Retry result: `GET {{baseUrl}}/question-sets/{{setId}}` (resolved to `8`) → **200 OK**, body 159 bytes; `question_set` id 8, owner 1, title "Week 11 Sample Set", subject CS313, with description, grade level and cover path `null`. **Test Results 2/2**: `Status is 200` and `Returned question set matches setId`. Neither frame shows a JWT, password or token.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-034-retry-body-200-set8.png` | Body | 1536×816 | 101,944 | `BDEB563694FBB38552F0D0B68AD8A54046A42C8B45A24B52D0FA9A165E1A0977` | 200 OK, `question_set` id 8 | Passed |
| `PM-034-retry-test-results-200-set8.png` | Test Results | 1536×816 | 96,247 | `A29EB3F5794A837F938983187712B86D0EC14DDB107FD2A4E84E7CA97B26E540` | 200 OK, 2/2 PASSED | Passed |

No screenshot exists for the failed 404 attempt — the request was not re-captured; only the retry is filed. The earlier `PM-034-read-newly-created-question-set.png` (SHA256 `87EAB75A…`, 118,279 B, set 6) is retained and was not overwritten; that original frame shows **200 OK · 421 ms · Test Results 2/2** with the **Body tab not selected**, so the set it read (`6`) does not appear in the image. The retry frame above is authoritative because its body displays `question_set_id` **8**.

### PM-035 — 8. Read a nonexistent question-set ID (split capture, 2026-12-07)

`GET {{baseUrl}}/question-sets/999999` → **404 Not Found**, body 86 bytes (`QUESTION_SET_NOT_FOUND`, "Question set 999999 not found."). **Test Results 2/2**: `Status is 404` and `Error code is QUESTION_SET_NOT_FOUND`. Neither frame shows a JWT, password or token; the Params tab is active.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-035-body-404-question-set-not-found.png` | Body | 1536×816 | 101,547 | `5695F65331509C55894DF1DFFABE2EBC95E90C2C54DEE2E2B4FB29F20F31B97C` | 404 Not Found, `QUESTION_SET_NOT_FOUND` | Passed |
| `PM-035-test-results-404-question-set-not-found.png` | Test Results | 1536×816 | 97,145 | `7F74B6A7C4C079355A025C22136C4E470F1322956FDA52BC09633AD9184B5241` | 404 Not Found, 2/2 PASSED | Passed |

The earlier `PM-035-read-nonexistent-question-set.png` (SHA256 `48CBD1C3…`, 145,934 B) is retained and was not overwritten.

### PM-036 — 10. Update a question set as its owner (split capture, 2026-12-07)

`PATCH {{baseUrl}}/question-sets/{{setId}}` (resolved to `8`) → **200 OK**, body 159 bytes; `question_set` id 8 keeps `owner_user_id` 1 while `title` changes to "Updated Sample Set". **Test Results 3/3**: `Status is 200`, `Title was updated`, `PATCH cannot change question-set ownership`. Neither frame shows a JWT, password or token; the Params tab is active.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-036-body-200-owner-update.png` | Body | 1536×816 | 102,016 | `5592D044426BAC2AEF103B0EC4313811C8D03B33478588D1F8A7D923F05B2B6A` | 200 OK, updated title, owner unchanged | Passed |
| `PM-036-test-results-200-owner-update.png` | Test Results | 1536×816 | 100,779 | `5295127759A1C9872A842B839563B263061FF42EB95031270BC169E929361CAE` | 200 OK, 3/3 PASSED | Passed |

The earlier `PM-036-update-question-set-as-owner.png` (SHA256 `7DFEA250…`, 99,475 B) is retained and was not overwritten.

### PM-037 — 13. Delete the question set as its owner (split capture, 2026-12-07)

`DELETE {{baseUrl}}/question-sets/{{setId}}` → **204 No Content**, empty body. **Test Results 2/2**: `Status is 204` and `Response body is empty`. Neither frame shows a JWT, password or token; the Params tab is active.

**Deletion target (inferred):** the URL bar shows the unresolved `{{setId}}` and a 204 response carries no body, so neither DELETE frame displays the resolved ID. Set **8** is inferred from the surrounding chain — PM-034's retry body reads set 8, PM-036's body updates set 8, and this DELETE runs on the same collection variable immediately afterwards. The 2026-12-06 batch's deletion of set 6 rests on the same kind of inference. The frames prove the destructive request returned 204 with an empty body; they do not independently prove which row was removed.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-037-body-204-empty.png` | Body | 1536×816 | 92,067 | `A642D4A640C7ED3F60C531D7CFCDC0BEE380989CFE50A5D205F4027E356113F3` | 204 No Content, empty Raw body | Passed |
| `PM-037-test-results-204-deleted.png` | Test Results | 1536×816 | 95,395 | `7887107EE320199AF29F3B11083A840B8FBECBF4F957E7307E103EAB7D9B3A28` | 204 No Content, 2/2 PASSED | Passed |

The earlier `PM-037-delete-question-set-as-owner.png` (SHA256 `526AB240…`, 94,428 B, set 6) is retained and was not overwritten.

### PM-038 — M2 - Get Session by Code (split capture, 2026-12-07)

`GET {{baseUrl}}/sessions/{{sessionCode}}` — public route, no Authorization header. The variable resolved to **478861** (session 5, status `waiting`, created 2026-12-06), and the request returned **200 OK**, body 468 bytes. **Test Results 2/2**: `Status is 200` and `Session join code matches captured code`. The body shows `session_id` 5, `host_user_id` 1, `question_set_id` 1, `join_code "478861"`, `status "waiting"`, duration 10 minutes, bomb 30 seconds. Neither frame shows a JWT, password or token; the Params tab is active.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-038-body-200-session-by-code.png` | Body | 1536×816 | 108,001 | `901BB33285C2875ED5D2D4E8EB1CC6E9FCB7007AA5C4A743B10B77F732294F93` | 200 OK, `join_code` 478861, status waiting | Passed |
| `PM-038-test-results-200-session-by-code.png` | Test Results | 1536×816 | 94,248 | `745496588409E5F585D8B0508BA09043ED824A79B8A00E409D71332C40A7BFEB` | 200 OK, 2/2 PASSED | Passed |

The earlier `PM-038-m2-get-session-by-code.png` (SHA256 `FBDBEA3F…`, 93,674 B) is retained and was not overwritten.

### PM-039 — M2 - Rejoin Existing Player (split capture, 2026-12-07)

`POST {{baseUrl}}/sessions/{{sessionCode}}/players` with `Authorization: Bearer {{m2PlayerToken}}` and body `{"nickname": "Migo"}`. `sessionCode` resolved to **478861** and the existing seat was found, so the request returned **200 OK** with `rejoined: true` instead of creating a player. **Test Results 2/2**: `Status is 200` and `Rejoin returns same player and score`. The body shows `player_id` 18, `nickname "Migo"`, `score` 0, `rejoined true`, and `session` with `code "478861"`, `status "waiting"`, `current_cycle_number` 1, `current_question_id` null. The expected `m2PlayerToken` refresh came from a fresh `POST /auth/login` immediately before the request. Neither frame shows a JWT, password or token; the Params tab is active.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-039-body-200-rejoin.png` | Body | 1536×816 | 99,325 | `2BFE7BE0DE9EB155995D861CB0A99F7B17E73F04E7559C9E55828FABB21973C8` | 200 OK, `player_id` 18, `rejoined: true` | Passed |
| `PM-039-test-results-200-rejoin.png` | Test Results | 1536×816 | 94,842 | `BC7EA4039548CE6A7C966FA09772DBD96480BD3F9C2BE105894836850FDEAA16` | 200 OK, 2/2 PASSED | Passed |

The rejoin is not read-only: the endpoint updates the seat's `last_seen_at`, sets `connection_status` to `CONNECTED` and clears `disconnected_at`. The body frame required scrolling the response pane to reveal lines 9–11; the visible status line and URL are unchanged. The earlier `PM-039-m2-rejoin-existing-player.png` (SHA256 `8312613778C00A5E1C40113366E001772B16776094EA2376BB94158422DCF157`, 93,915 B) is retained and was not overwritten.

### PM-040 — M2 - List Session Players (split capture, 2026-12-08)

`GET {{baseUrl}}/sessions/{{sessionCode}}/players` — public route, no Authorization header. `sessionCode` resolved to **478861** and the request returned **200 OK** (998 B, 138 ms). **Test Results 2/2**: `Status is 200` and `Response contains at least three players`. The body lists three seats — `Migo`, `Migo2`, `Migo3`, each with `score` 0 — added by the immediately preceding `M2 - Login Player 2` → `Player 2 Joins` (**201**) and `M2 - Login Player 3` → `Player 3 Joins` (**201**), all five calls in the same run logged by the API. Neither frame shows a JWT, password or token; the Params tab is active. The body frame required dragging the request/response splitter upward so all 16 JSON lines fit in the 1536×816 frame; the URL and status line are visible in both frames.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-040-body-200-session-players.png` | Body | 1536×816 | 100,504 | `7946412D6E4F1A1A47E001C4961567ECBA2A7601B3F5BA980FAEF11B41AC986B` | 200 OK, `players`: Migo, Migo2, Migo3 (all score 0) | Passed |
| `PM-040-test-results-200-session-players.png` | Test Results | 1536×816 | 91,596 | `E92FB26C7B51E0644F4A4BFDF0228CCCE92464F913084E5A4E4AC5F2395A031F` | 200 OK, 2/2 PASSED | Passed |

The earlier `PM-040-m2-list-session-players.png` (1536×816, 97,345 B, SHA256 `65AC76CE2C254EE8D5FBFC3DDD620ED8BF61D3CFE1E2E5033870A6C1484E3CFB`) is retained and was not overwritten. It records the previous run where only one seat existed and `Response contains at least three players` **failed**: **200 OK · 461 ms · Test Results 1/2**, with `AssertionError: expected 1 to be at least 3`. Both the failed attempt and the 2/2 retry above are required evidence.

### PM-041 — Play a whole game / Host starts session (capture, 2026-12-08)

`PATCH {{baseUrl}}/sessions/{{gameSessionCode}}` on the request tab **Host starts session** in `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3 › Play a whole game`, showing **200 OK · 297 ms**. **Test Results 2/2** is active with **PASSED `start 200`** and **PASSED `playing`**. Method, URL, request name, breadcrumb, status and duration are visible; the Authorization tab is closed and the headers are collapsed, so no token is exposed. The URL bar shows the unresolved `{{gameSessionCode}}` and the Body tab is not selected, so the session ID is not directly visible in this frame.

This capture is a **separate response capture** from the later Runner execution that produced PM-043–PM-045: the Runner's #84 row records the same `PATCH …/sessions/693224` at **470 ms**, against **297 ms** here, so the two must not be read as the same response.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-041-host-starts-session.png` | Test Results | 1536×816 | 71,724 | `6BFF4E65123F811DEF5240A0BB8F7E009F4D3EC0C55B3F0C0EC28A3F06CBF293` | 200 OK (297 ms), 2/2 PASSED (`start 200`, `playing`) | Passed |

### PM-042 — Play a whole game / Get current question 1 (preserved capture, 2026-12-06)

`GET {{baseUrl}}/sessions/{{gameSessionCode}}/question` — public route, no Authorization header. The request name and breadcrumb read **Get current question 1** in `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3 › Play a whole game`, and the response is **200 OK** (611 ms) with **Test Results 2/2 PASSED**: `q1 200` and `current is q1` (the returned `question_id` equals `q1Id`). The Body frame shows `question.question_id` **7**, text `"What color is the sky?"`, `type` `multiple_choice`, `time_limit_seconds` 30, with the `choices` array continuing below the fold (JSON lines 1–8 visible). The Params tab is active and neither frame shows a JWT, password or token.

Both files are byte-identical copies of pre-existing captures found in `%LOCALAPPDATA%\Temp\opencode`, which remain in place; no request was re-sent to produce them. The two temp frames were written about six minutes apart but show the identical response (200 OK, 611 ms, `question_id` 7), i.e. the same response viewed on the Test Results tab first and the Body tab afterwards. `pm042-bodytest.png` (SHA256 `DF8C52ED…3D61AB4B7`) is a byte-identical duplicate of `pm042-capture.png` and was not filed separately.

| File | Tab shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-042-test-results-200-current-question.png` | Test Results | 1536×816 | 72,881 | `DF8C52ED5BE4EB9EE46651D05EA48336DC909C708E23C837367AFFF3D61AB4B7` | 200 OK (611 ms), 2/2 PASSED (`q1 200`, `current is q1`) | Passed |
| `PM-042-body-200-current-question.png` | Body | 1536×816 | 77,986 | `2597FA380744D4BC22B316F9F48E35D49FCF8AD30902D5E38624ADD64FB2F327` | 200 OK (611 ms), `question_id` 7, "What color is the sky?", `multiple_choice`, 30 s | Passed |

### PM-043–PM-045 — gameplay answers, Postman Runner summary (capture, 2026-12-08)

One **Runner → Run results** frame covering the gameplay sequence **#84, #86, #87, #88** against game session **693224**. The view was captured exactly as displayed — no Rerun, no Send, no state change. Header: *Bomb Pass Week 11 Module 1 … – Run results*, **Ran today at 03:23:34 PM**, Source **Runner**, Environment **Bomb Pass M7 — local**, Iterations **1**, Duration **1s 985ms**, All tests **5**, Errors **0**, Avg. Resp. Time **141 ms**; counters **All 5 / Passed 5 / Failed 0 / Skipped 0 / Errors 0**.

Postman's **All tests 5** counter counts **assertion checks, not requests**: this run contains **four** requests (#84, #86, #87, #88) and **five** assertions (2 + 1 + 1 + 1). No individual Body or Test Results frames exist for PM-043, PM-044 or PM-045; this single shared Runner summary is their only evidence.

| Run row | Status | Time | Size | Assertions |
|---|---|---|---|---|
| `PATCH /sessions/693224` — Host starts session (#84) | 200 | 470 ms | 1.398 KB | 2/2 PASSED (`start 200`, `playing`) |
| `POST /sessions/693224/answers` — Player 1 answers question 1 (#86) | 201 | 50 ms | 1.039 KB | 1/1 PASSED (`answer 201`) |
| `POST /sessions/693224/answers` — Player 2 answers question 1 (#87) | 201 | 25 ms | 1.039 KB | 1/1 PASSED (`answer 201`) |
| `POST /sessions/693224/answers` — Player 3 answers question 1 (#88) | 201 | 19 ms | 1.039 KB | 1/1 PASSED (`answer 201`) |

API-side corroboration (`api-stdout-20261208_142641.log`, same minute): `POST /api/v1/sessions 201` → `POST /sessions/693224/players 201` ×3 → `PATCH /sessions/693224 200` → `POST /sessions/693224/answers 201` ×3, with no other writes after the run.

| File | View shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-043-045-gameplay-runner-summary.png` | Runner Run results (List) | 1920×816 | 155,460 | `BCB66541A7723EC102620E86633E029D671B0E6D7048886F0BC59A08AD841F59` | 5 assertions across 4 requests / 0 errors; #84 **200**, #86–#88 **201**, all PASS | Passed |

This single summary frame is the evidence for **PM-043 (#86), PM-044 (#87) and PM-045 (#88)** as requested; it also shows the #84 start row. The image is 1920×816 rather than the 1536×816 used for request views because the runner right-aligns its per-request status badges beyond x=1536 in this window; the full client width was kept so the **200/201** codes, durations and payload sizes stay visible, with height cropped at 816. An initial 1536×816 top-left crop of the same unchanged screen was discarded before anything was recorded because it cut those badges; the filed image is the full-width render of that same screen.

### PM-046 — Play a whole game / Duplicate answer (player 1) (split capture, 2026-12-08)

`POST {{baseUrl}}/sessions/{{gameSessionCode}}/answers` on the request tab **Duplicate answer (player 1)** in `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3 › Play a whole game`, answered with **409 Conflict · 435 ms · 996 B**. Both frames come from the response already held by that request tab — no Send, no Rerun, no edit; the method, URL, request name, breadcrumb, status code and duration are visible in both, and the session is **693224**. Postman had been minimised between captures and was restored only to make the window renderable; nothing in the request, variables or response changed.

- **Test Results frame:** **Test Results 2/2** active with **PASSED `duplicate 409`** and **PASSED `duplicate code`**.
- **Body frame:** **Body** active in `JSON` view showing `{ "error": { "code": "ANSWER_ALREADY_SUBMITTED", "message": "You have already answered this question." } }` (lines 1–6).

**UI artifact:** the collection tree highlights **Advance to question 2** while the active tab, breadcrumb and URL show **Duplicate answer (player 1)**; request identity rests on the tab, breadcrumb and method/URL, not on the tree selection. The **996 B** payload size is Postman response metadata; it is cropped out of both frames and cannot be confirmed from the images.

API-side corroboration (`api-stdout-20261208_142641.log`): `POST /api/v1/sessions/693224/answers 409 364.791 ms` — the fourth answer call from player 1, the same call as this frame, with client-observed **435 ms** versus server handler time **364.791 ms**. The two figures corroborate the same request and status but are not equal measurements. The response pane carries a Postman AI hint bar (**Handle duplicate answer conflict**) in the Body frame; it was left untouched.

| File | View shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-046-test-results-409-answer-already-submitted.png` | Test Results | 1536×816 | 77,138 | `AF88AC16F65F1A4E008D57DA3C76D5DBAF4C24DBD95E06A5CB439DC2C7252696` | 409 Conflict (435 ms), 2/2 PASSED (`duplicate 409`, `duplicate code`) | Passed |
| `PM-046-body-409-answer-already-submitted.png` | Body (JSON) | 1536×816 | 83,500 | `0D7DAD2B060E8A4796F343F18533FA6E5CD68A1B167B4C25F1082DD9DB3F13F8` | 409 Conflict (435 ms), `ANSWER_ALREADY_SUBMITTED` | Passed |

### PM-047 — Play a whole game / Skip progression attempt (split capture, 2026-12-08)

`PATCH {{baseUrl}}/sessions/{{gameSessionCode}}` on the request tab **Skip progression attempt** in the same folder, answered with **409 Conflict · 270 ms · 988 B**. Both frames are from the response already held by that tab — no Send, no Rerun, no edit; method, URL, request name, breadcrumb, status code and duration are visible in both, session **693224**. A hover tooltip that covered the top-right corner on the first attempt was cleared by moving the pointer away before the filed frame was taken.

- **Test Results frame:** **Test Results 2/2** active with **PASSED `skip 409`** and **PASSED `NOT_NEXT_QUESTION`**.
- **Body frame:** **Body** active in `JSON` view showing `{ "error": { "code": "NOT_NEXT_QUESTION", "message": "Only the next question can be selected." } }` (lines 1–6).

**UI artifact:** the collection tree highlights **Advance to question 2** while the active tab, breadcrumb and URL show **Skip progression attempt**; request identity rests on the tab, breadcrumb and method/URL, not on the tree selection. The **988 B** payload size is Postman response metadata; it is cropped out of both frames and cannot be confirmed from the images.

API-side corroboration (`api-stdout-20261208_142641.log`): `PATCH /api/v1/sessions/693224 409 248.210 ms` immediately before the successful advance — the same call as this frame, with client-observed **270 ms** versus server handler time **248.210 ms**. The two figures corroborate the same request and status but are not equal measurements. The Body frame carries a Postman AI hint bar (**Investigate game progression logic**); it was left untouched.

| File | View shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-047-test-results-409-not-next-question.png` | Test Results | 1536×816 | 75,695 | `77F69FAE1A8C12ED0894CE4514ECE2C641539F87FEA654D6C74100D58125AEB4` | 409 Conflict (270 ms), 2/2 PASSED (`skip 409`, `NOT_NEXT_QUESTION`) | Passed |
| `PM-047-body-409-not-next-question.png` | Body (JSON) | 1536×816 | 82,251 | `06C9323AD115AC5742799DC5E0EC6DF5A1AD63505D41EF7554594ACCC75308C0` | 409 Conflict (270 ms), `NOT_NEXT_QUESTION` | Passed |

### PM-048 — Play a whole game / Advance to question 2 (split capture, 2026-12-08)

`PATCH {{baseUrl}}/sessions/{{gameSessionCode}}` on the request tab **Advance to question 2** in `Bomb Pass Week 11 Module 1 - Question Set CRUD Copy 3 › Play a whole game`, answered by the API with **200 OK · 282 ms · 1.37 KB**. Both frames were taken from the response already on screen — no Send, no Rerun, nothing edited; the URL bar, method (`PATCH`), request name, breadcrumb, status code, duration and payload size are visible in both, and the session is the same **693224** used for PM-043–PM-045.

- **Test Results frame:** the **Test Results 1/1** tab is active with a single assertion row **PASSED `advance 200`**.
- **Body frame:** the **Body** tab is active in `JSON` view and the response shows `session.session_id` **7**, `host_user_id` 1, `question_set_id` 7, `join_code` **"693224"**, `status` **"playing"**, `duration_limit_minutes` 10, `bomb_time_limit_seconds` 30, `session_end_reason` null, `bomb_holder_player_id` null, `bomb_expires_at` null, `current_question_id` **8**, `current_cycle_number` 1, `current_position` **2** (lines 1–15 visible) — i.e. the session moved from question 7 to question 8.

API-side corroboration (`api-stdout-20261208_142641.log`, same minute): `PATCH /api/v1/sessions/693224 409 248.210 ms` (the preceding skip attempt) followed by `PATCH /api/v1/sessions/693224 200 275.304 ms` — the same call as this frame, with client-observed **282 ms** versus server handler time **275.304 ms**. The two figures corroborate the same request and status but are not equal measurements. Nothing was written after the capture. The response splitter was dragged upward to expose the `current_*` fields; tab switching and that drag do not re-send the request. A Postman AI hint bar (**Add response body assertions**) is present in the response pane of both frames; it was left untouched. The Postman window was 1620×1010 at capture time, so the standard 1536×816 top-left crop keeps method, URL, request name, status and timings while trimming the far-right edge (the Send button is only partly visible).

| File | View shown | Dimensions | Bytes | SHA256 | Observed | Result |
|---|---|---|---|---|---|---|
| `PM-048-test-results-200-advance.png` | Test Results | 1536×816 | 88,754 | `4C35246680A5469AA6155DCBF0500C138B7C5945D51F78F42ADF85BAA0CB1471` | 200 OK (282 ms), 1/1 PASSED (`advance 200`) | Passed |
| `PM-048-body-200-advance.png` | Body (JSON) | 1536×816 | 104,675 | `4C8B82C9B64B4581EDBCD6FA9158562FF71D09EFB16E03A53C8DCC9A79967450` | 200 OK (282 ms), `current_position` 2, `current_question_id` 8, `join_code` 693224 | Passed |

### Extension captures awaiting review

| Test ID | Screenshot(s) | State |
|---|---|---|
| PM-026 | `PM-026-m2-paginate-question-sets.png` | Passed |
| PM-027 | `PM-027-m2-read-set-with-questions.png` | Passed |
| PM-028 | `PM-028-m2-upload-valid-cover.png` | Passed |
| PM-029 | `PM-029-body-400-invalid-file-type.png`, `PM-029-test-results-400-invalid-file-type.png` (earlier `PM-029-m2-upload-wrong-file-type.png` retained) | Passed |
| PM-030 | `PM-030-body-413-file-too-large.png`, `PM-030-test-results-413-file-too-large.png` (earlier `PM-030-m2-upload-oversized-file.png` retained) | Passed |
| PM-031 | `PM-031-body-400-invalid-correct-index.png`, `PM-031-test-results-400-invalid-correct-index.png` (earlier `PM-031-m2-multiple-correct-indices.png` retained) | Passed |
| PM-032 | `PM-032-body-409-question-set-frozen.png`, `PM-032-test-results-409-question-set-in-use.png` (earlier `PM-032-m2-mutate-used-question-set.png` retained) | Passed |
| PM-033 | `PM-033-body-200-question-set-list.png`, `PM-033-test-results-200-question-set-list.png` (earlier `PM-033-list-question-sets-as-host.png` retained) | Passed |
| PM-034 | `PM-034-retry-body-200-set8.png`, `PM-034-retry-test-results-200-set8.png` (earlier `PM-034-read-newly-created-question-set.png` retained) | Passed |
| PM-035 | `PM-035-body-404-question-set-not-found.png`, `PM-035-test-results-404-question-set-not-found.png` (earlier `PM-035-read-nonexistent-question-set.png` retained) | Passed |
| PM-036 | `PM-036-body-200-owner-update.png`, `PM-036-test-results-200-owner-update.png` (earlier `PM-036-update-question-set-as-owner.png` retained) | Passed |
| PM-037 | `PM-037-body-204-empty.png`, `PM-037-test-results-204-deleted.png` (earlier `PM-037-delete-question-set-as-owner.png` retained) | Passed |
| PM-038 | `PM-038-body-200-session-by-code.png`, `PM-038-test-results-200-session-by-code.png` (earlier `PM-038-m2-get-session-by-code.png` retained) | Passed |
| PM-039 | `PM-039-body-200-rejoin.png`, `PM-039-test-results-200-rejoin.png` (earlier `PM-039-m2-rejoin-existing-player.png` retained) | Passed |
| PM-040 | `PM-040-body-200-session-players.png`, `PM-040-test-results-200-session-players.png` (earlier `PM-040-m2-list-session-players.png` retained) | Passed |
| PM-041 | `PM-041-host-starts-session.png` | Passed |
| PM-042 | `PM-042-test-results-200-current-question.png`, `PM-042-body-200-current-question.png` | Passed |
| PM-043, PM-044, PM-045 | `PM-043-045-gameplay-runner-summary.png` (one Runner summary covering #84, #86, #87, #88 on session 693224) | Passed |
| PM-046 | `PM-046-test-results-409-answer-already-submitted.png`, `PM-046-body-409-answer-already-submitted.png` | Passed |
| PM-047 | `PM-047-test-results-409-not-next-question.png`, `PM-047-body-409-not-next-question.png` | Passed |
| PM-048 | `PM-048-test-results-200-advance.png`, `PM-048-body-200-advance.png` | Passed |

## Path note

The evidence folder used is `C:\Users\karls\github-projects\Bomb-Pass-api\M7-Evidence\Postman-Manual`. The older `C:\Users\karls\Documents\BSCS-Craigslist\M7-Evidence` path was retired at the tester's request and no longer exists.
