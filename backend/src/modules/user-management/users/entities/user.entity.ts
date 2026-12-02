import { Expose, Type } from 'class-transformer';

export class UserRole {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  display_name?: string | null;

  @Expose()
  is_super!: boolean;
}

export class UserRegional {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class UserTerminal {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;
}

export class User {
  @Expose()
  id!: number;

  @Expose()
  email!: string;

  @Expose()
  username!: string;

  @Expose()
  name!: string;

  @Expose()
  phone?: string | null;

  @Expose()
  position?: string | null;

  @Expose()
  regional_id?: number | null;

  @Expose()
  terminal_id?: number | null;

  @Expose()
  @Type(() => UserRegional)
  regional?: UserRegional | null;

  @Expose()
  @Type(() => UserTerminal)
  terminal?: UserTerminal | null;

  @Expose()
  role_id!: number;

  @Expose()
  @Type(() => UserRole)
  role?: UserRole;

  @Expose()
  is_active!: boolean;

  @Expose()
  is_superadmin!: boolean;

  @Expose()
  last_login_at?: Date | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
