-- CreateTable
CREATE TABLE "warehouse_storage_zones" (
    "id" SERIAL NOT NULL,
    "warehouse_id" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "storage_type" TEXT NOT NULL,
    "is_staging" BOOLEAN NOT NULL DEFAULT false,
    "capacity_max" INTEGER,
    "capacity_current" INTEGER NOT NULL DEFAULT 0,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "warehouse_storage_zones_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "warehouse_storage_movements" (
    "id" SERIAL NOT NULL,
    "warehouse_id" INTEGER NOT NULL,
    "zone_id" INTEGER NOT NULL,
    "inventory_ban_id" INTEGER,
    "movement_type" TEXT NOT NULL,
    "qty_delta" INTEGER NOT NULL,
    "balance_after" INTEGER NOT NULL,
    "reference_type" TEXT,
    "reference_id" INTEGER,
    "notes" TEXT,
    "user_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "warehouse_storage_movements_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "inventory_bans" ADD COLUMN "warehouse_zone_id" INTEGER;

CREATE UNIQUE INDEX "warehouse_storage_zones_warehouse_id_code_key" ON "warehouse_storage_zones"("warehouse_id", "code");
CREATE INDEX "warehouse_storage_movements_zone_id_created_at_idx" ON "warehouse_storage_movements"("zone_id", "created_at");
CREATE INDEX "warehouse_storage_movements_warehouse_id_created_at_idx" ON "warehouse_storage_movements"("warehouse_id", "created_at");

ALTER TABLE "warehouse_storage_zones" ADD CONSTRAINT "warehouse_storage_zones_warehouse_id_fkey"
    FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "warehouse_storage_movements" ADD CONSTRAINT "warehouse_storage_movements_warehouse_id_fkey"
    FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "warehouse_storage_movements" ADD CONSTRAINT "warehouse_storage_movements_zone_id_fkey"
    FOREIGN KEY ("zone_id") REFERENCES "warehouse_storage_zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "warehouse_storage_movements" ADD CONSTRAINT "warehouse_storage_movements_inventory_ban_id_fkey"
    FOREIGN KEY ("inventory_ban_id") REFERENCES "inventory_bans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "inventory_bans" ADD CONSTRAINT "inventory_bans_warehouse_zone_id_fkey"
    FOREIGN KEY ("warehouse_zone_id") REFERENCES "warehouse_storage_zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Default staging zone per warehouse
INSERT INTO "warehouse_storage_zones" ("warehouse_id", "code", "name", "storage_type", "is_staging", "capacity_max", "capacity_current", "sort_order", "is_active", "updated_at")
SELECT
    w.id,
    'STAGING-01',
    'Area Staging / Karantina',
    'STAGING_FLOOR',
    true,
    NULL,
    0,
    0,
    true,
    CURRENT_TIMESTAMP
FROM "warehouses" w;

-- Assign existing bans to staging (status Gudang / di gudang)
UPDATE "inventory_bans" b
SET "warehouse_zone_id" = z.id
FROM "warehouse_storage_zones" z
WHERE z.warehouse_id = b.warehouse_id
  AND z.is_staging = true
  AND b.status::text = 'Gudang';

UPDATE "warehouse_storage_zones" z
SET "capacity_current" = sub.cnt
FROM (
    SELECT warehouse_zone_id AS zid, COUNT(*)::int AS cnt
    FROM "inventory_bans"
    WHERE warehouse_zone_id IS NOT NULL
    GROUP BY warehouse_zone_id
) sub
WHERE z.id = sub.zid;