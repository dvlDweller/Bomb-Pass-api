# Live Render audit

Base URL: https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1
Run at: 2026-12-11 11:40:42 +08:00

| Probe | Status | Time (s) | Bytes |
|---|---|---|---|
| L1 /health | 200 | 28.417930 | 133 |
| L2 /game-info | 200 | 0.416271 | 254 |
| L3 /docs/ | 200 | 0.118987 | 3114 |
| L4 /openapi.json | 200 | 0.137568 | 58393 |
| L5 /results (no key) | 401 | 0.122230 | 95 |

Cold-start note: the first probe took 28.417930 s end to end.

## What the six-step live smoke test still needs

The live smoke collection (postman/live/bomb-pass-live-smoke.postman_collection.json) needs an environment with:

1. baseUrl — available: https://bomb-pass-api-dvldweller-d9be.onrender.com/api/v1
2. adminSchoolId — NOT in the repository (Render dashboard only)
3. adminPassword — NOT in the repository (Render dashboard only)
4. hubKey — NOT in the repository (Render dashboard only)

Without the live administrator credentials the host-promotion steps cannot run, and without the live Hub key the /results steps cannot run. No privileged live operation was attempted.
