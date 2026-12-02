import { Expose } from 'class-transformer';

export class Permission {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  display_name?: string | null;

  @Expose()
  parent_id?: number | null;

  @Expose()
  order!: number;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
