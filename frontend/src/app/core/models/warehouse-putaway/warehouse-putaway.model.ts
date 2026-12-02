export interface WarehousePutawayStagingBan {
  id: number;
  serial_number: string;
  brand: string;
  condition: string;
  warehouse_id: number;
  warehouse_zone_id: number;
  warehouse: { id: number; code: string; name: string };
  warehouse_zone: {
    id: number;
    code: string;
    name: string;
    capacity_current: number;
  };
  tire_size: { size_code: string; dimension: string };
}

export interface ExecuteWarehousePutawayPayload {
  warehouse_id: number;
  target_zone_id: number;
  inventory_ban_ids: number[];
  notes?: string;
}

export interface ExecuteWarehousePutawayResult {
  moved_count: number;
  target_zone: {
    id: number;
    code: string;
    name: string;
    capacity_max: number | null;
    capacity_current: number;
  };
  warnings: string[];
}

export interface WarehousePutawayQuery {
  page?: number;
  per_page?: number;
  warehouse_id?: number;
  regional_id?: number;
  q?: string;
}