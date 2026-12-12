# M7 Evidence Index

This index maps every claim and figure in `docs/test-report.pdf` to a file in this folder, so a reviewer can check the report without trusting its summary.

| Item | Value |
|---|---|
| Student | Karl Abraham M. Saboco (BSCS 3-2, Group 7 — Bomb Pass) |
| Repository | https://github.com/dvlDweller/Bomb-Pass-api |
| Release | v1.0.0 (tag target `1003f3a2e89109059d5125174bd2ed59d96ab9c8`) |
| Commit tested | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| Report | `docs/test-report.pdf` (also filed as `M7-Evidence/S4.2/CS313_3-2_Saboco_TestReport.pdf`) |
| Report source | `docs/test-report.md` |
| Evidence assembled | 2026-12-11 – 2026-12-12 |

## Status legend

| Status | Meaning |
|---|---|
| **COMPLETE** | The artifact exists, is readable, and supports the claim as stated. |
| **PARTIAL** | Some evidence exists but does not fully prove the claim; the gap is named. |
| **MISSING** | No artifact exists for the claim; the report discloses the gap instead of claiming success. |

## 1. Report figures

| Evidence ID | Report figure | File | Status |
|---|---|---|---|
| E-3.1 | PM-003 host login, Test Results | `Postman-Manual/PM-003-login-as-host-test-results-2.png` | COMPLETE |
| E-3.2 | PM-021 attempt 1, 401, 0/2 | `Postman-Manual/PM-021-update-same-question-set-as-another-host.png` | COMPLETE (retained failure) |
| E-3.3 | PM-021 retry, 403, 2/2 | `Postman-Manual/PM-021-update-same-question-set-as-another-host-retry.png` | COMPLETE |
| E-3.4 | PM-034 retry, set 8, 2/2 | `Postman-Manual/PM-034-retry-test-results-200-set8.png` | COMPLETE |
| E-3.5 | PM-040 earlier capture, 1/2 | `Postman-Manual/PM-040-m2-list-session-players.png` | COMPLETE (retained failure) |
| E-3.6 | PM-043–045 Runner summary | `Postman-Manual/PM-043-045-gameplay-runner-summary.png` | COMPLETE |
| E-3.7 | PM-048 advance, 200 | `Postman-Manual/PM-048-body-200-advance.png` | COMPLETE |
| E-4.1 | S4.1 Runner summary, 167 tests | `S4.1/S4.1-runner-summary-98-requests.png` | COMPLETE |
| E-7.1 | Jest coverage summary | `Coverage/S7.1-coverage-summary-20261209.png` | COMPLETE |
| E-8.1 | Swagger UI overview | `Swagger/S1-swagger-ui-overview.png` | COMPLETE |
| E-8.2 | Swagger `/health` 200 | `Swagger/S2-swagger-public-health-200.png` | COMPLETE |
| E-8.3 | Swagger `/auth/me` 401 | `Swagger/S3-swagger-auth-me-401-no-token.png` | COMPLETE |
| E-8.4 | Swagger `/auth/me` 200 | `Swagger/S4-swagger-auth-me-200-valid-token.png` | COMPLETE |

The full 76-PNG manual register, with per-file size, dimensions and SHA256, is `Postman-Manual/INDEX.md`. The manual report is `Postman-Manual/MANUAL-TEST-REPORT.md`.

## 2. Manual Postman evidence

| Claim in report | Evidence | Status |
|---|---|---|
| 48 distinct cases, 48/48 passed in latest evidence | `Postman-Manual/INDEX.md`; 76 PNG files in this folder | COMPLETE |
| 85/85 distinct assertion checks in latest evidence | Per-case assertion badges in `Postman-Manual/INDEX.md` and `MANUAL-TEST-REPORT.md` | COMPLETE |
| 89 cumulative filed checks = 86 passed + 3 failed | PM-021 attempt 1 (0/2) and earlier PM-040 (1/2) retained; arithmetic shown in both manual documents | COMPLETE |
| Retries: PM-020, PM-021, PM-034, PM-040 | Original and retry frames both retained | COMPLETE |
| No credentials visible in captures | Frame review recorded in `Postman-Manual/INDEX.md` | COMPLETE |

## 3. Collection Runner (S4.1)

| Claim | Evidence | Status |
|---|---|---|
| Run ID `190ef05d-ebfc-46ee-a9c6-01f5eac60984` | `S4.1/S4.1-RUN.md`; screenshot | COMPLETE |
| 98 requests, 167/167 assertions, 0 errors | `S4.1/S4.1-RUN.md`; screenshot shows 167 tests / 0 errors / 11 s 653 ms | COMPLETE |
| 98 requests is corroborated | `Logs/api-start-20261211-095317.out.log` (223 request lines) and the S4.2 run of the same collection | PARTIAL — the Runner screen does not print a request count |
| Exported Runner result file (JSON/HTML) | — | **MISSING** — disclosed in report §4.1 |

## 4. newman (S4.2)

