import { Expose } from 'class-transformer';

export class TireChecklistItem {
  @Expose()
  id!: number;

  @Expose()
  item_code!: string;

  @Expose()
  axle_position!: number;

  @Expose()
  tire_position!: string;

  @Expose()
  component!: string;

  @Expose()
  description!: string | null;

  @Expose()
  is_critical!: boolean;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
