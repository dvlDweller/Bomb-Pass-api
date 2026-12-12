# SEC-01 to SEC-06 · local security run

API: http://localhost:3001/api/v1
Run at: 2026-12-11 11:37:09 +08:00
Secret handling: HUB_API_KEY was read from .env into process memory only. It is not printed, and no evidence file contains it.

| Check | Expected | Observed | Result |
|---|---|---|---|
| SEC-01 /results without Hub key | 401 HUB_KEY_REQUIRED | HTTP 401, HUB_KEY_REQUIRED=True | PASS |
| SEC-02 /results with valid key | 200 contract | HTTP 200, key leaked=False | PASS |
| SEC-03 allowed CORS origin | ACAO = http://localhost:5173 | ACAO = http://localhost:5173 | PASS |
| SEC-04 unlisted CORS origin | no ACAO | ACAO = (not present) | PASS |
| SEC-05 malformed JSON | 400 JSON, no stack | HTTP 400, content-type=application/json; charset=utf-8 | PASS |
| SEC-06 invalid token | 401 INVALID_TOKEN | HTTP 401, INVALID_TOKEN=True | PASS |

Evidence files: SEC-01-results-without-key.txt, SEC-02-results-with-key.txt, SEC-03-cors-allowed-origin.txt, SEC-04-cors-unlisted-origin.txt, SEC-05-malformed-json.txt, SEC-06-invalid-token.txt.
