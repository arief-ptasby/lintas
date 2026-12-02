# Roles

## Purpose

Mengelola role RBAC dan mapping permission ke role.

## Business Rules

- Role name harus unik
- Delete role: cascade hapus `role_permissions` dulu (transaction)
- Assign permission ke role: idempotent (duplicate → message, bukan error)
- Bulk permission sync juga propagate ke semua user dengan role tersebut (user_permissions)

## Data Flow

1. Admin list/create/update/delete roles
2. Assign permission: insert ke role_permissions
3. Bulk assign/remove: update role_permissions + mirror ke user_permissions semua user role tersebut

## API Flow

Request
↓
RbacGuard
↓
RolesController
↓
RolesService
↓
PrismaService
↓
Database
↓
Response

## Entity Relationship

- `roles` ↔ `role_permissions` ↔ `permissions`
- `users.role_id` → `roles.id`

## Validation Rules

- `name` wajib saat create, unik
- `permission_id` integer saat assign
- Bulk items: `action` = assign | remove

## Dependencies

- Module: UserManagement / Roles
- Service: RolesService
- Permissions: `user_management.roles.*`

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Admin
  participant RolesService
  participant DB

  Admin->>RolesService: POST roles/:id/permissions/bulk
  RolesService->>DB: find users by role_id
  loop each permission item
    RolesService->>DB: upsert/delete role_permissions
    RolesService->>DB: sync user_permissions
  end
  RolesService-->>Admin: bulk results
```

## Notes

- Seeded roles: `super_admin`, `admin`, `user`
- Base path: `/api/v1/user-management/roles`
