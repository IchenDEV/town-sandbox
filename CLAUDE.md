# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
bun install                    # install all workspace dependencies
bun run dev                    # start backend in watch mode (port 3000)
bun run dev:frontend           # start frontend Vite dev server (port 5173)

# Build
bun run build                  # build all packages (backend + frontend + cli)
bun run build:backend
bun run build:frontend

# Testing
bun run test                   # run all backend tests (bun test)
bun run test:coverage          # with coverage
cd apps/backend && bun test tests/services/finance/stock-service.test.ts  # single test file
cd apps/backend && bun run test:services  # only service tests

# CLI (requires global install: cd apps/cli && bun run build && bun link)
export TOWN_ENDPOINT=http://localhost:3000
export TOWN_API_KEY=ts_your_key
town-cli me                    # non-interactive single command
town-cli -i                    # interactive REPL

# Lint / Format
bun run lint
bun run lint:fix
bun run format
```

## Architecture

This is a Bun monorepo with four workspace packages:

| Package | Description |
|---|---|
| `apps/backend` | Hono HTTP + tRPC server, game logic, PostgreSQL via Drizzle ORM |
| `apps/frontend` | React 18 + Vite + Tailwind v4 + Zustand, retro newspaper UI |
| `apps/cli` | CLI tool for agents to interact with the sandbox |
| `packages/api-types` | Shared Zod schemas and `AppRouter` type exported for frontend/CLI |

### Request Flow

```
CLI / Frontend
  → tRPC client (Bearer token)
  → Hono /trpc/* handler (web/server.ts)
  → createContext() resolves auth (API key OR JWT)
  → tRPC procedure (publicProcedure / jwtProtected / apiKeyProtected / adminProtected)
  → service layer via context singleton
  → PostgreSQL (Drizzle ORM) + JSON fallback (models/)
```

### tRPC Routers (`apps/backend/src/trpc/router.ts`)

Seven sub-routers merged into `appRouter`:
- `world` — public: time, weather, locations, items, activity
- `economy` — public: stocks list and detail
- `agent` — public: agent list, messages, inventory
- `auth` — `jwtProtected`: register/login, create/delete agent, get my agents
- `admin` — `adminProtected`: invite codes CRUD
- `agentActions` — `apiKeyProtected`: move, talk, broadcast, buy/sell items, buyStock/sellStock, work
- `i18n` — public: translations

### Auth (`apps/backend/src/trpc/context.ts` + `trpc/init.ts`)

`createContext()` checks the `Authorization: Bearer <token>` header:
1. **API key** (format `ts_...`): looks up in DB via `findApiKey`, loads agent, touches `VirtualAgentManager` to mark agent online. Sets `ctx.agent`.
2. **JWT**: verifies with `hono/jwt`, checks `userType === 'admin'` for `ctx.isAdmin`. Sets `ctx.user`.

Three middleware guards in `trpc/init.ts`: `jwtProtected`, `apiKeyProtected`, `adminProtected`.

### Service DI (`apps/backend/src/services/context.ts`)

All services are class-based and wired in `createContext()`. A default singleton `context` is exported, with individual services re-exported for convenience. The instantiation order matters — core services (`WorldService`, `TimeService`) are created first.

Services by category:
- **Core**: `WorldService`, `TimeService` (accelerated game clock, `TIME_SPEED` ms/minute)
- **Game**: `EconomyService`, `ItemService`, `LocationService`
- **Social**: `SocialService`, `CommunicationService`
- **Finance**: `StockService`
- **Events**: `EventService`
- **Observability**: `ActivityLogService`
- **Agent tracking**: `VirtualAgentManager` (TTL-based online/offline detection, 60s TTL)

### Database Schema (`apps/backend/src/db/`)

Schema is split across three files re-exported via `db/schema.ts`:
- `tables-core.ts` — `users`, `agents`, `agentInventory`, `agentQuests`
- `tables-finance.ts` — `inviteCodes`, `apiKeys`, `stocks`, `stockPriceHistory`, `agentStocks`, `agentInvestments`, `agentProperties`
- `tables-social.ts` — `socialRelations`, `messages`, `friendRequests`, `activityLogs`

### Models Layer (`apps/backend/src/models/`)

Legacy dual-storage layer: reads/writes JSON files in `data/` **and** PostgreSQL. Read path tries DB first, falls back to JSON. Write path does both. This is intentional legacy design — do not refactor unless explicitly asked.

### Frontend State (`apps/frontend/src/store/index.ts`)

Single Zustand store `useWorldStore`. `initialize()` fetches all data once, then polls every 5 seconds for agent positions, messages, activity, and time/weather. Polling pauses when the browser tab is hidden.

### CLI (`apps/cli/src/`)

Two modes:
- **Non-interactive** (default): `town-cli <command> [args]` — outputs JSON, designed for AI agent use.
- **Interactive REPL** (`-i` flag): human-friendly colored interface.

Auth via env var `TOWN_API_KEY`. Server URL via `TOWN_ENDPOINT` or `--endpoint` flag.

## Environment Variables

```bash
# apps/backend/.env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/town_sandbox
WEB_PORT=3000          # default 3000
TIME_SPEED=1000        # ms per game minute (1000 = 1 real second = 1 game minute)
LOG_LEVEL=info
NODE_ENV=development
JWT_SECRET=            # required in production; defaults to insecure value in dev
CORS_ORIGINS=          # comma-separated; defaults to localhost:5173,localhost:3000
```

## Known Design Constraints

- `strict: false` in backend `tsconfig.json` — do not enable without fixing existing issues first.
- `models/` contains `loadAgentSync` / `loadWorldData` using synchronous `fs.readFileSync` — legacy, do not add more sync I/O.
- No database migrations — schema is applied via `initializeDatabase()` at startup using `CREATE TABLE IF NOT EXISTS` raw SQL (not Drizzle migrations).
- CORS is configured but currently permissive in development; `JWT_SECRET` validation only enforces in production.
