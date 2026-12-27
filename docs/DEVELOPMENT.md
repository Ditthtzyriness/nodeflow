# Development guide

## Workspace layout
Reusable domain contracts and runtime capabilities live in npm workspaces under packages/. The Next.js application remains at the root so Vercel can deploy it using the standard Next.js preset.

## Local workflow
```bash
npm install
npm run check
npm run dev
```

## Package rules
1. Import shared types from @nodeflow/contracts.
2. Keep browser code free of secrets and server-only modules.
3. Keep domain packages independent from Next.js.
4. Add tests beside core package behavior.
5. Do not add outbound HTTP execution without SSRF controls, allowlists, timeouts, and response limits.
6. Use durable external infrastructure for production queues and execution state.