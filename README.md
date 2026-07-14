# Todo API with PostgreSQL & Docker

A layered architecture Todo API demonstrating storage abstraction: swap in-memory repo for Postgres without changing service/routes.

## Architecture

```
src/
├── domain/           # Pure domain logic (no external deps)
│   ├── types.ts      # Todo, CreateTodoInput, UpdateTodoInput
│   ├── repository.ts # TodoRepository interface
│   └── service.ts    # TodoService (business logic)
├── infrastructure/
│   ├── in_memory/    # InMemoryTodoRepository (for tests/dev)
│   └── postgres/     # PostgresTodoRepository (production)
├── presentation/     # Fastify routes (HTTP layer)
├── config.ts         # Environment config
└── main.ts           # App entry point (wires everything)
```

**Key point**: `TodoService` and routes depend only on `TodoRepository` interface. Swapping storage = changing one import in `main.ts`.

## Quick Start (Docker)

```bash
docker compose up --build
```

- API: http://localhost:3000
- Postgres: localhost:5432 (user: postgres, pass: postgres, db: todos)

## Local Development

```bash
cp .env.example .env
# edit .env if needed
npm run dev
```

## API Endpoints

| Method | Path       | Description          |
|--------|------------|----------------------|
| GET    | /health    | Health check         |
| GET    | /todos     | List all todos       |
| GET    | /todos/:id | Get todo by ID       |
| POST   | /todos     | Create todo          |
| PATCH  | /todos/:id | Update todo          |
| DELETE | /todos/:id | Delete todo          |

## Proving Persistence Works

```bash
# 1. Start the stack
docker compose up --build -d

# 2. Create a todo
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Docker"}'

# 3. Verify it exists
curl http://localhost:3000/todos

# 4. Restart everything (containers + volumes persist)
docker compose down
docker compose up -d

# 5. Verify todo survived the restart
curl http://localhost:3000/todos
# → Returns the same todo with same ID
```

The `pgdata` Docker volume persists Postgres data across `docker compose down/up`.

## Swapping Storage (Architecture Proof)

In `src/main.ts`, change **one line**:

```typescript
// From Postgres (production)
import { PostgresTodoRepository } from './infrastructure/postgres/repository';
const repo = new PostgresTodoRepository(config.databaseUrl);

// To in-memory (tests/dev) — service & routes unchanged
import { InMemoryTodoRepository } from './infrastructure/in_memory/repository';
const repo = new InMemoryTodoRepository();
```

No changes to `TodoService`, routes, or domain types. That's the layered architecture payoff.

## Project Structure

```
.
├── docker-compose.yml   # App + Postgres + volume
├── Dockerfile           # Multi-stage build
├── init.sql             # Schema (runs on first DB init)
├── src/
│   ├── domain/          # Types, repository interface, service
│   ├── infrastructure/  # Repository implementations
│   ├── presentation/    # Fastify routes
│   ├── config.ts
│   └── main.ts
├── .env.example         # Committed template
├── .gitignore           # Ignores .env, node_modules, dist
└── package.json
```

## Scripts

| Command              | Description                |
|----------------------|----------------------------|
| `npm run dev`        | Dev server with hot reload |
| `npm run build`      | Compile TypeScript         |
| `npm start`          | Run compiled output        |
| `docker compose up`  | Full stack (app + DB)      |