/** Tipe penyimpanan gudang (WMS — master gudang ban). */
export const WAREHOUSE_STORAGE_TYPES = [
  'RACKING',
  'STAGING_FLOOR',
  'BLOCK_STACK',
  'DRIVE_IN',
  'MIXED',
  'OTHER',
] as const;

export type WarehouseStorageType = (typeof WAREHOUSE_STORAGE_TYPES)[number];

export const WAREHOUSE_STORAGE_TYPE_LABELS: Record<WarehouseStorageType, string> = {
  RACKING: 'Racking (rak / pallet)',
  STAGING_FLOOR: 'Staging / lantai (floor storage)',
  BLOCK_STACK: 'Block stack (tumpuk)',
  DRIVE_IN: 'Drive-in / drive-through',
  MIXED: 'Campuran (mixed)',
  OTHER: 'Lainnya',
};