# Architecture

## 1. System flow

```
Student Browser
  -> Next.js Frontend (Vercel)
  -> FastAPI Backend (container host)
  -> Exercise Validation + Job Manager
  -> John the Ripper Jumbo subprocess (synthetic hash + approved wordlist)
  -> Execution logs (SSE) + results
  -> Terminal UI (xterm.js) + Results Dashboard
```

The frontend never executes shell commands and never talks to JtR directly — every job goes through the backend's exercise registry, which is the only thing allowed to decide what `john` is invoked with.

## 2. Deployment limitations (confirmed up front, per the brief)

- **Vercel cannot run JtR.** Vercel's serverless/edge functions have no persistent process model, no guaranteed CPU budget, and no ability to install/build a native binary like JtR. The frontend is Vercel-only; the backend (and the JtR binary it drives) must run on a container host with real, sustained compute (e.g. Fly.io, Render, a small VPS, or self-managed Docker host). This is reflected in `docker-compose.yml` and the backend `Dockerfile`.
- **No "jumbo" package in Debian/Ubuntu apt.** The jumbo community edition isn't in the base apt repos available to this environment, so the backend Dockerfile builds it from source (`openwall/john`, `bleeding-jumbo` branch) in a multi-stage build, copying out only the compiled `run/` directory into the final image.
- **Build time.** Compiling JtR from source takes a few minutes on first build. This is a one-time cost baked into the Docker image, not something that happens per-job.
- **Container sandbox limits.** Whatever host runs the backend needs to allow spawning subprocesses with CPU/memory/time limits (cgroups or equivalent). Some PaaS free tiers restrict this — worth confirming before picking a host in Phase 6.

## 3. JtR integration plan (`JohnService`, Phase 3)

- On startup: verify `JTR_BINARY` exists and is executable; run `john --list=formats` once to confirm the formats the exercise registry depends on are actually supported by this build.
- Per job: look up the exercise by ID in a **server-side registry** (not user input) to get its hash format, the synthetic hash file path, and the approved wordlist path.
- Invoke as an argument array, never `shell=True`, e.g. `["john", "--format=<fmt>", "--wordlist=<approved-path>", "<synthetic-hash-path>"]` — no field in this array is ever built from raw user input.
- Run under `subprocess` with a hard timeout (`MAX_EXECUTION_TIME`), capturing stdout/stderr incrementally for the SSE log stream.
- Read recovered passwords via `john --show` against the job's isolated `.pot` file, then delete the job's temp directory.
- If the binary is missing, misconfigured, or a format isn't supported, the API returns a clear error — the platform never fabricates a "cracked" result.

## 4. Threat model and mitigations

| Risk | Mitigation |
|---|---|
| User supplies arbitrary hash/wordlist/flags | Only predefined exercise IDs are accepted; all paths and flags come from the server registry |
| Shell injection | `subprocess` with argument arrays only, `shell=True` never used |
| Resource exhaustion (fork bombs, long jobs) | Per-job CPU/memory limits, `MAX_EXECUTION_TIME`, `MAX_CONCURRENT_JOBS` |
| Platform used to attack external targets | No network egress needed or permitted from the execution path; hashes are synthetic and bundled, not fetched |
| Privilege escalation inside container | Non-root `jtrlab` user, read-only mounts for `exercises/` where possible |
| Job state leaking between concurrent users | Each job gets its own temp directory under `JTR_TEMP_DIR`, cleaned up after completion/cancellation |
| Abuse via request flooding | Rate limiting at the API layer (Phase 3), request size limits |

**Open design question for Phase 3:** the brief asks for "no network access from the cracking container." The backend container itself needs network access to serve the API to the frontend. The cleaner version of this requirement is to isolate the *JtR subprocess* specifically (e.g. a network namespace with no route, or a nested rootless sub-container per job) rather than the whole backend service. We'll decide the exact mechanism (`unshare --net`, a sidecar executor container, or a seccomp/cgroup profile) during Phase 3 based on what the chosen host actually permits.

## 5. Repository structure

See the top-level `README.md`. No deviations from the brief's structure were needed.
