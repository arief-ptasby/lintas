import { Expose, Type } from 'class-transformer';
import { BeritaAcaraSummary } from '../../berita-acara/entities/berita-acara.entity';

export class TireVisualCheckAxleSummary {
  @Expose()
  code!: string;

  @Expose()
  axle_types!: unknown;

  @Expose()
  tire_positions!: unknown;
}

export class TireVisualCheckListItem {
  @Expose()
  id!: number;

  @Expose()
  log_id!: string;

  @Expose()
  fleet_code!: string;

  @Expose()
  plate_number!: string;

  @Expose()
  company_name!: string | null;

  @Expose()
  regional_id!: number | null;

  @Expose()
  terminal_id!: number | null;

  @Expose()
  odometer!: number;

  @Expose()
  inspector_name!: string;

  @Expose()
  inspected_at!: Date;

  @Expose()
  status_akhir!: string;

  @Expose()
  status_approval!: string;

  @Expose()
  total_tires_checked!: number;

  @Expose()
  total_critical_kurang!: number;

  @Expose()
  total_non_critical_kurang!: number;

  @Expose()
  follow_up_status!: string | null;

  @Expose()
  follow_up_open_count!: number;
}

export class TireVisualCheckDetail extends TireVisualCheckListItem {
  @Expose()
  vehicle_id!: number;

  @Expose()
  axle_code!: string | null;

  @Expose()
  inspector_email!: string;

  @Expose()
  detail_per_position!: unknown;

  @Expose()
  general_notes!: string | null;

  @Expose()
  photos_umum!: unknown;

  @Expose()
  approver_name!: string | null;

  @Expose()
  approver_email!: string | null;

  @Expose()
  approved_at!: Date | null;

  @Expose()
  approval_notes!: string | null;

  @Expose()
  cancelled_by!: string | null;

  @Expose()
  cancelled_email!: string | null;

  @Expose()
  cancelled_at!: Date | null;

  @Expose()
  cancel_reason!: string | null;

  @Expose()
  @Type(() => TireVisualCheckAxleSummary)
  axle!: TireVisualCheckAxleSummary | null;

  @Expose()
  kritis_map!: Record<string, boolean>;

  @Expose()
  @Type(() => BeritaAcaraSummary)
  berita_acara!: BeritaAcaraSummary | null;

  @Expose()
  follow_ups!: unknown;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
