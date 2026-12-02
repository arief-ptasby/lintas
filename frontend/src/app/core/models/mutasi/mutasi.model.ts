import { AxleType, TirePosition } from '../axles/axle.model';
import { TireCondition, TireInventoryStatus } from '../inventory-bans/inventory-ban.model';

export interface MutasiVehicleListItem {
  id: number;
  fleet_code: string;
  plate_number: string;
  odometer: number;
  regional: { id: number; code: string; name: string };
  terminal: { id: number; code: string; name: string };
  axle: { id: number; code: string };
}

export interface MutasiTireSize {
  id: number;
  size_code: string;
  dimension: string;
}

export interface MutasiMountedTire {
  id: number;
  serial_number: string;
  emboss_number: string;
  brand: string;
  tire_position: string | null;
  status: TireInventoryStatus;
  condition: TireCondition;
  mount_odometer_km: number | null;
  mounted_at: string | null;
  odometer_km: number;
  tire_size: MutasiTireSize;
}

export interface MutasiWarehouseTire {
  id: number;
  serial_number: string;
  emboss_number: string;
  brand: string;
  status: TireInventoryStatus;
  condition: TireCondition;
  warehouse: { id: number; code: string; name: string };
  tire_size: MutasiTireSize;
}

export interface MutasiRecentLog {
  id: number;
  transaction_type: 'PASANG' | 'LEPAS' | string;
  tire_position: string | null;
  odometer: number | null;
  session_distance_km: number | null;
  transaction_at: string;
  user_name: string | null;
  notes: string | null;
  serial_number: string | null;
  berita_acara_id: number | null;
}

export interface MutasiWorkspace {
  vehicle: {
    id: number;
    fleet_code: string;
    plate_number: string;
    regional_id: number;
    terminal_id: number;
    odometer: number;
    company_name: string;
    regional: { id: number; code: string; name: string };
    terminal: { id: number; code: string; name: string };
  };
  axle: {
    code: string;
    axle_count: number;
    tire_count: number;
    axle_types: AxleType[] | unknown;
    tire_positions: TirePosition[] | unknown;
  };
  mounted_tires: Record<string, MutasiMountedTire>;
  warehouse_tires: MutasiWarehouseTire[];
  recent_logs: MutasiRecentLog[];
}

export interface MutasiActionResult extends MutasiWorkspace {
  log: { id: number; transaction_type: string };
  berita_acara: { id: number; document_number: string } | null;
}

export interface PasangBanPayload {
  inventory_ban_id: number;
  tire_position: string;
  mount_odometer_km: number;
  notes?: string;
}

export interface LepasBanPayload {
  inventory_ban_id: number;
  unmount_odometer_km: number;
  status_akhir: 'Gudang' | 'Proses_Vulka' | 'Afkir';
  condition_akhir: TireCondition;
  warehouse_id?: number;
  notes?: string;
}

export interface MutasiPhoto {
  path: string;
  thumbnail: string;
  caption: string | null;
  uploaded_at: string;
}

export interface MutasiPrintLog {
  id: number;
  transaction_type: string;
  tire_position: string | null;
  odometer: number | null;
  session_distance_km: number | null;
  transaction_at: string;
  user_name: string | null;
  user_email: string | null;
  notes: string | null;
  serial_number: string | null;
  brand: string | null;
  fleet_code: string | null;
  plate_number: string | null;
  photos_before: MutasiPhoto[];
  photos_after: MutasiPhoto[];
  berita_acara_id: number | null;
  berita_acara_number: string | null;
}

export interface MutasiQuery {
  page?: number;
  per_page?: number;
  q?: string;
  regional_id?: number;
  terminal_id?: number;
}

export const MUTASI_LEPAS_STATUS_OPTIONS = [
  { value: 'Gudang' as const, label: 'Gudang' },
  { value: 'Proses_Vulka' as const, label: 'Proses Vulka' },
  { value: 'Afkir' as const, label: 'Afkir' },
];

export const MUTASI_CONDITION_OPTIONS = [
  { value: 'Baru' as const, label: 'Baru' },
  { value: 'Vulkanisir' as const, label: 'Vulkanisir' },
  { value: 'Afkir' as const, label: 'Afkir' },
];
