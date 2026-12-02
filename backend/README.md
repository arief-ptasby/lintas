# lintas-be

Backend API for **Lintas Fleet** (Tyre & Fleet Management System), built with NestJS 11, Fastify, Prisma, and PostgreSQL.

## Tech Stack

- **NestJS 11** with Fastify adapter
- **Prisma** ORM + PostgreSQL 16
- **JWT** authentication (ng-alain compatible `token` header)
- **pnpm** package manager
- **Vitest** for testing
- **Docker** for development and production

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm 10+
- Docker (optional, recommended)

### Local Development (without Docker)

```bash
cp .env.development .env
pnpm install
pnpm exec prisma migrate dev
pnpm db:seed
pnpm start:dev
```

API: http://localhost:9100/api/v1
Swagger: http://localhost:9100/api/v1/docs

### Local Development (with Docker)

```bash
docker compose up --build
```

PostgreSQL is exposed on port `15432` (to avoid conflicts with local Postgres).

### Default Seed Users

| Username | Password | Role |
|----------|----------|------|
| admin | ng-alain.com | super_admin |
| user | ng-alain.com | user |

## API Structure

All endpoints are versioned under `/api/v1/`:

| Module | Base Path |
|--------|-----------|
| Auth | `/api/v1/auth` |
| User Management / Users | `/api/v1/user-management/users` |
| User Management / Roles | `/api/v1/user-management/roles` |
| User Management / Permissions | `/api/v1/user-management/permissions` |
| Regionals | `/api/v1/regionals` |
| App Bootstrap | `/api/v1/app` |
| Health | `/api/v1/health` |

### Legacy Routes (ng-alain compatibility)

- `POST /api/v1/login/account` — login alias
- `POST /api/v1/register` — register alias

## Scripts

```bash
pnpm start:dev      # Development with hot reload
pnpm build          # Production build
pnpm test           # Unit tests
pnpm test:e2e       # E2E tests
pnpm lint           # ESLint
pnpm db:migrate     # Run migrations (dev)
pnpm db:seed        # Seed database
```

## Project Structure

```
src/
├── common/         # Decorators, guards, filters, DTOs, permission constants
├── config/         # Environment validation (Zod)
├── core/           # Prisma, health checks, pagination, cache
├── database/       # RBAC + master data seeders
└── modules/        # Domain modules (auth, user-management, regionals, ...)
```

## Workspace docs

See the Lintas Fleet workspace [`AGENTS.md`](../_workspaces/lintas/AGENTS.md) and [`docs/`](../_workspaces/lintas/docs/) for domain map, permissions, and migration notes.

## Deployment

See [deploy/biznet/README.md](deploy/biznet/README.md) for Biznet Cloud deployment instructions.
