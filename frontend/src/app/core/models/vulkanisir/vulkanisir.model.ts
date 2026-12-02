export type VulkanisirStatus = 'Proses' | 'Selesai' | 'Dibatalkan';

export interface Vulkanisir {
  id: number;
  log_id: string;
  inventory_ban_id: number;
  serial_number: string;
  emboss_before: string;
  emboss_after: string | null;
  brand: string;
  tire_size_label: string;
  vendor_name: string;
  status: VulkanisirStatus | string;
  inspector_name: string;
  sent_at: string;
  returned_at: string | null;
  regional_id: number | null;
  terminal_id: number | null;
}

export interface VulkanisirDetail extends Vulkanisir {
  odometer_before: number;
  odometer_after: number | null;
  retread_count_before: number;
  inspector_email: string;
  notes: string | null;
  finished_by: string | null;
  cancelled_by: string | null;
  cancelled_email: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface VulkanisirQuery {
  page?: number;
  per_page?: number;
  q?: string;
  status?: string;
  regional_id?: number;
  terminal_id?: number;
}

export interface CreateVulkanisirPayload {
  inventory_ban_id: number;
  vendor_name: string;
  sent_at: string;
  notes?: string | null;
}

export interface UpdateVulkanisirPayload {
  vendor_name: string;
  sent_at: string;
  notes?: string | null;
}

export interface FinishVulkanisir {
  returned_at: string;
  notes_finish?: string | null;
}

export interface CancelVulkanisir {
  cancel_reason?: string | null;
}

export interface VulkanisirEligibleBan {
  id: number;
  serial_number: string;
  emboss_number: string;
  brand: string;
  tire_size_label: string;
  condition: string;
  odometer_km: number;
  retread_count: number;
  warehouse_id: number;
}

export const VULKANISIR_STATUS_OPTIONS: Array<{
  value: VulkanisirStatus;
  label: string;
}> = [
  { value: 'Proses', label: 'Proses' },
  { value: 'Selesai', label: 'Selesai' },
  { value: 'Dibatalkan', label: 'Dibatalkan' },
];

export const VULKANISIR_STATUS_COLORS: Record<VulkanisirStatus, string> = {
  Proses: 'processing',
  Selesai: 'success',
  Dibatalkan: 'default',
};

export function vulkanisirStatusColor(status: string): string {
  return VULKANISIR_STATUS_COLORS[status as VulkanisirStatus] ?? 'default';
}
