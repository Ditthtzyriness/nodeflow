# NodeFlow

**Visual workflow automation platform — modular TypeScript monorepo.**

NodeFlow is an extensible workflow builder foundation with a Next.js visual editor, typed workflow contracts, graph validation, node SDK, execution planning, and adapter boundaries.

> **Project status:** active foundation / early development. The visual editor is a graph editor. Core packages include validation, planning, SDK contracts, and in-memory development adapters. Production persistence, durable execution, authentication, and external integrations are not yet implemented.

## Engineering architecture

- **Web application:** Next.js App Router, React, TypeScript, Tailwind CSS, React Flow.
- **Contracts:** workflow and execution data types.
- **Workflow core:** graph validation and topological planning.
- **Node SDK:** versioned node definitions and registry.
- **Storage:** repository interfaces and in-memory development adapters.
- **Queue:** job contract and in-memory development queue.
- **Events:** typed asynchronous event bus.
- **Observability:** structured JSON logger.
- **Configuration:** validated runtime defaults.

## Monorepo structure

```text
nodeflow/
├── .github/                     # CI, ownership, PR templates
├── app/                         # Next.js routes and application shell
├── components/                  # React UI and workflow canvas
├── docs/
│   ├── adr/                     # Architecture decision records
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   ├── INTEGRATIONS.md
│   ├── SECURITY.md
│   └── TESTING.md
├── infra/                       # Deployment boundaries and infra decisions
├── packages/
│   ├── contracts/               # Shared workflow/execution contracts
│   ├── workflow-core/           # Validation and topological planning
│   ├── node-sdk/                # Extensible node API and registry
│   ├── storage/                 # Repository interfaces + memory adapter
│   ├── queue/                   # Job queue abstraction + memory adapter
│   ├── events/                  # Typed event bus
│   ├── observability/           # Structured logging
│   └── config/                  # Runtime configuration
├── services/                    # Future durable workers / schedulers
├── src/                         # Current app domain and server modules
├── tests/                       # Cross-cutting tests
├── tooling/                     # Repository verification scripts
└── package.json                 # npm workspace root
```

## Quick start

```bash
git clone https://github.com/Ditthtzyriness/nodeflow.git
cd nodeflow
npm install
npm run dev
```

## Quality gates

```bash
npm run lint
npm run typecheck
npm test
npm run check:workspaces
npm run check
```

## Vercel deployment

Import the repository and keep the **repository root** as the Vercel project root. Select the Next.js preset and use `npm run build`. The web application remains at the root while shared packages are managed as npm workspaces.

No environment variables are required for the current prototype. Durable queues, database persistence, credentials, and production integrations will require provider configuration when implemented.

## Security boundaries

Workflow JSON is untrusted input. Never evaluate user-supplied JavaScript. External HTTP nodes must enforce host allowlists, DNS/IP validation, private-network blocking, redirect policy, bounded timeouts, and response-size limits. Never expose credentials to browser code.

The in-memory storage and queue implementations are development adapters only. Vercel Functions are not a substitute for durable long-running workers.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development guide](docs/DEVELOPMENT.md)
- [Integration design](docs/INTEGRATIONS.md)
- [Security baseline](docs/SECURITY.md)
- [Testing strategy](docs/TESTING.md)
- [Architecture decisions](docs/adr/)

## License

MIT.
