import { Expose, Type } from 'class-transformer';
import {
  RegionalSummary,
  TerminalSummary,
} from '../../settings/terminals/entities/terminal.entity';

export class CompanySummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class AxleSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;
}

export class VehicleDocumentSummary {
  @Expose()
  id!: number;

  @Expose()
  vehicle_id!: number;

  @Expose()
  brand!: string | null;

  @Expose()
  year!: string | null;

  @Expose()
  vehicle_type!: string | null;

  @Expose()
  tank_manufacture_year!: string | null;

  @Expose()
  chassis_number!: string | null;

  @Expose()
  engine_number!: string | null;

  @Expose()
  fuel_type!: string | null;

  @Expose()
  hazmat_permit_number!: string | null;

  @Expose()
  pressure_vessel_certificate!: string | null;

  @Expose()
  psv_certificate!: string | null;

  @Expose()
  stnk_expires_at!: Date | null;

  @Expose()
  tank_keur_expires_at!: Date | null;

  @Expose()
  head_keur_expires_at!: Date | null;

  @Expose()
  tank_disnaker_expires_at!: Date | null;

  @Expose()
  tank_expires_at!: Date | null;

  @Expose()
  tank_coi_expires_at!: Date | null;

  @Expose()
  hazmat_expires_at!: Date | null;

  @Expose()
  migas_expires_at!: Date | null;

  @Expose()
  psv_expires_at!: Date | null;

  @Expose()
  psv_coi_expires_at!: Date | null;

  @Expose()
  head_truck_expires_at!: Date | null;

  @Expose()
  is_active!: boolean;
}

export class Vehicle {
  @Expose()
  id!: number;

  @Expose()
  fleet_code!: string;

  @Expose()
  plate_number!: string;

  @Expose()
  current_plate_number!: string | null;

  @Expose()
  regional_id!: number;

  @Expose()
  terminal_id!: number;

  @Expose()
  company_id!: number;

  @Expose()
  ownership!: string;

  @Expose()
  mt_status!: string;

  @Expose()
  odometer!: number;

  @Expose()
  axle_id!: number;

  @Expose()
  capacity!: string;

  @Expose()
  status!: string;

  @Expose()
  supply_transfer_date!: Date | null;

  @Expose()
  company_unverified!: boolean;

  @Expose()
  axle_unverified!: boolean;

  @Expose()
  is_active!: boolean;

  @Expose()
  @Type(() => RegionalSummary)
  regional!: RegionalSummary;

  @Expose()
  @Type(() => TerminalSummary)
  terminal!: TerminalSummary;

  @Expose()
  @Type(() => CompanySummary)
  company!: CompanySummary;

  @Expose()
  @Type(() => AxleSummary)
  axle!: AxleSummary;

  @Expose()
  @Type(() => VehicleDocumentSummary)
  vehicle_document!: VehicleDocumentSummary | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
