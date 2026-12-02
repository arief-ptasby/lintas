# lms-fe

Logistic Management System frontend built with [NG-ALAIN](https://ng-alain.com) (Angular 21 + ng-zorro-antd + Delon).

## Stack

- Angular 21 (standalone components, zoneless)
- NG-ALAIN / @delon 21
- ng-zorro-antd 21
- TanStack Query (server state)
- pnpm 11.7
- Node.js 22 (required; ng-alain does not support Node 24)

## Prerequisites

```bash
nvm use 22          # or: nvm install 22
corepack enable
corepack prepare pnpm@11.7.0 --activate
```

The backend API must be running on port 9000. See `lms-be/README.md` or the workspace [onboarding guide](../_workspaces/lms/docs/onboarding.md).

## Local development

```bash
pnpm install
pnpm start          # http://localhost:4200
```

Login with seed user `admin` / `ng-alain.com` (requires BE running with seeded DB).

API calls go to `/api/v1/` which is proxied to `http://localhost:9000` via `proxy.conf.js`.

## Docker — standalone

```bash
docker compose up -d
# http://localhost:4205
```

## Docker — docker-dev + Caddy

Add to `/etc/hosts`:

```
127.0.0.1 lms-fe.test
```

```bash
cd ~/Projects/docker-dev
docker compose up -d lms_fe caddy
# http://lms-fe.test
```

## Production build

```bash
pnpm run build:prod
# output: dist/lms-fe/browser
```

```bash
docker build --target serve -t lms-fe .
docker run -p 8080:8080 lms-fe
# http://localhost:8080
```

## Project structure

| Path | Purpose |
|------|---------|
| `src/app/core/` | Services, models, query hooks, auth, guards, navigation |
| `src/app/layout/` | Admin shell (sidebar, header) and passport layout |
| `src/app/routes/` | Feature pages organized by domain |
| `src/app/shared/` | Reusable components (`lms-data-table-card`, `lms-select`, etc.) |
| `src/styles/` | Global Less, shadcn-inspired design tokens |
| `proxy.conf.js` | Dev proxy `/api` → backend |

## Feature routes

| Route | Description |
|-------|-------------|
| `/dashboard` | Dashboard (placeholder KPIs) |
| `/users` | User management (list, detail, form) |
| `/roles` | Role & permission management |
| `/settings/*` | Settings (provinces, cities, areas, departments, positions) |
| `/companies` | Company management (list, detail, form + map) |
| `/passport/login` | Login page |

## Conventions

UI and route folder conventions are documented in:

- `.cursor/rules/ng-zorro-ui.mdc` — list pages, forms, components
- `.cursor/rules/route-structure.mdc` — folder layout per feature type

Workspace onboarding guide: `_workspaces/lms/docs/onboarding.md`

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm start` | Dev server on port 4200 |
| `pnpm run start:lan` | Dev server for Docker (0.0.0.0, polling) |
| `pnpm run build:prod` | Production build |
| `pnpm run lint` | ESLint + Stylelint |
