# Gudang — zona penyimpanan, staging, & histori (target)

Dokumen ini merangkum kebutuhan bisnis Anda dan cara menanamkannya di Lintas (BE + FE), menggantikan konsep **satu** `storage_type` / `capacity_tire` di master gudang dengan **banyak zona** per gudang.

## Ringkasan kebutuhan

| # | Kebutuhan |
|---|-----------|
| 1 | Satu gudang punya **banyak baris zona**; **tipe sama boleh diulang** (mis. 2× RACKING); tiap baris punya **kapasitas maksimum** dan **jumlah saat ini**. |
| 2 | Transaksi yang memilih gudang juga memilih **zona**; UI menampilkan **saat ini / maks**; **boleh over-capacity** (warning, tidak hard block). |
| 3 | **Lepas ban** → tidak langsung ke zona; masuk **staging / karantina** (block staging area). **Putaway** = menu/transaksi terpisah: staging → zona. |
| 4 | Di master gudang: **datatable zona** + **histori pergerakan** per zona + **qty saat ini**. |

Field `storage_type` / `capacity_tire` di tabel `warehouses` (rilis singkat) dianggap **legacy** — nilainya bisa dipindah ke zona default saat migrasi, lalu tidak dipakai di UI baru.

---

## Model data (Prisma — usulan)

```
Warehouse
  ├── warehouse_storage_zones[]     // banyak zona per gudang
  ├── (opsional) default_staging_zone_id
  └── inventoryBans (tetap warehouse_id utama)

WarehouseStorageZone
  id, warehouse_id
  code                    // unik per gudang, mis. Z-RACK-01
  name                    // label operator
  storage_type            // RACKING | STAGING_FLOOR | BLOCK_STACK | DRIVE_IN | MIXED | OTHER
  is_staging              // true = area loading/karantina (biasanya 1 per gudang)
  capacity_max            // slot ban (integer, wajib untuk zona non-staging)
  capacity_current        // integer, di-maintain lewat movement (bisa juga derived)
  sort_order, is_active
  notes

InventoryBan (perluasan)
  warehouse_id              // gudang fisik (tetap)
  warehouse_zone_id         // null = di staging / belum putaway; terisi = lokasi detail
  // status Tetap: Gudang, Terpasang, ...

WarehouseStorageMovement
  id
  warehouse_id, zone_id
  inventory_ban_id
  movement_type             // IN_STAGING | PUTAWAY | PICK | TRANSFER | ADJUST
  qty_delta                 // biasanya +1 / -1 per ban
  balance_after             // snapshot qty di zona setelah movement
  reference_type            // mutasi | putaway | transfer | manual
  reference_id              // tire_transaction_log_id / putaway_id
  notes, user_id, created_at
```

**Kapasitas saat ini:** disarankan **counter di zona** (`capacity_current`) di-update dalam transaksi DB yang sama dengan movement, agar list cepat. Validasi konsistensi periodik: `count(ban where zone_id = X) === capacity_current`.

**Staging:** setiap gudang aktif punya minimal **1 zona `is_staging = true`** (auto-create saat gudang dibuat: `STAGING-01`, kapasitas besar atau tanpa max). Lepas ban → `warehouse_zone_id = staging zone`, `status = Gudang` (atau status baru `Staging` jika ingin filter terpisah — lihat di bawah).

### Opsi status ban: `Staging` vs `Gudang`

| Opsi | Kelebihan |
|------|-----------|
| **A.** Tetap `Gudang`, bedakan lewat `warehouse_zone_id` ke staging | Minimal diff mutasi/pasang |
| **B.** Enum baru `Staging` | Filter jelas; pasang dari gudang hanya dari zona non-staging |

**Rekomendasi awal: Opsi A** — pasang hanya dari ban dengan `zone.is_staging = false` (query mutasi workspace).

---

## Alur proses

```mermaid
flowchart LR
  subgraph armada
    T[Terpasang]
  end
  subgraph gudang
    S[Zona Staging / Karantina]
    Z1[Zona Racking A]
    Z2[Zona Floor B]
  end
  T -->|Mutasi LEPAS + pilih gudang| S
  S -->|Putaway tx| Z1
  S -->|Putaway tx| Z2
  Z1 -->|Mutasi PASANG| T
```

### 1. Lepas ban (Mutasi / TVC follow-up)

- Input: gudang tujuan (sudah ada implisit lewat regional ban / perlu eksplisit `warehouse_id` di DTO lepas).
- **Tidak** pilih tipe penyimpanan akhir.
- System: set `warehouse_id`, `warehouse_zone_id` = **zona staging** gudang itu, tulis:
  - `TireTransactionLog` (LEPAS) seperti sekarang
  - `WarehouseStorageMovement` (`IN_STAGING`, zone = staging, +1)

