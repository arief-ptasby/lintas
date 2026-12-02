# Login

## Purpose

Autentikasi user dengan username/password dan mengembalikan JWT access token + refresh token.

## Business Rules

- User harus `is_active = true` untuk bisa login
- Password diverifikasi dengan argon2 hash
- `last_login_at` di-update saat login sukses
- JWT payload berisi `sub` (user id), email, username, role name, permissions, dan `is_superadmin`
- Permissions = union dari role permissions + direct user permissions (deduplicated)
- Refresh token disimpan di tabel `refresh_tokens` dengan expiry terpisah

## Data Flow

1. User mengirim username + password ke `POST /api/v1/auth/login` (atau legacy `POST /login/account`)
2. System mencari user by username via `AuthRepository`
3. System verifikasi password dengan argon2
4. System update `last_login_at` via `UsersService.touchLastLogin`
5. System generate JWT + refresh token, simpan refresh token ke DB
6. System mengembalikan `{ msg, user: { token, refresh_token, id, name, email, ... } }`

## API Flow

Request (LoginDto)
↓
Validation (class-validator)
↓
AuthService.login
↓
AuthRepository.findByUsername
↓
Database (users, roles, role_permissions, user_permissions)
↓
JwtService.signAsync + createRefreshToken
↓
Response (AuthUserResponse)

## Entity Relationship

- `users.role_id` → `roles.id`
- `users` ↔ `user_permissions` ↔ `permissions`
- `roles` ↔ `role_permissions` ↔ `permissions`
- `refresh_tokens.user_id` → `users.id`

## Validation Rules

- `username` wajib diisi (string)
- `password` wajib diisi (string)
- `type` opsional (legacy ng-alain field)

## Dependencies

- Module: Auth
- Service: AuthService, UsersService
- Repository: AuthRepository
- External: argon2, @nestjs/jwt

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Client
  participant AuthController
  participant AuthService
  participant AuthRepository
  participant DB

  Client->>AuthController: POST /auth/login
  AuthController->>AuthService: login(dto)
  AuthService->>AuthRepository: findByUsername
  AuthRepository->>DB: users + role + permissions
  DB-->>AuthRepository: user
  AuthService->>AuthService: argon2.verify
  AuthService->>DB: update last_login_at
  AuthService->>DB: insert refresh_token
  AuthService-->>Client: JWT + refresh_token
```

## Notes

- Header auth legacy: `token` (bukan hanya Bearer)
- Default seeded user: `admin@lms.local` / password `ng-alain.com`