| Claim | Evidence | Status |
|---|---|---|
| 98 requests, 167/167 assertions, 0 failures | `S4.2/newman-summary-20261211-111528.json`; `S4.2/newman-cli-20261211-111528.log` | COMPLETE |
| Exit code 0 | `S4.2/newman-summary-20261211-111528.json` | COMPLETE |
| JUnit 167 testcases, 0 failures/errors | `S4.2/newman-junit-20261211-111528.xml` | COMPLETE |
| JUnit root `tests="98"` is a request count | XML root attribute plus 167 `<testcase>` elements; explained in report §4.2 | COMPLETE |
| Submission copy of the report | `S4.2/CS313_3-2_Saboco_TestReport.pdf` | COMPLETE |

## 5. Jest, supertest and coverage

| Claim | Evidence | Status |
|---|---|---|
| 22/22 suites, 145/145 tests | `Logs/jest-coverage-20261209-120333.txt` | COMPLETE |
| 72.27% statements, 48.50% branches, 59.50% functions, 73.19% lines | Same log; `Coverage/S7.1-coverage-summary-20261209.png` | COMPLETE |
| 16 unit files; 6 HTTP files | `tests/unit/`, `tests/api/`; inventory in report §5.2 and §6.1 | COMPLETE |
| No separate supertest total | Disclosed in report §6.3; only the combined Jest total exists | PARTIAL — by design, not invented |

## 6. Swagger UI

| Claim | Evidence | Status |
|---|---|---|
| Overview, version and OAS 3.0 | `Swagger/S1-swagger-ui-overview.png` | COMPLETE |
| Public `/health` 200 | `Swagger/S2-swagger-public-health-200.png` | COMPLETE |
| `/auth/me` 401 without token | `Swagger/S3-swagger-auth-me-401-no-token.png` | COMPLETE |
| `/auth/me` 200 with valid HOST token | `Swagger/S4-swagger-auth-me-200-valid-token.png` | COMPLETE |
| Authorize dialog | Not photographed (would expose a live JWT) | **MISSING** — disclosed in report §8.2 |

## 7. Security checks

| Claim | Evidence | Status |
|---|---|---|
| SEC-01 – SEC-06 all pass | `Security/SEC-01…SEC-06.txt`; `Security/SECURITY-RUN.md` | COMPLETE |
| Hub key never printed | Commands use `$HUB_API_KEY`; scan in `Security/SECURITY-RUN.md` | COMPLETE |

## 8. GitHub Actions

| Claim | Evidence | Status |
|---|---|---|
| Run #58: 26 passed, 0 failed, 1 warning | `Actions/run-47479163847-metadata.json`, `run-47479163847-scorecard.txt`, `run-47479163847-full.log` | COMPLETE |
| Scope is A–G only | Log contains no H–O lines; `Actions/ACTIONS-AUDIT.md` | COMPLETE |
| Current A–O run | — | **MISSING** — disclosed in report §10.1 and §11.3 |

## 9. Live Render deployment

| Claim | Evidence | Status |
|---|---|---|
| `/health` 200, database up, 28.42 s cold start | `Live/L1-live-health.txt` | COMPLETE |
| `/game-info` 200 | `Live/L2-live-game-info.txt` | COMPLETE |
| `/docs/` 200 | `Live/L3-live-swagger-ui.txt` | COMPLETE |
| `/openapi.json` 200, 19 paths | `Live/L4-live-openapi-json.txt` | COMPLETE |
| `/results` 401 without key | `Live/L5-live-results-without-key.txt` | COMPLETE |
| Privileged six-step live gameplay smoke | — | **MISSING** — live admin and Hub credentials are dashboard-only; disclosed in §10.2 |

## 10. Defects and Git facts

| Claim | Evidence | Status |
|---|---|---|
| D-01 public player list over-exposure, fixed in `ab415bd` | `GIT-AUDIT.md`; `git show ab415bd` (read-only) | COMPLETE |
| D-02 ownership change on update, fixed in `c3f0b0a` | `GIT-AUDIT.md`; `git show c3f0b0a` | COMPLETE |
| D-03 timeout record lost on late answer, fixed in `63f80a4` | `GIT-AUDIT.md`; `git show 63f80a4` | COMPLETE |
| Tested commit vs release tag | `GIT-AUDIT.md`: `ba4b48b` tested, `v1.0.0` target `1003f3a`, three docs-only commits between | COMPLETE |
| No Git write performed during report assembly | Working tree only; evidence and report files are untracked/modified, no commit/tag/push | COMPLETE |

## 11. Known gaps (not hidden)

1. **No current A–O CI run.** Run #58 is A–G only.
2. **No privileged live gameplay smoke.** Live admin school ID, admin password and Hub key are in the Render dashboard only.
3. **No exported S4.1 Runner result file.** Run ID, screenshot and API log are the evidence.
4. **Swagger Authorize dialog not photographed.** A live JWT would have been exposed.
5. **No separate supertest total.** The 6 HTTP files are inside the 22-suite / 145-test Jest run.
6. **Coverage is uneven.** `question.service.js` (9.09% lines) and `question-set.service.js` (24.48% lines) are the lowest files.
7. **Manual screenshots prove the UI, not the database.** Side effects are corroborated by the collection runs.

Status summary: every artifact the report relies on exists and is readable. The only PARTIAL and MISSING rows are the seven gaps listed above, and each gap is disclosed in the report rather than presented as a success.
