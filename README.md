# Lintas

Monorepo **Lintas Fleet** (manajemen ban & armada): NestJS API + Angular UI.

| Repositori | URL |
|------------|-----|
| GitHub | https://github.com/arief-ptasby/lintas |
| GitLab | https://gitlab.com/arief-ptasby/lintas |

Peta folder modul BE/FE dan checklist fitur: [`docs/DEVELOPMENT-MAP.md`](docs/DEVELOPMENT-MAP.md).

## Prerequisites

- Node.js 22 (sudah ada di `.tools/node-v22.23.4`)
- PostgreSQL 16 (`postgresql-x64-16` Windows service)
- pnpm 11.7 (via corepack)

## Start

**Satu klik** (buka 2 jendela PowerShell):

```powershell
cd C:\laragon\www\Lintas
.\start-all.ps1
```

Atau manual — 2 terminal:

```powershell
cd C:\laragon\www\Lintas
.\start-backend.ps1   # Terminal 1 — API
.\start-frontend.ps1  # Terminal 2 — UI
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:4210 |
| Backend API | http://localhost:9100/api/v1 |
| Swagger | http://localhost:9100/api/v1/docs |

Login seed: `admin` / `admin123`

## Struktur

```
Lintas/
  backend/     # NestJS + Prisma
  frontend/    # Angular ng-alain
  docs/        # Peta pengembangan
  .tools/      # Node 22 lokal (gitignore — tidak di-push)
```

Frontend mem-proxy `/api` → `http://localhost:9100` via `frontend/proxy.conf.js`.

## Git (dual remote)

```powershell
git remote -v
# origin  → GitHub
# gitlab  → GitLab

git push origin main
git push gitlab main
```
