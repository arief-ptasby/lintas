import { AxleSummary } from '../axles/axle.model';
import { CompanySummary, OwnershipType } from '../companies/company.model';
import { RegionalSummary, TerminalSummary } from '../terminals/terminal.model';
import { VehicleDocument } from '../vehicle-documents/vehicle-document.model';

export type VehicleStatus = 'ACTIVE' | 'INACTIVE';
export type MtStatus = 'Tetap' | 'Cadangan';

export interface Vehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  current_plate_number: string;
  regional_id: number;
  terminal_id: number;
  company_id: number;
  ownership: OwnershipType;
  mt_status: MtStatus;
  odometer: number;
  axle_id: number;
  capacity: string;
  status: VehicleStatus;
  supply_transfer_date: string | null;
  company_unverified: boolean;
  axle_unverified: boolean;
  is_active: boolean;
  regional: RegionalSummary;
  terminal: TerminalSummary;
  company: CompanySummary;
  axle: AxleSummary;
  created_at: string;
  updated_at: string;
}

export interface VehicleDetail extends Vehicle {
  vehicle_document: VehicleDocument | null;
}

export interface CreateVehicle {
  fleet_code: string;
  plate_number: string;
  regional_id: number;
  terminal_id: number;
  company_id: number;
  ownership: OwnershipType;
  mt_status: MtStatus;
  odometer?: number;
  axle_id: number;
  capacity: string;
  status?: VehicleStatus;
  current_plate_number?: string;
  supply_transfer_date?: string;
  company_unverified?: boolean;
  axle_unverified?: boolean;
  is_active?: boolean;
}

export type UpdateVehicle = Partial<CreateVehicle>;

export type DocumentExpiryStatus = 'valid' | 'warning' | 'expired' | 'empty';

export interface DocumentExpiryEval {
  status: DocumentExpiryStatus;
  label: string;
  color: string;
  days: number | null;
}

export interface DocumentExpiryItem {
  key: string;
  label: string;
  expires_at: string | null;
  eval: DocumentExpiryEval;
}

/** Warning window: ≤ 30 days remaining. */
const WARNING_DAYS = 30;

export function evaluateDocumentExpiry(dateString: string | null | undefined): DocumentExpiryEval {
  if (!dateString) {
    return { status: 'empty', label: 'Belum diisi', color: 'default', days: null };
  }

  const expiry = new Date(dateString);
  if (Number.isNaN(expiry.getTime())) {
    return { status: 'empty', label: 'Belum diisi', color: 'default', days: null };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  const days = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (days < 0) {
    return { status: 'expired', label: `Kadaluarsa ${Math.abs(days)} hari`, color: 'error', days };
  }
  if (days <= WARNING_DAYS) {
    return { status: 'warning', label: `Sisa ${days} hari`, color: 'warning', days };
  }
  return { status: 'valid', label: `Sisa ${days} hari`, color: 'success', days };
}

export const VEHICLE_DOCUMENT_EXPIRY_FIELDS: Array<{ key: keyof VehicleDocument; label: string }> =
  [
    { key: 'stnk_expires_at', label: 'STNK' },
    { key: 'tank_keur_expires_at', label: 'Keur Tangki' },
    { key: 'head_keur_expires_at', label: 'Keur Head' },
    { key: 'tank_disnaker_expires_at', label: 'Disnaker Tangki' },
    { key: 'tank_expires_at', label: 'Tangki' },
    { key: 'tank_coi_expires_at', label: 'COI Tangki' },
    { key: 'hazmat_expires_at', label: 'Izin B3' },
    { key: 'migas_expires_at', label: 'Izin Migas' },
    { key: 'psv_expires_at', label: 'PSV' },
    { key: 'psv_coi_expires_at', label: 'COI PSV' },
    { key: 'head_truck_expires_at', label: 'Head Truck' },
  ];

export function buildDocumentExpiryItems(doc: VehicleDocument): DocumentExpiryItem[] {
  return VEHICLE_DOCUMENT_EXPIRY_FIELDS.map(({ key, label }) => {
    const expires_at = (doc[key] as string | null) ?? null;
    return {
      key,
      label,
      expires_at,
      eval: evaluateDocumentExpiry(expires_at),
    };
  });
}
