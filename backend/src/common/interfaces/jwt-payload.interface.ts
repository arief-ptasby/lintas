export interface JwtPayload {
  sub: number;
  email: string;
  username: string;
  role: string;
  permissions: string[];
  is_superadmin?: boolean;
}
