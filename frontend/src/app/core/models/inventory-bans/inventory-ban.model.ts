import { RegionalSummary, TerminalSummary } from '../terminals/terminal.model';

export type TireCondition = 'Baru' | 'Vulkanisir' | 'Afkir';
export type TireInventoryStatus = 'Gudang' | 'Terpasang' | 'Proses_Vulka' | 'Vulkanisir' | 'Afkir';
export type TireTransactionType = 'PASANG' | 'LEPAS' | 'GANTI' | 'ROTASI' | 'VULKANISIR';

export const TIRE_CONDITION_OPTIONS: Array<{ value: TireCondition; label: string }> = [
  { value: 'Baru', label: 'Baru' },
  { value: 'Vulkanisir', label: 'Vulkanisir' },
  { value: 'Afkir', label: 'Afkir' },
];

export const TIRE_INVENTORY_STATUS_OPTIONS: Array<{ value: TireInventoryStatus; label: string }> = [
  { value: 'Gudang', label: 'Gudang' },
  { value: 'Terpasang', label: 'Terpasang' },
  { value: 'Proses_Vulka', label: 'Proses Vulka' },
  { value: 'Vulkanisir', label: 'Vulkanisir' },
  { value: 'Afkir', label: 'Afkir' },
];

export const TIRE_STATUS_COLORS: Record<TireInventoryStatus, string> = {
  Gudang: 'blue',
  Terpasang: 'success',
  Proses_Vulka: 'warning',
  Vulkanisir: 'processing',
  Afkir: 'error',
};

export function tireStatusLabel(status: TireInventoryStatus | string): string {
  return TIRE_INVENTORY_STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;
}

export interface TireSizeSummary {
  id: number;
  size_code: string;
  dimension: string;
}

export interface WarehouseSummary {
  id: number;
  code: string;
  name: string;
  regional: RegionalSummary;
  terminal: TerminalSummary;
}

export interface VehicleFleetSummary {
  id: number;
  fleet_code: string;
}

export interface TireTransactionLog {
  id: number;
  transaction_type: TireTransactionType;
  tire_position: string | null;
  odometer: number | null;
  transaction_at: string;
  user_name: string | null;
  user_email: string | null;
  notes: string | null;
  vehicle: VehicleFleetSummary | null;
}

export interface InventoryBan {
  id: number;
  serial_number: string;
  emboss_number: string;
  brand: string;
  tire_size_id: number;
  condition: TireCondition;
  status: TireInventoryStatus;
  warehouse_id: number;
  vehicle_id: number | null;
  tire_position: string | null;
  odometer_km: number;
  manual_odometer_km: number;
  retread_count: number;
  mount_odometer_km: number | null;
  mounted_at: string | null;
  actual_rtd_mm: number | null;
  actual_psi: number | null;
  last_inspection_at: string | null;
  tire_size: TireSizeSummary;
  warehouse: WarehouseSummary;
  vehicle: VehicleFleetSummary | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryBanDetail extends InventoryBan {
  transaction_logs: TireTransactionLog[];
}

export interface CreateInventoryBan {
  serial_number: string;
  emboss_number: string;
  brand: string;
  tire_size_id: number;
  condition: TireCondition;
  status: TireInventoryStatus;
  warehouse_id: number;
}

export type UpdateInventoryBan = Partial<CreateInventoryBan>;

export interface InventoryBanQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status?: TireInventoryStatus;
  condition?: TireCondition;
  fleet_code?: string;
  tire_position?: string;
  warehouse_id?: number;
  regional_id?: number;
}
