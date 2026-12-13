# M7 Submission Checklist

Use this list for the CS 313 Test Report submission. The M7 report and evidence are version-controlled in this repository; no Git operation is required to prepare the submission.

## 1. Required deliverables

- [x] **Test report PDF** — `docs/test-report.pdf` (22 pages, A4, page numbers in the footer).
- [x] **Submission copy of the PDF** — `M7-Evidence/S4.2/CS313_3-2_Saboco_TestReport.pdf` (byte-identical to the file above).
- [x] **Report source** — `docs/test-report.md`.
- [x] **Evidence index** — `M7-Evidence/INDEX.md`.
- [x] **Manual evidence register** — `M7-Evidence/Postman-Manual/INDEX.md` and `MANUAL-TEST-REPORT.md`.
- [x] **Development journey** — `docs/development-journey.md`, M7 entry.
- [x] **Supporting evidence** — `M7-Evidence/` (Actions, Coverage, Live, Logs, Postman-Manual, S4.1, S4.2, Security, Swagger).

## 2. Confirm before submitting

- [x] Report uses the official eleven-section structure.
- [x] Student, section, group, game, GitHub username and repository are correct.
- [x] Tested commit `ba4b48b12c07dade8a2a1229837c2386069b63b1` and release `v1.0.0` target `1003f3a2e89109059d5125174bd2ed59d96ab9c8` are stated, with the three docs-only commits explained.
- [x] Manual totals are stated as **48/48** cases, **76** screenshots, **85/85** latest assertions and **89** cumulative checks (**86 passed + 3 failed**).
- [x] Historical retries are retained: PM-021 attempt 1 (0/2), PM-040 earlier capture (1/2), PM-034 deleted-set context, and PM-020 render retry.
- [x] Runner totals are stated separately from newman totals: **98** requests, **167/167** assertions each, not added together.
- [x] The JUnit `tests="98"` quirk is explained (98 requests at the root, 167 assertion testcases inside).
- [x] Jest totals are stated as **22/22** suites and **145/145** tests, with no invented supertest-only total.
- [x] Coverage numbers match the archived log: **72.27% statements, 48.50% branches, 59.50% functions, 73.19% lines**.
- [x] Security checks SEC-01 – SEC-06 are reported as passed, with sanitized outputs.
- [x] Actions run #58 is reported as **26 passed, 0 failed, 1 warning**, scope **A–G only**.
- [x] Live Render probes are reported as five public successes, with the 28.42 s cold start noted.
- [x] The incomplete privileged six-step live gameplay smoke is disclosed.
- [x] The Swagger Authorize dialog is disclosed as not photographed.
- [x] All three defects (D-01, D-02, D-03) cite fix commits that are ancestors of `main`.
- [x] No live password, JWT, Hub key, cookie or other live secret appears in the report. The only password literal in the evidence set is the seeded demo password that is already committed in `README.md` and in the Week 11 Postman collection; it is not reproduced in the report.

## 3. Reviewer fields

- [ ] Reviewer name — **intentionally blank**.
- [ ] Signature — **intentionally blank**.
- [ ] Date — **intentionally blank**.
- [ ] Rating — **intentionally blank**.

No approval is claimed. The report's cover states that these fields are for the actual reviewer.

## 4. What to submit

Submit the PDF at `docs/test-report.pdf` (or the copy in `M7-Evidence/S4.2/`). Submit the `M7-Evidence/` folder alongside it so the reviewer can open the referenced screenshots and logs.

Do **not** submit `.env`, `node_modules/`, coverage output from a new run, or any file containing a live credential. The S4.2 collection is the archived copy of the committed Week 11 collection; it contains the same documented demo password as `README.md` and no live credential.

## 5. Final verification performed

| Check | Result |
|---|---|
| PDF page count | 22 pages |
| PDF file size | 2,050,297 bytes |
| PDF and submission copy | Byte-identical (same size and content) |
| Section headings present | 11 of 11 |
| Page numbers | "Page n of 22" on every non-cover page |
| Images embedded | 13 figures, all rendering |
| Placeholder/pending text | none |
| Live secrets in text evidence | none found; the only password literal is the documented demo password in the committed collection copy |
| Reviewer fields | blank |
| Git writes during report assembly | None during report assembly; initial M7 report/evidence commit: `cd11840`. |
