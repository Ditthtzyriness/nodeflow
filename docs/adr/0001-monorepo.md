# ADR 0001: Adopt a workspace monorepo

- Status: Accepted
- Date: 2026-12-27

## Context
The editor, domain engine, integrations, and infrastructure contracts need independent evolution without duplicating shared types.

## Decision
Keep the Next.js application at the repository root for straightforward Vercel deployment. Put reusable capabilities in npm workspaces under packages/. This is an incremental monorepo: packages are private and independently testable, while the web app remains the deployment entry point.

## Consequences
- Shared contracts become the source of truth for package boundaries.
- Runtime adapters can be replaced without rewriting domain logic.
- Vercel deploys the root Next.js app; durable workers and external services remain separate deployment concerns.
- Workspace packages must not import app-specific modules.