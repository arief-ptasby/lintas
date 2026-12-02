import { Expose } from 'class-transformer';
import { OwnershipType } from '@prisma/client';

export class Company {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  ownership_type!: OwnershipType;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class CompanyDetail extends Company {
  @Expose()
  vehicle_count!: number;
}
