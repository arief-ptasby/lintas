import { Expose, Type } from 'class-transformer';

export class WarehouseRegional {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class WarehouseTerminal {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class Warehouse {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  regional_id!: number;

  @Expose()
  terminal_id!: number;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class WarehouseDetail extends Warehouse {
  @Expose()
  @Type(() => WarehouseRegional)
  regional!: WarehouseRegional;

  @Expose()
  @Type(() => WarehouseTerminal)
  terminal!: WarehouseTerminal;
}
