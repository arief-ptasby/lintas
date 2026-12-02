import { Expose, Type } from 'class-transformer';

export class PermissionSummary {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  display_name?: string | null;
}

export class RolePermissionSummary {
  @Expose()
  id!: number;

  @Expose()
  @Type(() => PermissionSummary)
  permission!: PermissionSummary;
}

export class Role {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  display_name?: string | null;

  @Expose()
  description?: string | null;

  @Expose()
  is_system!: boolean;

  @Expose()
  is_super!: boolean;

  @Expose()
  is_active!: boolean;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;

  @Expose()
  @Type(() => RolePermissionSummary)
  rolePermissions?: RolePermissionSummary[];
}
