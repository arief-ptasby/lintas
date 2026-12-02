import { RegionalSummary, TerminalSummary } from '../terminals/terminal.model';
import { WarehouseStorageType } from '../../constants/warehouse-storage-type.constant';

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  address: string | null;
  capacity_tire: number | null;
  storage_type: WarehouseStorageType | null;
  regional_id: number;
  terminal_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WarehouseDetail extends Warehouse {
  regional: RegionalSummary;
  terminal: TerminalSummary;
}

export interface CreateWarehouse {
  code: string;
  name: string;
  address?: string;
  capacity_tire?: number;
  storage_type?: WarehouseStorageType;
  regional_id: number;
  terminal_id: number;
  is_active?: boolean;
}

export type UpdateWarehouse = Partial<CreateWarehouse>;