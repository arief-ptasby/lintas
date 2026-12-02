# Peta pengembangan Lintas (BE + FE)

Monorepo ini menggabungkan **backend** (NestJS) dan **frontend** (Angular ng-alain). Setiap fitur bisnis biasanya punya pasangan modul BE + folder route FE.

## Alur kerja harian

1. **PostgreSQL** — layanan `postgresql-x64-16` harus running.
2. **Backend** — `.\start-backend.ps1` (API `:9100`, Swagger `/api/v1/docs`).
3. **Frontend** — `.\start-frontend.ps1` (UI `:4210`, proxy `/api` → BE).
4. **Satu fitur =** ubah Prisma (jika perlu) → BE (module/DTO/service/controller) → FE (route, halaman, service API, permission guard).

## Set fitur ↔ lokasi kode

| Domain | API prefix (`/api/v1/...`) | Backend (`backend/src/modules/`) | Frontend (`frontend/src/app/routes/`) | Permission slug (inti) |
|--------|----------------------------|-----------------------------------|----------------------------------------|-------------------------|
| Dashboard | `dashboard` | `dashboard/` | `dashboard/` | `dashboard.read` |
| Auth / bootstrap | `login`, `app`, `auth/...` | `auth/`, `app-bootstrap/` | `passport/` | — |
| User management | `users`, `roles`, `permissions` | `user-management/` | `user-management/` | `user_management.*` |
| Master regional | `settings/regionals` | `settings/regionals/` | `settings/` (regionals) | `regionals.*` |
| Master terminal | `settings/terminals` | `settings/terminals/` | `settings/` | `terminals.*` |
| Master perusahaan | `settings/companies` | `settings/companies/` | `settings/` | `companies.*` |
| Master sumbu/roda | `settings/axles` | `settings/axles/` | `settings/` | `axles.*` |
| Gudang | `settings/warehouses` | `settings/warehouses/` | `settings/` | `warehouses.*` |
| Zona gudang (WMS) | `settings/warehouse-storage-zones` | `settings/warehouse-storage-zones/` | `settings/warehouses` (detail) | `warehouse_storage_zones.*` |
| Putaway gudang | `warehouse-putaway` | `warehouse-putaway/` | `warehouse-putaway/` | `warehouse_putaway.*` |
| Checklist DI — kategori | `settings/di-checklist-categories` | `settings/di-checklist/` (panel kiri) | `settings/di-checklist` | `di_checklist_categories.*` |
| Checklist DI — item | `settings/di-checklist-items` | `settings/di-checklist/` (panel kanan) | `settings/di-checklist` | `di_checklist_items.*` |
| Ukuran ban | `settings/tire-sizes` | `settings/tire-sizes/` | `settings/` | `tire_sizes.*` |
| Checklist ban (TVC) | `settings/tire-checklist-items` | `settings/tire-checklist-items/` | `settings/` | `tire_checklist_items.*` |
| Kendaraan | `vehicles` | `vehicles/` | `vehicles/` | `vehicles.*` |
| Dokumen kendaraan | `vehicle-documents` | `vehicle-documents/` | `vehicle-documents/` | `vehicle_documents.*` |
| Stok ban | `inventory-bans` | `inventory-bans/` | `inventory-bans/` | `inventory_bans.*` |
| Tire Visual Check | `tire-visual-check` | `tire-visual-check/` | `tire-visual-check/` | `tire_visual_check.*` |
| Mutasi (lepas/pasang) | `mutasi` | `mutasi/` | `mutasi/` | `mutasi.*` |
| Berita acara | `berita-acara` | `berita-acara/` | `berita-acara/` | `berita_acara.*` |
| Rotasi ban | `rotasi` | `rotasi/` | `rotasi/` | `rotasi.*` |
| Vulkanisir | `vulkanisir` | `vulkanisir/` | `vulkanisir/` | `vulkanisir.*` |
| Alih supply | `alih-supply` | `alih-supply/` | `alih-supply/` | `alih_supply.*` |

Routing BE terpusat di `backend/src/app-routing.module.ts`. Menu & route FE di `frontend/src/app/routes/routes.ts`.

## Checklist menambah / mengubah fitur

### Backend

1. **Schema** — `backend/prisma/schema.prisma` + `pnpm db:migrate` (dari folder `backend`).
2. **Modul** — folder di `modules/<nama>/`: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `entities/` (mapper Prisma).
3. **Route prefix** — daftarkan di `*-routing.ts` modul induk + import di `app-routing.module.ts`.
4. **RBAC** — tambah slug di `backend` seeder permission (`PERMISSION_TREE` / prisma seed) agar sinkron dengan FE.
5. **Uji** — Swagger `http://localhost:9100/api/v1/docs` atau test Vitest di modul terkait.

### Frontend

1. **Permission** — `frontend/src/app/core/constants/permissions.constant.ts` (`PERMISSION_TREE` + `PERMISSIONS`).
2. **Route** — `routes/<fitur>/routes.ts`, lalu spread di `routes/routes.ts`.
3. **API client** — biasanya `frontend/src/app/core/services/` atau query di `core/query/`.
4. **Halaman** — list / detail / form / print (beberapa fitur punya route print di luar layout, contoh TVC & mutasi).
5. **Menu** — konfigurasi menu ng-alain (layout / startup service) jika perlu entri baru.

### Database & seed

```powershell
cd backend
cp .env.development .env   # sekali saja
pnpm install
pnpm exec prisma migrate dev
pnpm db:seed
```

## Diagnostik cepat

| Gejala | Cek |
|--------|-----|
| 401 / tidak bisa login | BE jalan? seed user? header `token` (ng-alain) |
| 403 di halaman | Role user punya permission slug? |
| FE kosong tapi API OK | Route guard / permission di `routes.ts` |
| Upload foto TVC gagal | folder `backend/uploads`, env storage |
| CORS / network | Pakai FE `:4210` (proxy), jangan panggil BE langsung dari browser tanpa proxy |

## Repositori & upstream

| Remote | URL |
|--------|-----|
| GitHub (`origin`) | https://github.com/arief-ptasby/lintas |
| GitLab (`gitlab`) | https://gitlab.com/arief-ptasby/lintas |

Kode asli pernah terpisah: `lintas-backend` / `lintas-frontend` (GitLab `achmadferoza`). Monorepo ini untuk development lokal Anda; push ke `origin` dan `gitlab` menyinkronkan salinan yang sama.

Push ke keduanya setelah commit:

```powershell
git push origin main
git push gitlab main
```

## Prompt untuk AI / Cursor

Saat meminta peningkatan fitur, sebutkan **nama domain** dari tabel di atas, contoh:

> "Improve **Tire Visual Check**: tambah filter tanggal di list BE + FE, permission tetap `tire_visual_check.read`."

Itu memetakan langsung ke folder modul yang benar di BE dan FE.