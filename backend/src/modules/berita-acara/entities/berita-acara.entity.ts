import { Expose } from 'class-transformer';

export class BeritaAcaraListItem {
  @Expose()
  id!: number;

  @Expose()
  document_number!: string;

  @Expose()
  type!: string;

  @Expose()
  reference_id!: string;

  @Expose()
  reference_table!: string;

  @Expose()
  issued_at!: Date;

  @Expose()
  regional_id!: number | null;

  @Expose()
  terminal_id!: number | null;

  @Expose()
  created_by_name!: string | null;

  @Expose()
  /** Flattened from data_snapshot for list display */
  fleet_code!: string | null;

  @Expose()
  plate_number!: string | null;

  @Expose()
  status_akhir!: string | null;
}

export class BeritaAcaraEntity {
  @Expose()
  id!: number;

  @Expose()
  document_number!: string;

  @Expose()
  type!: string;

  @Expose()
  reference_id!: string;

  @Expose()
  reference_table!: string;

  @Expose()
  issued_at!: Date;

  @Expose()
  regional_id!: number | null;

  @Expose()
  terminal_id!: number | null;

  @Expose()
  data_snapshot!: unknown;

  @Expose()
  photos!: unknown;

  @Expose()
  created_by_name!: string | null;

  @Expose()
  created_by_email!: string | null;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class BeritaAcaraSummary {
  @Expose()
  id!: number;

  @Expose()
  document_number!: string;

  @Expose()
  type!: string;

  @Expose()
  issued_at!: Date;
}
