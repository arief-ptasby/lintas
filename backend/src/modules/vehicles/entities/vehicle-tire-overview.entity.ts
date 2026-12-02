import { Expose, Type } from 'class-transformer';

export class VehicleTireSizeSummary {
  @Expose()
  id!: number;

  @Expose()
  size_code!: string;

  @Expose()
  dimension!: string;
}

export class VehicleTirePositionItem {
  @Expose()
  name!: string;

  @Expose()
  type!: string;
}

export class VehicleTireOverviewAxle {
  @Expose()
  code!: string;

  @Expose()
  axle_count!: number;

  @Expose()
  tire_count!: number;

  @Expose()
  axle_types!: unknown;

  @Expose()
  @Type(() => VehicleTirePositionItem)
  tire_positions!: VehicleTirePositionItem[];
}

export class VehiclePositionSummary {
  @Expose()
  total!: number;

  @Expose()
  filled!: number;

  @Expose()
  empty!: number;
}

export class VehicleMountedTire {
  @Expose()
  id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  emboss_number!: string;

  @Expose()
  brand!: string;

  @Expose()
  tire_position!: string | null;

  @Expose()
  status!: string;

  @Expose()
  condition!: string;

  @Expose()
  mount_odometer_km!: number | null;

  @Expose()
  mounted_at!: Date | null;

  @Expose()
  odometer_km!: number;

  @Expose()
  @Type(() => VehicleTireSizeSummary)
  tire_size!: VehicleTireSizeSummary;
}

export class VehicleTireTransactionLog {
  @Expose()
  id!: number;

  @Expose()
  transaction_type!: string;

  @Expose()
  serial_number!: string | null;

  @Expose()
  tire_position!: string | null;

  @Expose()
  source_tire_position!: string | null;

  @Expose()
  source_fleet_code!: string | null;

  @Expose()
  target_fleet_code!: string | null;

  @Expose()
  odometer!: number | null;

  @Expose()
  session_distance_km!: number | null;

  @Expose()
  transaction_at!: Date;

  @Expose()
  user_name!: string | null;

  @Expose()
  notes!: string | null;

  @Expose()
  berita_acara_id!: number | null;

  @Expose()
  rotasi_id!: number | null;
}

export class VehicleTireTransactionLogsPage {
  @Expose()
  @Type(() => VehicleTireTransactionLog)
  data!: VehicleTireTransactionLog[];

  @Expose()
  current_page!: number;

  @Expose()
  per_page!: number;

  @Expose()
  total!: number;

  @Expose()
  last_page!: number;
}

export class VehicleTireOverview {
  @Expose()
  @Type(() => VehicleTireOverviewAxle)
  axle!: VehicleTireOverviewAxle;

  @Expose()
  @Type(() => VehiclePositionSummary)
  position_summary!: VehiclePositionSummary;

  @Expose()
  mounted_tires!: Record<string, VehicleMountedTire>;

  @Expose()
  @Type(() => VehicleMountedTire)
  orphan_tires!: VehicleMountedTire[];

  @Expose()
  @Type(() => VehicleTireTransactionLogsPage)
  transaction_logs!: VehicleTireTransactionLogsPage;
}
