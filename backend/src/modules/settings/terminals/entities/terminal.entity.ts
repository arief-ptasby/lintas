import { Expose, Type } from 'class-transformer';

export class TerminalSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  is_active!: boolean;
}

export class RegionalSummary {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class Terminal {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  regional_id!: number;

  @Expose()
  is_active!: boolean;

  @Expose()
  @Type(() => RegionalSummary)
  regional!: RegionalSummary;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class TerminalDetail extends Terminal {
  @Expose()
  user_count!: number;

  @Expose()
  vehicle_count!: number;
}
