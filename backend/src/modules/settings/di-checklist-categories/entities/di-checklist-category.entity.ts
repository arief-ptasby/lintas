import { Expose } from 'class-transformer';

export class DiChecklistCategory {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  sort_order!: number;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class DiChecklistCategoryDetail extends DiChecklistCategory {
  @Expose()
  active_item_count!: number;
}