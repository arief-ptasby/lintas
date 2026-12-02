export const WAREHOUSE_STORAGE_TYPES = [
  'RACKING',
  'STAGING_FLOOR',
  'BLOCK_STACK',
  'DRIVE_IN',
  'MIXED',
  'OTHER',
] as const;

export type WarehouseStorageType = (typeof WAREHOUSE_STORAGE_TYPES)[number];

export const WAREHOUSE_STORAGE_TYPE_OPTIONS: Array<{ value: WarehouseStorageType; label: string }> =
  [
    { value: 'RACKING', label: 'Racking (rak / pallet)' },
    { value: 'STAGING_FLOOR', label: 'Staging / lantai (floor storage)' },
    { value: 'BLOCK_STACK', label: 'Block stack (tumpuk)' },
    { value: 'DRIVE_IN', label: 'Drive-in / drive-through' },
    { value: 'MIXED', label: 'Campuran (mixed)' },
    { value: 'OTHER', label: 'Lainnya' },
  ];

export function warehouseStorageTypeLabel(code: string | null | undefined): string {
  if (!code) return '—';
  return WAREHOUSE_STORAGE_TYPE_OPTIONS.find((o) => o.value === code)?.label ?? code;
}