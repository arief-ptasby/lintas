# Refresh Token

## Purpose

Memperbarui access token menggunakan refresh token yang valid (token rotation).

## Business Rules

- Refresh token wajib dikirim via header `refresh_token`
- Token harus ada di DB dan belum expired
- User harus masih active
- Refresh token lama dihapus setelah dipakai (one-time use / rotation)
- Response mengembalikan user object baru dengan token baru

## Data Flow

1. Client kirim header `refresh_token`
2. System lookup refresh token + user di DB
3. System validasi expiry dan is_active
4. System hapus refresh token lama
5. System generate pasangan token baru
6. System return user payload

## API Flow

Request (header refresh_token)
↓
AuthService.refresh
↓
AuthRepository.findRefreshToken
↓
AuthRepository.deleteRefreshToken
↓
buildAuthResponse
↓
Response

## Entity Relationship

- `refresh_tokens.user_id` → `users.id` (onDelete Cascade)

## Validation Rules

- Header `refresh_token` wajib ada
- Token harus match record di DB
- `expires_at` > now

## Dependencies

- Module: Auth
- Service: AuthService
- Repository: AuthRepository

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Client
  participant AuthController
  participant AuthService
  participant DB

  Client->>AuthController: POST /auth/refresh
  AuthController->>AuthService: refresh(token)
  AuthService->>DB: find refresh_token + user
  AuthService->>DB: delete old refresh_token
  AuthService->>DB: insert new refresh_token
  AuthService-->>Client: new access + refresh token
```

## Notes

- Endpoint: `POST /api/v1/auth/refresh`
- Logout (`POST /auth/logout`) menghapus semua refresh token user
