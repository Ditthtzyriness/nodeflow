# Security baseline

- Treat workflow JSON as untrusted input.
- Validate graph structure before planning or execution.
- Do not execute arbitrary JavaScript from workflow definitions.
- Do not expose credentials to client components.
- HTTP integrations must defend against SSRF with strict host allowlists and DNS/IP validation.
- Apply execution timeouts, request/response size limits, and rate limits.
- Mask secrets and sensitive payload fields in logs.
- Use durable queues for long-running jobs instead of relying on one serverless invocation.
- The current HTTP node is intentionally disabled in the local engine.