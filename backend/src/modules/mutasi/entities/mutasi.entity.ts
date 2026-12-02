import { Expose, Type } from 'class-transformer';

export class MutasiRegionalSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class MutasiTerminalSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class MutasiAxleSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;
}

export class MutasiTireSizeSummary {
  @Expose()
  id!: number;

  @Expose()
  size_code!: string;

  @Expose()
  dimension!: string;
}

export class MutasiWarehouseSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class MutasiVehicleListItem {
  @Expose()
  id!: number;

  @Expose()
  fleet_code!: string;

  @Expose()
  plate_number!: string;

  @Expose()
  odometer!: number;

  @Expose()
  @Type(() => MutasiRegionalSummary)
  regional!: MutasiRegionalSummary;

  @Expose()
  @Type(() => MutasiTerminalSummary)
  terminal!: MutasiTerminalSummary;

  @Expose()
  @Type(() => MutasiAxleSummary)
  axle!: MutasiAxleSummary;
}

export class MutasiMountedTire {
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
  @Type(() => MutasiTireSizeSummary)
  tire_size!: MutasiTireSizeSummary;
}

export class MutasiWarehouseTire {
  @Expose()
  id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  emboss_number!: string;

  @Expose()
  brand!: string;

  @Expose()
  status!: string;

  @Expose()
  condition!: string;

  @Expose()
  @Type(() => MutasiWarehouseSummary)
  warehouse!: MutasiWarehouseSummary;

  @Expose()
  @Type(() => MutasiTireSizeSummary)
  tire_size!: MutasiTireSizeSummary;
}

export class MutasiRecentLog {
  @Expose()
  id!: number;

  @Expose()
  transaction_type!: string;

  @Expose()
  tire_position!: string | null;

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
  serial_number!: string | null;

  @Expose()
  berita_acara_id!: number | null;
}

export class MutasiPhoto {
  @Expose()
  path!: string;

  @Expose()
  thumbnail!: string;

  @Expose()
  caption!: string | null;

  @Expose()
  uploaded_at!: string;
}

export class MutasiPrintLog {
  @Expose()
  id!: number;

  @Expose()
  transaction_type!: string;

  @Expose()
  tire_position!: string | null;

  @Expose()
  odometer!: number | null;

  @Expose()
  session_distance_km!: number | null;

  @Expose()
  transaction_at!: Date;

  @Expose()
  user_name!: string | null;

  @Expose()
  user_email!: string | null;

  @Expose()
  notes!: string | null;

  @Expose()
  serial_number!: string | null;

  @Expose()
  brand!: string | null;

  @Expose()
  fleet_code!: string | null;

  @Expose()
  plate_number!: string | null;

  @Expose()
  @Type(() => MutasiPhoto)
  photos_before!: MutasiPhoto[];

  @Expose()
  @Type(() => MutasiPhoto)
  photos_after!: MutasiPhoto[];

  @Expose()
  berita_acara_id!: number | null;

  @Expose()
  berita_acara_number!: string | null;
}
