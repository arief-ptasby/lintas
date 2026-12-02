import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

export const STAGING_ZONE_CODE = 'STAGING-01';

type Db = PrismaClient | Prisma.TransactionClient;

export async function ensureStagingZone(db: Db, warehouseId: number) {
  const existing = await db.warehouseStorageZone.findFirst({
    where: { warehouse_id: warehouseId, is_staging: true, is_active: true },
  });
  if (existing) return existing;

  const collision = await db.warehouseStorageZone.findUnique({
    where: { warehouse_id_code: { warehouse_id: warehouseId, code: STAGING_ZONE_CODE } },
  });
  if (collision) return collision;

  return db.warehouseStorageZone.create({
    data: {
      warehouse_id: warehouseId,
      code: STAGING_ZONE_CODE,
      name: 'Area Staging / Karantina',
      storage_type: 'STAGING_FLOOR',
      is_staging: true,
      capacity_max: null,
      sort_order: 0,
    },
  });
}

export async function loadStagingZoneOrThrow(db: Db, warehouseId: number) {
  const zone = await db.warehouseStorageZone.findFirst({
    where: { warehouse_id: warehouseId, is_staging: true, is_active: true },
  });
  if (!zone) {
    throw new NotFoundException('Zona staging gudang tidak ditemukan');
  }
  return zone;
}

export async function recordStorageMovement(
  db: Db,
  input: {
    warehouseId: number;
    zoneId: number;
    inventoryBanId?: number | null;
    movementType: string;
    qtyDelta: number;
    referenceType?: string | null;
    referenceId?: number | null;
    notes?: string | null;
    userId?: number | null;
  },
) {
  const zone = await db.warehouseStorageZone.findUnique({
    where: { id: input.zoneId },
    select: { id: true, warehouse_id: true, capacity_current: true, is_staging: true },
  });
  if (!zone || zone.warehouse_id !== input.warehouseId) {
    throw new NotFoundException('Zona penyimpanan tidak ditemukan');
  }

  const nextBalance = zone.capacity_current + input.qtyDelta;
  if (nextBalance < 0) {
    throw new ConflictException('Kapasitas zona tidak boleh negatif');
  }

  await db.warehouseStorageZone.update({
    where: { id: zone.id },
    data: { capacity_current: nextBalance },
  });

  return db.warehouseStorageMovement.create({
    data: {
      warehouse_id: input.warehouseId,
      zone_id: input.zoneId,
      inventory_ban_id: input.inventoryBanId ?? null,
      movement_type: input.movementType,
      qty_delta: input.qtyDelta,
      balance_after: nextBalance,
      reference_type: input.referenceType ?? null,
      reference_id: input.referenceId ?? null,
      notes: input.notes ?? null,
      user_id: input.userId ?? null,
    },
  });
}