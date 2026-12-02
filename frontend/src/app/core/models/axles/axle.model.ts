export type AxleType = 'Single' | 'Dual';
export type TirePositionType = 'Utama' | 'Cadangan' | 'Spare';

export interface AxleSummary {
  id: number;
  code: string;
}

export interface TirePosition {
  name: string;
  type: TirePositionType;
}

export interface Axle {
  id: number;
  code: string;
  description: string | null;
  vehicle_type: string | null;
  capacity_kl: string | null;
  axle_count: number;
  spare_count: number;
  axle_types: AxleType[];
  axle_format: string;
  tire_count: number;
  tire_positions: TirePosition[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AxleDetail extends Axle {
  vehicle_count: number;
}

export interface CreateAxle {
  code: string;
  description?: string;
  vehicle_type?: string;
  capacity_kl?: string;
  axle_count: number;
  spare_count?: number;
  axle_types: AxleType[];
}

export interface UpdateAxle {
  code?: string;
  description?: string;
  vehicle_type?: string;
  capacity_kl?: string;
  axle_count?: number;
  spare_count?: number;
  axle_types?: AxleType[];
  regenerate_positions?: boolean;
}

export interface AddAxlePosition {
  name: string;
  type: TirePositionType;
}

export const VEHICLE_TYPE_OPTIONS = [
  { value: '', label: '—' },
  { value: 'Truk', label: 'Truk' },
  { value: 'Trailer', label: 'Trailer' },
  { value: 'Lainnya', label: 'Lainnya' },
] as const;

export const AXLE_TYPE_ROW_OPTIONS = [
  { value: 'Single' as AxleType, label: 'Single (2)' },
  { value: 'Dual' as AxleType, label: 'Dual (4)' },
] as const;

export const AXLE_TYPE_ROW_OPTIONS_EDIT = [
  { value: 'Single' as AxleType, label: 'Single (2 ban)' },
  { value: 'Dual' as AxleType, label: 'Dual (4 ban)' },
] as const;

export const POSITION_TYPE_OPTIONS = [
  { value: 'Cadangan' as TirePositionType, label: 'Cadangan' },
  { value: 'Utama' as TirePositionType, label: 'Utama (Operasional)' },
] as const;

export function resizeAxleTypes(
  count: number,
  current: AxleType[],
  defaultType: AxleType = 'Dual',
): AxleType[] {
  const clamped = Math.min(10, Math.max(1, count));
  const next = [...current];

  while (next.length < clamped) {
    next.push(defaultType);
  }

  if (next.length > clamped) {
    return next.slice(0, clamped);
  }

  return next;
}

export function formatAxleDescriptionRow(item: Axle): string {
  const parts: string[] = [];

  if (item.vehicle_type) {
    parts.push(item.vehicle_type);
  }

  if (item.capacity_kl) {
    parts.push(`${item.capacity_kl} KL`);
  }

  if (item.axle_format) {
    parts.push(`[${item.axle_format}]`);
  }

  return parts.join(' · ');
}

export function countPrimaryPositions(positions: TirePosition[]): number {
  return positions.filter((pos) => pos.type === 'Utama').length;
}

export function countSparePositions(positions: TirePosition[]): number {
  return positions.filter((pos) => pos.type === 'Cadangan' || pos.type === 'Spare').length;
}

export function isSparePositionType(type: TirePositionType): boolean {
  return type === 'Cadangan' || type === 'Spare';
}
