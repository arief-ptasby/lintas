export type TireVisualCheckStatusApproval = 'Pending' | 'GO' | 'NO GO' | 'REJECTED' | 'CANCELLED';

export type TireVisualCheckStatusAkhir = 'GO' | 'NO GO';

export type TireVisualCheckComponentStatus = 'Baik' | 'Kurang';

export interface TireVisualCheckComponentResult {
  status: TireVisualCheckComponentStatus | string;
  catatan?: string | null;
  is_kritis?: boolean;
  jumlah_baut?: number | null;
  nilai_mm?: number | null;
  nilai_psi?: number | null;
}

export interface TireVisualCheckPositionSummary {
  ok: number;
  kurang_kritis: number;
  kurang_non_kritis: number;
}

export interface TireVisualCheckPositionDetail {
  serial_number: string;
  brand?: string | null;
  size?: string | null;
  km_akt_ban?: number;
  void_odo?: boolean;
  km_akt_ban_baru?: number | null;
  psi_aktual?: number | null;
  rtd_aktual?: number | null;
  komponen: Record<string, TireVisualCheckComponentResult>;
  summary: TireVisualCheckPositionSummary;
  foto_ban?: string | null;
}

export interface TireVisualCheckPhotoUmum {
  path: string;
  thumbnail?: string;
  caption?: string | null;
  uploaded_at?: string;
}

export interface TireVisualCheck {
  id: number;
  log_id: string;
  fleet_code: string;
  plate_number: string;
  company_name: string | null;
  regional_id: number | null;
  terminal_id: number | null;
  odometer: number;
  inspector_name: string;
  inspected_at: string;
  status_akhir: TireVisualCheckStatusAkhir | string;
  status_approval: TireVisualCheckStatusApproval | string;
  total_tires_checked: number;
  total_critical_kurang: number;
  total_non_critical_kurang: number;
  follow_up_status?: string | null;
  follow_up_open_count?: number;
}

export interface TireVisualCheckAxleSummary {
  code: string;
  axle_types: string[];
  tire_positions: Array<{ name: string; type: string }>;
}

export interface TireVisualCheckDetail extends TireVisualCheck {
  vehicle_id: number;
  axle_code: string | null;
  inspector_email: string;
  detail_per_position: Record<string, TireVisualCheckPositionDetail>;
  general_notes: string | null;
  photos_umum: TireVisualCheckPhotoUmum[];
  approver_name: string | null;
  approver_email: string | null;
  approved_at: string | null;
  approval_notes: string | null;
  cancelled_by: string | null;
  cancelled_email: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  axle: TireVisualCheckAxleSummary | null;
  kritis_map: Record<string, boolean>;
  berita_acara: {
    id: number;
    document_number: string;
    type: string;
    issued_at: string;
  } | null;
  follow_ups?: TvcFollowUpItem[];
  created_at: string;
  updated_at: string;
}

export type TvcFollowUpAction =
  | 'LEPAS_GUDANG'
  | 'LEPAS_AFKIR'
  | 'VULKANISIR'
  | 'PERBAIKAN_DI_TEMPAT'
  | 'MONITOR';

export interface TvcFollowUpTriggeringComponent {
  component: string;
  is_critical: boolean;
  catatan: string | null;
}

export interface TvcFollowUpItem {
  id: number;
  tire_position: string;
  inventory_ban_id: number;
  serial_number: string;
  severity: 'critical' | 'non_critical' | string;
  triggering_components: TvcFollowUpTriggeringComponent[];
  recommended_action: TvcFollowUpAction | string;
  allowed_actions: Array<TvcFollowUpAction | string>;
  status: 'OPEN' | 'DONE' | string;
  action_type: TvcFollowUpAction | string | null;
  action_notes: string | null;
  monitor_until: string | null;
  executed_by_name: string | null;
  executed_by_email: string | null;
  executed_at: string | null;
  tire_transaction_log_id: number | null;
  vulkanisir_id: number | null;
  links: {
    mutasi_ba_id: number | null;
    vulkanisir_log_id: string | null;
  };
}

export interface ExecuteTvcFollowUpPayload {
  action_type: TvcFollowUpAction;
  unmount_odometer_km?: number;
  condition_akhir?: string;
  vendor_name?: string;
  sent_at?: string;
  notes?: string;
  action_notes?: string;
  monitor_until?: string;
  warehouse_id?: number;
}

