import { WarehouseStorageType } from '../../constants/warehouse-storage-type.constant';
import { PaginatedResult } from '../shared/pagination.model';

export interface WarehouseStorageZone {
  id: number;
  warehouse_id: number;
  code: string;
  name: string;
  storage_type: WarehouseStorageType | string;
  is_staging: boolean;
  capacity_max: number | null;
  capacity_current: number;
  sort_order: number;
  is_active: boolean;
  notes: string | null;
  utilization_percent: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface WarehouseStorageMovement {
  id: number;
  movement_type: string;
  qty_delta: number;
  balance_after: number;
  notes: string | null;
  created_at: string;
  inventory_ban: { id: number; serial_number: string } | null;
}

export interface WarehouseStorageMovementsPage {
  data: WarehouseStorageMovement[];
  total: number;
  current_page: number;
  per_page: number;
}

export interface CreateWarehouseStorageZone {
  warehouse_id: number;
  name: string;
  storage_type: string;
  capacity_max?: number;
  sort_order?: number;
  notes?: string;
}

export interface UpdateWarehouseStorageZone {
  name?: string;
  storage_type?: string;
  capacity_max?: number;
  sort_order?: number;
  notes?: string;
}

export type WarehouseStorageZonesList = WarehouseStorageZone[];