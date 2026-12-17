# JTR Lab

A browser-based learning platform for password auditing with **John the Ripper Jumbo** — no Kali install required. Students run real JtR jobs against synthetic, predefined hashes through a sandboxed backend and watch the actual terminal output stream live in the browser.

> **Status:** Phase 2 (repository scaffold) complete. Backend/frontend logic lands in Phases 3–4. See `docs/architecture.md` for the full build plan.

## Why "real" JtR matters

This project never fakes a terminal. Every exercise invokes the actual `john` binary (built from [openwall/john](https://github.com/openwall/john), bleeding-jumbo) against synthetic test hashes the project ships with. If real execution is ever unavailable in an environment, the platform reports that honestly instead of simulating a result.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, xterm.js |
| Backend | FastAPI, Pydantic, Uvicorn, SSE for live logs |
| Cracking engine | John the Ripper Jumbo (built from source), synthetic hashes + wordlists |
| Infra | Docker / Docker Compose (local), Vercel (frontend), container host (backend) |

## Repository layout

```
jtr-lab/
├── frontend/        Next.js app (dashboard, terminal, hash explorer, challenges, docs)
├── backend/          FastAPI app (API routes, JohnService, job manager, security policy)
├── exercises/        Predefined exercise definitions, synthetic hashes, wordlists
├── docs/             Architecture, API, and deployment documentation
└── docker-compose.yml
```

## Local development

```bash
# 1. Copy env templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Bring up both services (builds JtR from source on first run — expect
#    several minutes the first time)
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/health

## Security posture

This is a public-facing educational tool, so by design it:
- Only ever runs **predefined, server-validated exercises** — no arbitrary hashes, wordlists, or CLI flags from users.
- Never exposes a general-purpose shell or lets the frontend run commands directly.
- Enforces per-job CPU/memory/time limits and non-root execution.
- Never attacks external systems — all hashes are synthetic and local to the exercise registry.

Full threat model and mitigations: `docs/architecture.md`.

## License

See `LICENSE`.
