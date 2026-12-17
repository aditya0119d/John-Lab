# Deployment

> To be completed in Phase 6, after the backend/frontend are implemented and integration-tested (Phase 5).

## Planned sections
- Local development (`docker compose up`)
- Backend container build and registry push
- Backend hosting options and trade-offs (confirmed here once a host is chosen: needs to allow subprocess spawning with resource limits — see `architecture.md` §2)
- Frontend deployment on Vercel
- Environment variables per environment
- CORS configuration (`FRONTEND_URL` on the backend must match the deployed frontend origin)
- Production health checks (`/api/health`)
