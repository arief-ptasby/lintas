export interface AppUser {
  name: string;
  email: string;
  avatar?: string;
  role?: string | null;
  is_superadmin?: boolean;
  permissions: string[];
}
