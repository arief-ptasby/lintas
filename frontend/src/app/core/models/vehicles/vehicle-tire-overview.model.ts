import { AxleType, TirePosition } from '../axles/axle.model';
import { TireCondition, TireInventoryStatus } from '../inventory-bans/inventory-ban.model';

export interface VehicleTireSizeSummary {
  id: number;
  size_code: string;
  dimension: string;
}

export interface VehicleMountedTire {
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
  tire_size: VehicleTireSizeSummary;
}

export interface VehiclePositionSummary {
  total: number;
  filled: number;
  empty: number;
}

export interface VehicleTireOverviewAxle {
  code: string;
  axle_count: number;
  tire_count: number;
  axle_types: AxleType[] | unknown;
  tire_positions: TirePosition[] | unknown;
}

export interface VehicleTireTransactionLog {
  id: number;
  transaction_type: 'PASANG' | 'LEPAS' | 'ROTASI' | string;
  serial_number: string | null;
  tire_position: string | null;
  source_tire_position: string | null;
  source_fleet_code: string | null;
  target_fleet_code: string | null;
  odometer: number | null;
  session_distance_km: number | null;
  transaction_at: string;
  user_name: string | null;
  notes: string | null;
  berita_acara_id: number | null;
  rotasi_id: number | null;
}

export interface VehicleTireTransactionLogsPage {
  data: VehicleTireTransactionLog[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface VehicleTireOverview {
  axle: VehicleTireOverviewAxle;
  position_summary: VehiclePositionSummary;
  mounted_tires: Record<string, VehicleMountedTire>;
  orphan_tires: VehicleMountedTire[];
  transaction_logs: VehicleTireTransactionLogsPage;
}

export interface VehicleTireOverviewQuery {
  page?: number;
  per_page?: number;
}
