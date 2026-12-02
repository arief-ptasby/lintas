import { Expose } from 'class-transformer';

export class TireSize {
  @Expose()
  id!: number;

  @Expose()
  size_code!: string;

  @Expose()
  dimension!: string;

  @Expose()
  notes!: string | null;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
