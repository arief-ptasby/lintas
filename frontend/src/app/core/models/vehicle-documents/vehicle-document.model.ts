export interface VehicleDocumentVehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  current_plate_number: string;
  regional_id: number;
  terminal_id: number;
  status: string;
}

export interface AvailableVehicle {
  id: number;
  fleet_code: string;
  plate_number: string;
  regional: { code: string; name: string };
  terminal: { name: string };
}

export interface VehicleDocument {
  id: number;
  vehicle_id: number;
  brand: string | null;
  year: string | null;
  vehicle_type: string | null;
  tank_manufacture_year: string | null;
  chassis_number: string | null;
  engine_number: string | null;
  fuel_type: string | null;
  hazmat_permit_number: string | null;
  pressure_vessel_certificate: string | null;
  psv_certificate: string | null;
  stnk_expires_at: string | null;
  tank_keur_expires_at: string | null;
  head_keur_expires_at: string | null;
  tank_disnaker_expires_at: string | null;
  tank_expires_at: string | null;
  tank_coi_expires_at: string | null;
  hazmat_expires_at: string | null;
  migas_expires_at: string | null;
  psv_expires_at: string | null;
  psv_coi_expires_at: string | null;
  head_truck_expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VehicleDocumentDetail extends VehicleDocument {
  vehicle: VehicleDocumentVehicle;
}

export interface CreateVehicleDocument {
  vehicle_id: number;
  brand?: string;
  year?: string;
  vehicle_type?: string;
  tank_manufacture_year?: string;
  chassis_number?: string;
  engine_number?: string;
  fuel_type?: string;
  hazmat_permit_number?: string;
  pressure_vessel_certificate?: string;
  psv_certificate?: string;
  stnk_expires_at?: string;
  tank_keur_expires_at?: string;
  head_keur_expires_at?: string;
  tank_disnaker_expires_at?: string;
  tank_expires_at?: string;
  tank_coi_expires_at?: string;
  hazmat_expires_at?: string;
  migas_expires_at?: string;
  psv_expires_at?: string;
  psv_coi_expires_at?: string;
  head_truck_expires_at?: string;
  is_active?: boolean;
}

export type UpdateVehicleDocument = Partial<CreateVehicleDocument>;
