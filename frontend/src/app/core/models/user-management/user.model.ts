export interface UserRole {
  id: number;
  name: string;
  display_name?: string | null;
  is_super?: boolean;
}

export interface UserRegional {
  id: number;
  code: string;
  name: string;
}

export interface UserTerminal {
  id: number;
  code: string;
  name: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  phone?: string | null;
  position?: string | null;
  regional_id?: number | null;
  terminal_id?: number | null;
  regional?: UserRegional | null;
  terminal?: UserTerminal | null;
  role_id: number;
  role?: UserRole;
  is_active: boolean;
  is_superadmin: boolean;
  last_login_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateUser {
  username: string;
  email: string;
  name: string;
  password: string;
  role_id: number;
  phone?: string;
  regional_id?: number;
  terminal_id?: number;
  position?: string;
  is_superadmin?: boolean;
}

export interface UpdateUser {
  email?: string;
  name?: string;
  password?: string;
  role_id?: number;
  phone?: string;
  regional_id?: number | null;
  terminal_id?: number | null;
  position?: string;
  is_active?: boolean;
  is_superadmin?: boolean;
}

export interface UserQuery {
  page?: number;
  per_page?: number;
  q?: string;
  regional_id?: number;
  terminal_id?: number;
}
