# Permissions

## Purpose

Mengelola permission tree (hierarchical) untuk RBAC.

## Business Rules

- Permission `name` (slug) harus unik
- Support parent-child hierarchy via `parent_id`
- `order` menentukan urutan tampilan
- Tree view: `GET .../permissions/tree` build in-memory dari flat list
- Permissions di-seed dari `PERMISSION_TREE` constant saat db:seed

## Data Flow

1. List permissions (paginated) atau tree view
2. Create/update permission dengan optional parent
3. Delete permission (hard delete — pastikan tidak dipakai role/user)

## API Flow

Request
↓
RbacGuard
↓
PermissionsController
↓
PermissionsService
↓
PrismaService
↓
Database
↓
Response

## Entity Relationship

- `permissions.parent_id` → `permissions.id` (self-reference)
- `role_permissions.permission_id` → `permissions.id`
- `user_permissions.permission_id` → `permissions.id`

## Validation Rules

- `name` wajib, unik
- `parent_id` opsional, integer, harus exist
- `order` opsional, integer

## Dependencies

- Module: UserManagement / Permissions
- Service: PermissionsService
- Constant: `PERMISSION_TREE` (seeder)
- Permissions: `user_management.permissions.*`

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Client
  participant PermissionsService
  participant DB

  Client->>PermissionsService: findTree()
  PermissionsService->>DB: findMany permissions
  PermissionsService->>PermissionsService: build Map + attach children
  PermissionsService-->>Client: nested PermissionTreeNode[]
```

## Notes

- Permission slugs format: `module.resource.action` (e.g. `setting.provinces.read`)
- Base path: `/api/v1/user-management/permissions`
