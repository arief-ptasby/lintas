export type TirePositionJson = { name: string; type: string };

export const MOUNTED_TIRE_SELECT = {
  id: true,
  serial_number: true,
  emboss_number: true,
  brand: true,
  tire_position: true,
  status: true,
  condition: true,
  mount_odometer_km: true,
  mounted_at: true,
  odometer_km: true,
  tire_size: {
    select: {
      id: true,
      size_code: true,
      dimension: true,
    },
  },
} as const;

export type MountedTireRow = {
  id: number;
  serial_number: string;
  emboss_number: string;
  brand: string;
  tire_position: string | null;
  status: string;
  condition: string;
  mount_odometer_km: number | null;
  mounted_at: Date | null;
  odometer_km: number;
  tire_size: {
    id: number;
    size_code: string;
    dimension: string;
  };
};

export function normalizeTirePositions(raw: unknown): TirePositionJson[] {
  if (!Array.isArray(raw)) return [];
  const result: TirePositionJson[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      result.push({ name: item, type: 'Utama' });
      continue;
    }
    if (item && typeof item === 'object' && 'name' in item) {
      const obj = item as { name: unknown; type?: unknown };
      result.push({
        name: String(obj.name),
        type: typeof obj.type === 'string' ? obj.type : 'Utama',
      });
    }
  }
  return result;
}

export function buildMountedTiresMap<T extends { tire_position: string | null }>(
  rows: T[],
): Record<string, T> {
  const mounted: Record<string, T> = {};
  for (const row of rows) {
    if (row.tire_position) {
      mounted[row.tire_position] = row;
    }
  }
  return mounted;
}

export function splitOrphanTires<T extends { tire_position: string | null }>(
  rows: T[],
  positionNames: string[],
): { mounted: Record<string, T>; orphans: T[] } {
  const nameSet = new Set(positionNames);
  const mounted: Record<string, T> = {};
  const orphans: T[] = [];

  for (const row of rows) {
    if (!row.tire_position) {
      orphans.push(row);
      continue;
    }
    if (nameSet.size > 0 && !nameSet.has(row.tire_position)) {
      orphans.push(row);
      continue;
    }
    mounted[row.tire_position] = row;
  }

  return { mounted, orphans };
}

export function computePositionSummary(
  positions: TirePositionJson[],
  mounted: Record<string, unknown>,
): { total: number; filled: number; empty: number } {
  const total = positions.length;
  let filled = 0;
  for (const pos of positions) {
    if (mounted[pos.name]) filled += 1;
  }
  return { total, filled, empty: Math.max(0, total - filled) };
}
