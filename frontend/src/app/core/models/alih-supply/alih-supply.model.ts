export type AlihSupplyStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface AlihSupply {
  id: number;
  log_id: string;
  vehicle_id: number;
  fleet_code: string;
  plate_number: string;
  from_regional_id: number;
  from_terminal_id: number;
  to_regional_id: number;
  to_terminal_id: number;
  from_regional_code: string;
  from_terminal_code: string;
  to_regional_code: string;
  to_terminal_code: string;
  start_date: string;
  end_date: string | null;
  status: AlihSupplyStatus | string;
  submitter_name: string;
  submitted_at: string;
}

export interface AlihSupplyDetail extends AlihSupply {
  notes: string | null;
  submitter_email: string;
  approver_name: string | null;
  approver_email: string | null;
  approved_at: string | null;
  approval_notes: string | null;
  cancelled_by: string | null;
  cancelled_email: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  finished_by: string | null;
  finished_email: string | null;
  finished_at: string | null;
  finish_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AlihSupplyQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status?: string;
  from_regional_id?: number;
  from_terminal_id?: number;
}

export interface CreateAlihSupplyPayload {
  vehicle_id: number;
  to_regional_id: number;
  to_terminal_id: number;
  start_date: string;
  end_date?: string | null;
  notes?: string | null;
}

export interface ApproveAlihSupply {
  approval_notes?: string | null;
}

export interface RejectAlihSupply {
  approval_notes: string;
}

export interface CancelAlihSupply {
  cancel_reason?: string | null;
}

export interface FinishAlihSupply {
  finish_notes?: string | null;
}

export interface AlihSupplyEligibleVehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  regional_id: number;
  terminal_id: number;
  regional_code: string;
  regional_name: string;
  terminal_code: string;
  terminal_name: string;
}

export const ALIH_SUPPLY_STATUS_OPTIONS: Array<{
  value: AlihSupplyStatus;
  label: string;
}> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const ALIH_SUPPLY_STATUS_COLORS: Record<AlihSupplyStatus, string> = {
  PENDING: 'processing',
  APPROVED: 'success',
  REJECTED: 'error',
  CANCELLED: 'default',
  COMPLETED: 'blue',
};

export function alihSupplyStatusColor(status: string): string {
  return ALIH_SUPPLY_STATUS_COLORS[status as AlihSupplyStatus] ?? 'default';
}
