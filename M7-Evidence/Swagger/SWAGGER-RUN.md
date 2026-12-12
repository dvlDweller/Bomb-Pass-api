# Swagger UI evidence

Local API: `http://localhost:3001/api/v1` (running throughout).
Swagger UI: `http://localhost:3001/api/v1/docs/`
OpenAPI document: `http://localhost:3001/api/v1/openapi.json`
Captured: 2026-12-11, approximately 11:32-11:35 +08:00.

## Screenshots

| File | Operation | Result |
|---|---|---|
| `S1-swagger-ui-overview.png` | Swagger UI landing page | Title "Bomb Pass API", version 1.0.0, OAS 3.0, Servers `/api/v1 - This server`, Authorize button, Hub Contract / Accounts / Users / Question Sets / Questions / Sessions / Gameplay groups. |
| `S2-swagger-public-health-200.png` | `GET /health` (public) | Request URL `http://localhost:3001/api/v1/health`; HTTP 200; body `{"status":"ok","service":"bomb-pass-api","version":"1.0.0","database":"up","uptime_seconds":5979,"timestamp":"2026-12-11T03:32:57.237Z"}`. |
| `S3-swagger-auth-me-401-no-token.png` | `GET /auth/me` with no token | Request URL `http://localhost:3001/api/v1/auth/me`; HTTP 401; body `{"error":{"code":"AUTH_REQUIRED","message":"Log in first: send the header Authorization: Bearer <token>."}}`. |
| `S4-swagger-auth-me-200-valid-token.png` | `GET /auth/me` with a valid local HOST token | Request URL `http://localhost:3001/api/v1/auth/me`; HTTP 200; body returns `user_id`, `school_id` `2099-0001`, `full_name` "Host Account", role `HOST`. |

## How the protected request was authorized

1. The `bearerAuth` scheme was opened with the page's **Authorize** button.
2. A token was obtained inside the page with `POST /api/v1/auth/login` for the seeded local HOST account (`2099-0001`) and placed in the bearer input in memory.
3. **Authorize** was confirmed, then `GET /auth/me` was executed again.

The token was never written to disk, printed in a command, or included in a screenshot. Swagger UI echoes the header in its generated `curl` block, so that block was scrolled out of the frame before `S4` was captured; `S4` shows only the Request URL, the 200 status, and the user response body.

No Hub key was used for any Swagger screenshot.

## Notes for the report

- `S2` and `S4` each show the **Request URL** rendered by Swagger UI, which satisfies the "URL visible" requirement without relying on the browser chrome.
- `S3` proves the documented `AUTH_REQUIRED` path for a missing token; the separate `INVALID_TOKEN` path was exercised with curl (see `../Security/SEC-06-invalid-token.txt`).
- The live Swagger UI was independently confirmed reachable at `https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1/docs/` (see `../Live/L3-live-swagger-ui.txt`).
