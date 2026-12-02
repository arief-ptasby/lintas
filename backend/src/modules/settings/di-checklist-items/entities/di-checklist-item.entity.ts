import { Expose } from 'class-transformer';

export class DiChecklistItem {
  @Expose()
  id!: number;

  @Expose()
  item_code!: string;

  @Expose()
  category!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  group_type!: string | null;

  @Expose()
  is_critical!: boolean;

  @Expose()
  sort_order!: number;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
