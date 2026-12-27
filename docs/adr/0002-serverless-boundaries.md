# ADR 0002: Respect serverless execution boundaries

- Status: Accepted
- Date: 2026-12-27

Vercel Functions handle bounded request/response work. Long-running, retryable, or durable workflow execution must run on an external durable orchestration or queue service. The in-memory queue and repositories are development adapters only and do not persist across instances.