export interface PermissionSummary {
  id: number;
  name: string;
  display_name?: string | null;
}

export interface RolePermission {
  id: number;
  permission: PermissionSummary;
}

export interface Role {
  id: number;
  name: string;
  display_name?: string | null;
  description?: string | null;
  is_system?: boolean;
  is_super?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  rolePermissions?: RolePermission[];
}

export interface CreateRole {
  name: string;
  display_name?: string;
  description?: string;
  is_super?: boolean;
  is_active?: boolean;
}

export interface UpdateRole {
  name?: string;
  display_name?: string;
  description?: string;
  is_super?: boolean;
  is_active?: boolean;
}

export type PermissionAction = 'assign' | 'remove';

export interface BulkPermissionItem {
  permission_id: number;
  action: PermissionAction;
}

export interface PermissionTreeNode {
  id: number;
  name: string;
  display_name: string | null;
  order: number;
  children: PermissionTreeNode[];
}