export interface ExecuteTvcFollowUpResult {
  follow_up: TvcFollowUpItem;
  follow_up_status: string | null;
  follow_up_open_count: number;
}

export interface TireVisualCheckQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status_approval?: string;
  follow_up_status?: string;
  regional_id?: number;
  terminal_id?: number;
}

export interface ApproveTireVisualCheck {
  final_status: 'GO' | 'NO GO';
  notes?: string | null;
}

export interface RejectTireVisualCheck {
  notes: string;
}

export interface CancelTireVisualCheck {
  reason?: string | null;
}

export interface TireVisualCheckEligibleVehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  regional_id: number;
  terminal_id: number;
  axle_code: string;
  odometer: number;
  mounted_tire_count: number;
}

export interface TireVisualCheckPosisiBan {
  serial_number: string;
  brand: string;
  size: string;
  odometer_km: number;
  actual_rtd_mm: number | null;
  actual_psi: number | null;
  last_inspection_at: string | null;
}

export interface TireVisualCheckPosisiData {
  name: string;
  type: string;
  has_ban: boolean;
  ban: TireVisualCheckPosisiBan | null;
}

export interface TireVisualCheckChecklistItem {
  item_code: string;
  component: string;
  description: string | null;
  is_critical: boolean;
  axle_position: number;
}

export interface TireVisualCheckLoadVehicleData {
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
  posisi_data: Record<string, TireVisualCheckPosisiData>;
  checklist: Record<string, TireVisualCheckChecklistItem[]>;
}

/** Draft saved from checksheet modal (before submit). */
export interface TireVisualCheckPositionDraft {
  serial_number: string;
  brand?: string | null;
  size?: string | null;
  km_akt_ban?: number;
  void_odo: boolean;
  km_akt_ban_baru?: number | null;
  psi_aktual?: number | null;
  rtd_aktual?: number | null;
  komponen: Record<string, TireVisualCheckComponentResult>;
  foto_ban?: File | null;
}

export interface CreateTireVisualCheckPayload {
  vehicle_id: number;
  odometer: number;
  general_notes?: string | null;
  detail_per_position: Record<
    string,
    Omit<TireVisualCheckPositionDraft, 'foto_ban'> & { foto_ban?: undefined }
  >;
}

export const TVC_STATUS_APPROVAL_OPTIONS: Array<{
  value: TireVisualCheckStatusApproval;
  label: string;
}> = [
  { value: 'Pending', label: 'Pending' },
  { value: 'GO', label: 'GO' },
  { value: 'NO GO', label: 'NO GO' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const TVC_STATUS_APPROVAL_COLORS: Record<TireVisualCheckStatusApproval, string> = {
  Pending: 'processing',
  GO: 'success',
  'NO GO': 'error',
  REJECTED: 'warning',
  CANCELLED: 'default',
};

export const TVC_STATUS_AKHIR_COLORS: Record<TireVisualCheckStatusAkhir, string> = {
  GO: 'success',
  'NO GO': 'error',
};

export function tvcStatusApprovalColor(status: string): string {
  return TVC_STATUS_APPROVAL_COLORS[status as TireVisualCheckStatusApproval] ?? 'default';
}

export function tvcStatusAkhirColor(status: string): string {
  return TVC_STATUS_AKHIR_COLORS[status as TireVisualCheckStatusAkhir] ?? 'default';
}

export const TVC_FOLLOW_UP_ACTION_LABELS: Record<string, string> = {
  LEPAS_GUDANG: 'Lepas → Gudang',
  LEPAS_AFKIR: 'Lepas → Afkir',
  VULKANISIR: 'Lepas → Vulkanisir',
  PERBAIKAN_DI_TEMPAT: 'Perbaikan di tempat',
  MONITOR: 'Monitor',
};

export function tvcFollowUpActionLabel(action: string): string {
  return TVC_FOLLOW_UP_ACTION_LABELS[action] ?? action;
}

export function tvcFollowUpStatusColor(status: string | null | undefined): string {
  switch (status) {
    case 'OPEN':
      return 'error';
    case 'PARTIAL':
      return 'warning';
    case 'CLOSED':
      return 'success';
    default:
      return 'default';
  }
}
