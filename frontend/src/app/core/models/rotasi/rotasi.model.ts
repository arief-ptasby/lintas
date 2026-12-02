export type RotasiStatusApproval = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface Rotasi {
  id: number;
  log_id: string;
  source_vehicle_id: number;
  target_vehicle_id: number;
  source_fleet_code: string;
  target_fleet_code: string;
  source_position: string;
  target_position: string;
  source_serial_number: string;
  target_serial_number: string | null;
  status_approval: RotasiStatusApproval | string;
  submitter_name: string;
  submitted_at: string;
  regional_id: number | null;
  terminal_id: number | null;
}

export interface RotasiPhoto {
  path: string;
  thumbnail?: string;
  caption?: string | null;
  uploaded_at?: string;
}

export interface RotasiDetail extends Rotasi {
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
  photos_before: RotasiPhoto[];
  photos_after: RotasiPhoto[];
  berita_acara: {
    id: number;
    document_number: string;
    type: string;
    issued_at: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface RotasiQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status_approval?: string;
  regional_id?: number;
  terminal_id?: number;
}

export interface CreateRotasiPayload {
  source_vehicle_id: number;
  source_position: string;
  source_serial_number: string;
  target_vehicle_id: number;
  target_position: string;
  notes?: string | null;
}

export interface ApproveRotasi {
  approval_notes?: string | null;
}

export interface RejectRotasi {
  approval_notes: string;
}

export interface CancelRotasi {
  cancel_reason?: string | null;
}

export interface RotasiEligibleVehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  regional_id: number;
  terminal_id: number;
  axle_code: string;
  mounted_tire_count: number;
  can_be_source: boolean;
}

export interface RotasiPosisiBan {
  serial_number: string;
  brand: string;
  size: string;
}

export interface RotasiPosisiData {
  name: string;
  type: string;
  has_ban: boolean;
  ban: RotasiPosisiBan | null;
}

export interface RotasiLoadVehicleData {
  vehicle: {
    id: number;
    fleet_code: string;
    plate_number: string;
    regional_id: number;
    terminal_id: number;
    company_name: string;
    axle_code: string;
    odometer: number;
  };
  axle: {
    code: string;
    axle_count: number;
    tire_count: number;
    axle_types: string[];
    tire_positions: Array<{ name: string; type: string }>;
  };
  posisi_data: Record<string, RotasiPosisiData>;
}

export const ROTASI_STATUS_APPROVAL_OPTIONS: Array<{
  value: RotasiStatusApproval;
  label: string;
}> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const ROTASI_STATUS_APPROVAL_COLORS: Record<RotasiStatusApproval, string> = {
  PENDING: 'processing',
  APPROVED: 'success',
  REJECTED: 'warning',
  CANCELLED: 'default',
};

export function rotasiStatusApprovalColor(status: string): string {
  return ROTASI_STATUS_APPROVAL_COLORS[status as RotasiStatusApproval] ?? 'default';
}
