import { Expose, Type } from 'class-transformer';
import { BeritaAcaraSummary } from '../../berita-acara/entities/berita-acara.entity';

export class RotasiListItem {
  @Expose()
  id!: number;

  @Expose()
  log_id!: string;

  @Expose()
  source_vehicle_id!: number;

  @Expose()
  target_vehicle_id!: number;

  @Expose()
  source_fleet_code!: string;

  @Expose()
  target_fleet_code!: string;

  @Expose()
  source_position!: string;

  @Expose()
  target_position!: string;

  @Expose()
  source_serial_number!: string;

  @Expose()
  target_serial_number!: string | null;

  @Expose()
  status_approval!: string;

  @Expose()
  submitter_name!: string;

  @Expose()
  submitted_at!: Date;

  @Expose()
  regional_id!: number | null;

  @Expose()
  terminal_id!: number | null;
}

export class RotasiDetail extends RotasiListItem {
  @Expose()
  notes!: string | null;

  @Expose()
  submitter_email!: string;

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
  photos_before!: unknown;

  @Expose()
  photos_after!: unknown;

  @Expose()
  @Type(() => BeritaAcaraSummary)
  berita_acara!: BeritaAcaraSummary | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