### 2. Putaway (menu baru)

- List: ban di staging gudang (`zone.is_staging` + `warehouse_id`).
- Create putaway: pilih ban (multi), **zona tujuan** (boleh tipe sama berkali-kali — beda `zone_id`).
- UI: **current / max** untuk zona tujuan; jika `current + n > max` → **warning**, tetap submit.
- Tulis movement `PUTAWAY` (−1 staging, +1 zona tujuan) + update `warehouse_zone_id`.

### 3. Pasang ban (Mutasi)

- Workspace: daftar ban `Gudang` + `warehouse_zone_id` **bukan staging** (opsional filter zona).
- Modal pasang (fase lanjut): pilih ban → tampil **gudang · zona (current/max)**; pada pick/PASANG: movement `PICK` dari zona (−1).

### Transaksi lain (Vulkanisir, rotasi, import ban)

- Semua yang set `warehouse_id` perlu keputusan: langsung staging atau langsung zona (default **staging** untuk konsistensi).

---

## UI / modul

| Area | Lokasi FE (usulan) | Permission (usulan) |
|------|-------------------|---------------------|
| Master zona (CRUD) | Gudang → Detail → tab **Zona penyimpanan** (datatable) | `warehouses.update` atau `warehouse_zones.*` |
| Histori zona | Row action **Histori** → drawer/table `movements` | `warehouse_zones.read` |
| Antrian staging | Gudang → **Staging** atau menu **Putaway** | `warehouse_putaway.*` |
| Putaway form | Putaway → create | `warehouse_putaway.create` |

**Kolom datatable zona**

| Kode | Nama | Tipe | Staging? | Saat ini | Maks | % | Aksi |
|------|------|------|----------|----------|------|---|------|
| Z-R-01 | Racking Baris 1 | RACKING | | 120 | 200 | 60% | Edit, Histori, Nonaktifkan |

---

## API (usulan prefix)

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/settings/warehouses/:id/zones` | List zona + current/max |
| POST | `/settings/warehouses/:id/zones` | Tambah zona (tipe boleh duplikat) |
| PATCH | `/settings/warehouses/:warehouseId/zones/:zoneId` | Edit kapasitas, nama |
| DELETE | soft | Nonaktifkan zona (blokir jika `capacity_current > 0`) |
| GET | `/settings/warehouses/:warehouseId/zones/:zoneId/movements` | Histori paginated |
| GET | `/operations/warehouse-putaway` | List staging per gudang |
| POST | `/operations/warehouse-putaway` | Putaway batch |

---

## Dampak kode yang ada

| Modul | Perubahan |
|-------|-----------|
| `mutasi.service` `lepasInternal` | Set `warehouse_id`, `warehouse_zone_id` staging; movement IN_STAGING |
| `mutasi` workspace query | Exclude staging dari “ban siap pasang” atau pisahkan list |
| `inventory-bans` | Filter `zone_id`, tampilkan lokasi di detail |
| `Warehouse` form | Hapus satu field tipe/kapasitas header; kelola lewat tab zona |
| `TireTransactionLog` | Opsional link `warehouse_zone_id` di log untuk audit |

---

## Fase implementasi

| Fase | Scope | Hasil |
|------|-------|--------|
| **1** | Prisma + migrasi; auto staging zone; CRUD zona di detail gudang; movements kosong | Master siap |
| **2** | Lepas → staging; counter + movement | Alur masuk gudang benar |
| **3** | Menu Putaway + histori zona | Staging → zona |
| **4** | Pasang + transaksi lain pilih zona; UI current/max + warning over-cap | Operasional lengkap |
| **5** | Laporan, rekonsiliasi count vs counter | Stabilitas |

---

## Keputusan yang perlu Anda konfirmasi

1. **Status ban di staging:** Opsi A (`Gudang` + flag zona) atau Opsi B (enum `Staging`)?
2. **Satuan kapasitas:** tetap **jumlah ban (1 ban = 1 slot)** atau nanti ada ban besar/kecil?
3. **Lepas ban:** apakah user **wajib pilih gudang** di form lepas (belum ada di UI sekarang)?
4. **Permission putaway:** role terpisah dari mutasi atau sama dengan `mutasi.*`?

Setelah Anda jawab (boleh singkat: `1A, 2 slot ban, 3 wajib, 4 mutasi`), implementasi bisa dimulai **Fase 1** (schema + tab zona di detail gudang).