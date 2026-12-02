export interface BeritaAcara {
  id: number;
  document_number: string;
  type: string;
  reference_id: string;
  reference_table: string;
  issued_at: string;
  regional_id: number | null;
  terminal_id: number | null;
  created_by_name: string | null;
  fleet_code: string | null;
  plate_number: string | null;
  status_akhir: string | null;
}

import type { TireVisualCheckPositionDetail } from '../tire-visual-check/tire-visual-check.model';

export interface BeritaAcaraTvcSnapshot {
  log_id?: string;
  fleet_code?: string;
  plate_number?: string;
  company_name?: string | null;
  axle_code?: string | null;
  odometer?: number;
  inspector_name?: string;
  inspected_at?: string;
  detail_per_position?: Record<string, TireVisualCheckPositionDetail>;
  general_notes?: string | null;
  status_akhir?: string;
  approver_name?: string;
  total_tires_checked?: number;
  total_critical_kurang?: number;
  total_non_critical_kurang?: number;
}

export interface BeritaAcaraDetail {
  id: number;
  document_number: string;
  type: string;
  reference_id: string;
  reference_table: string;
  issued_at: string;
  regional_id: number | null;
  terminal_id: number | null;
  data_snapshot: BeritaAcaraTvcSnapshot | Record<string, unknown>;
  photos: unknown;
  created_by_name: string | null;
  created_by_email: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BeritaAcaraQuery {
  page?: number;
  per_page?: number;
  q?: string;
  type?: string;
  regional_id?: number;
  terminal_id?: number;
}

export const BERITA_ACARA_TYPE_OPTIONS = [
  { value: 'TVC', label: 'Tire Visual Check' },
  { value: 'MUT', label: 'Mutasi (Lepas/Pasang)' },
  { value: 'ROT', label: 'Rotasi Ban' },
] as const;
