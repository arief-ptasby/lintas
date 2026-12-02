import { Expose, Transform, Type } from 'class-transformer';
import { RegionalSummary, TerminalSummary } from '../../settings/terminals/entities/terminal.entity';

function decimalToNumber(value: unknown): number | null {
  if (value == null || value === '') return null;
  if (typeof value === 'object' && value !== null && 'toNumber' in value) {
    return (value as { toNumber: () => number }).toNumber();
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export class TireSizeSummary {
  @Expose()
  id!: number;

  @Expose()
  size_code!: string;

  @Expose()
  dimension!: string;
}

export class WarehouseSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  @Type(() => RegionalSummary)
  regional!: RegionalSummary;

  @Expose()
  @Type(() => TerminalSummary)
  terminal!: TerminalSummary;
}

export class VehicleFleetSummary {
  @Expose()
  id!: number;

  @Expose()
  fleet_code!: string;
}

export class TireTransactionLog {
  @Expose()
  id!: number;

  @Expose()
  transaction_type!: string;

  @Expose()
  tire_position!: string | null;

  @Expose()
  odometer!: number | null;

  @Expose()
  transaction_at!: Date;

  @Expose()
  user_name!: string | null;

  @Expose()
  user_email!: string | null;

  @Expose()
  notes!: string | null;

  @Expose()
  @Type(() => VehicleFleetSummary)
  vehicle!: VehicleFleetSummary | null;
}

export class InventoryBan {
  @Expose()
  id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  emboss_number!: string;

  @Expose()
  brand!: string;

  @Expose()
  tire_size_id!: number;

  @Expose()
  condition!: string;

  @Expose()
  status!: string;

  @Expose()
  warehouse_id!: number;

  @Expose()
  vehicle_id!: number | null;

  @Expose()
  tire_position!: string | null;

  @Expose()
  odometer_km!: number;

  @Expose()
  manual_odometer_km!: number;

  @Expose()
  retread_count!: number;

  @Expose()
  mount_odometer_km!: number | null;

  @Expose()
  mounted_at!: Date | null;

  @Expose()
  @Transform(({ value }) => decimalToNumber(value))
  actual_rtd_mm!: number | null;

  @Expose()
  actual_psi!: number | null;

  @Expose()
  last_inspection_at!: Date | null;

  @Expose()
  @Type(() => TireSizeSummary)
  tire_size!: TireSizeSummary;

  @Expose()
  @Type(() => WarehouseSummary)
  warehouse!: WarehouseSummary;

  @Expose()
  @Type(() => VehicleFleetSummary)
  vehicle!: VehicleFleetSummary | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class InventoryBanDetail extends InventoryBan {
  @Expose()
  @Type(() => TireTransactionLog)
  transaction_logs!: TireTransactionLog[];
}
