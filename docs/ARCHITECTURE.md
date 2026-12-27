# Architecture

NodeFlow separates the visual editor from workflow domain rules and server-side execution concerns.

## Layers

- **app/** — Next.js routes, layouts, and route handlers.
- **components/** — interactive React presentation components.
- **src/domain/** — framework-independent workflow types, node registry, validation, planning, and execution contracts.
- **src/server/** — request/response helpers and server-side application services.
- **src/store/** — client-side editor state.
- **src/shared/** — constants and small cross-layer utilities.
- **tests/** — domain-level automated tests.

## Workflow lifecycle

1. The editor produces a versioned workflow definition.
2. The server validates IDs, node types, and edge references.
3. The planner computes a topological order and rejects cyclic graphs.
4. The execution engine processes supported node types and records per-step results.
5. Integrations are added behind server-only adapters with explicit policies.

## Runtime and security boundaries

The current local engine deliberately does not perform arbitrary HTTP requests. A production HTTP node must use an allowlisted connector, enforce destination and DNS/IP checks, block private and link-local ranges, apply timeouts and response-size limits, and keep credentials server-side. Never evaluate workflow-supplied JavaScript. Long-running work needs durable execution infrastructure; a single Vercel Function is not a durable job runner.

## Vercel deployment

The Next.js app and bounded validation APIs can deploy to Vercel. Persistent workflow storage, queues, and scheduled execution should be backed by external services selected for the deployment's durability and region requirements. No environment variables are needed for the current prototype.