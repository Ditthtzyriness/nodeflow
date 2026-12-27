# NodeFlow

**Visual workflow automation for the web.**

NodeFlow is an open-source workflow builder foundation for designing automations on an interactive node canvas. Built with Next.js, React, TypeScript, and React Flow, with a deployment path designed for Vercel.

> **Current status:** early UI prototype. The canvas supports adding, connecting, selecting, editing, deleting, and exporting nodes. The Test Workflow action is a local UI preview only; it does not execute external requests or durable jobs yet.

## Current features

- Interactive node canvas powered by [React Flow](https://reactflow.dev/)
- Trigger, HTTP request, condition, and output node types
- Drag, connect, select, and delete nodes
- Searchable node library and quick-add
- Node inspector for editing labels
- Export workflow graph as JSON or copy to clipboard
- Minimap, zoom controls, and responsive dark workspace

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js App Router |
| Language | TypeScript |
| UI | React |
| Styling | Tailwind CSS v4 |
| Canvas | React Flow (@xyflow/react) |
| State | Zustand |
| Icons | Lucide |
| Hosting | Vercel |

## Requirements

- Node.js 20+
- npm 10+

## Getting started

```bash
git clone https://github.com/Ditthtzyriness/nodeflow.git
cd nodeflow
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript checks |
| `npm test` | Run the test suite with Node.js test runner and `tsx` |
| `npm run check` | Run lint, type checks, and tests |

## Deploy to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new).
2. Select the **Next.js** framework preset.
3. Keep the default build command, `npm run build`.
4. Keep the default output configuration.
5. Deploy.

No environment variables are required for this UI prototype. Database, authentication, AI, and execution services will be introduced in later milestones.

## Repository structure

```text
app/
  api/workflows/validate/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  workflow-editor.tsx
src/
  domain/
    executions/engine.ts
    nodes/registry.ts
    workflows/{types,validate,planner}.ts
  server/
    http/responses.ts
    workflows/service.ts
  shared/
    constants/app.ts
    utils/{cn,ids}.ts
  store/workflow-store.ts
tests/
  workflow-validation.test.ts
docs/
  ARCHITECTURE.md
  SECURITY.md
```

The domain layer is framework-independent. API handlers validate untrusted workflow input before it reaches planning or execution. The current execution engine is deliberately conservative: it does not make arbitrary outbound HTTP requests.

## Roadmap

- [ ] Versioned workflow schema and graph validation
- [ ] Import workflow JSON
- [ ] Undo/redo and keyboard shortcuts
- [ ] Persistent workflows and version history
- [ ] HTTP node configuration and response mapping
- [ ] Safe execution engine, timeouts, retries, and idempotency
- [ ] Webhook and scheduled triggers
- [ ] Credentials vault and secret masking
- [ ] Execution logs and step inspection
- [ ] Custom node SDK and integration registry
- [ ] AI-assisted workflow generation
- [ ] Workspaces, access control, and templates

## Architecture and security principles

The workflow graph is modeled as typed nodes and directed edges. Future execution must validate graph shape and node configuration on the server. Provider keys must never be exposed to browser code. Never execute arbitrary user-supplied JavaScript on the application server. Apply outbound host restrictions to mitigate SSRF, enforce execution limits, and mask secrets in logs.

Vercel Functions are suitable for bounded request/response operations. Long-running workflows should use durable queue or workflow infrastructure rather than relying on a single serverless invocation staying alive.

## License

MIT. See [LICENSE](./LICENSE).
