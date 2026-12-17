# API Reference

> To be filled in during Phase 3, generated alongside the actual Pydantic request/response models so this document can't drift from the real schemas.

## Planned endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Backend + JtR binary health check |
| GET | `/api/exercises` | List predefined exercises |
| GET | `/api/exercises/{exercise_id}` | Exercise detail |
| POST | `/api/jobs` | Start an approved exercise |
| GET | `/api/jobs/{job_id}` | Job status |
| GET | `/api/jobs/{job_id}/logs` | SSE stream of live JtR output |
| GET | `/api/jobs/{job_id}/results` | Recovered passwords + summary |
| POST | `/api/jobs/{job_id}/cancel` | Cancel an active job |
| GET | `/api/hashes/formats` | Supported hash formats |
| GET | `/api/wordlists` | Available educational wordlists |

Each entry will get: request schema, response schema, status codes, and error response shape once implemented.
