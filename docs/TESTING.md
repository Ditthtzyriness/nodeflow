# Testing strategy

- Unit: graph validation, topological planning, node config validation.
- Contract: adapter and storage interface compatibility.
- Integration: API handlers with controlled repositories and connector fakes.
- End-to-end: create, edit, save, validate, and inspect an execution.
- Security: SSRF regression cases, secret redaction, authorization boundaries, payload limits.

CI runs lint, TypeScript checks, Node test runner suites, and workspace manifest verification.