import { Expose } from 'class-transformer';

export class Axle {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  description!: string | null;

  @Expose()
  vehicle_type!: string | null;

  @Expose()
  capacity_kl!: string | null;

  @Expose()
  axle_count!: number;

  @Expose()
  spare_count!: number;

  @Expose()
  axle_types!: string[];

  @Expose()
  axle_format!: string;

  @Expose()
  tire_count!: number;

  @Expose()
  tire_positions!: { name: string; type: string }[];

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class AxleDetail extends Axle {
  @Expose()
  vehicle_count!: number;
}
