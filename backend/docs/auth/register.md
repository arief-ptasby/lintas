# Register

## Purpose

Mendaftarkan user baru dengan role default `user`.

## Business Rules

- Username dan email harus unik
- Role default diambil dari role bernama `user` (harus sudah di-seed)
- Password di-hash dengan argon2 sebelum disimpan
- User baru otomatis mendapat user_permissions dari role default (copy dari role_permissions)

## Data Flow

1. User mengirim email, username, name, password
2. System cek duplikat username/email
3. System ambil role `user`
4. System create user + copy role permissions ke user_permissions (transaction)
5. System generate JWT response (sama seperti login)

## API Flow

Request (RegisterDto)
↓
Validation
↓
AuthService.register
↓
AuthRepository (findByUsername, findByEmail, findDefaultRole, createUser)
↓
Database
↓
buildAuthResponse
↓
Response

## Entity Relationship

- `users.role_id` → `roles.id` (default: role `user`)
- `user_permissions` di-copy dari `role_permissions` saat create

## Validation Rules

- `username` wajib, unik
- `email` wajib, format email, unik
- `name` wajib
- `password` wajib, min 6 karakter

## Dependencies

- Module: Auth
- Service: AuthService
- Repository: AuthRepository

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Client
  participant AuthService
  participant AuthRepository
  participant DB

  Client->>AuthService: register(dto)
  AuthService->>AuthRepository: findByUsername / findByEmail
  AuthService->>AuthRepository: findDefaultRole
  AuthService->>AuthRepository: createUser (transaction)
  AuthRepository->>DB: insert user + user_permissions
  AuthService-->>Client: auth response
```

## Notes

- Endpoint: `POST /api/v1/auth/register` dan legacy `POST /register`
- Jika role `user` belum ada, register gagal dengan ConflictException
