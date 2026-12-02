import { RegionalSummary, TerminalSummary } from '../terminals/terminal.model';

export interface Warehouse {
  id: number;
  code: string;
  name: string;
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
  regional_id: number;
  terminal_id: number;
  is_active?: boolean;
}

export type UpdateWarehouse = Partial<CreateWarehouse>;
