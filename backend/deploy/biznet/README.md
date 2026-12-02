# Biznet Cloud Deployment Guide

## Prerequisites

- Docker and Docker Compose on Biznet VM
- PostgreSQL (managed or containerized)
- Domain + SSL certificate (Nginx reverse proxy)

## Environment Variables

Copy `.env.example` to `.env` on the server and set production values:

```bash
NODE_ENV=production
PORT=9000
DATABASE_URL=postgresql://user:password@db-host:5432/lms_prod
JWT_ACCESS_SECRET=<generate-secure-32+-char-secret>
JWT_REFRESH_SECRET=<generate-secure-32+-char-secret>
CORS_ORIGINS=https://your-lms-domain.com
LOG_LEVEL=info
```

Generate secrets:

```bash
openssl rand -base64 48
```

## Deploy with Docker Compose

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api npx prisma db seed
```

## Nginx Reverse Proxy (example)

```nginx
server {
    listen 443 ssl http2;
    server_name api.your-lms-domain.com;

    ssl_certificate     /etc/ssl/certs/lms-api.crt;
    ssl_certificate_key /etc/ssl/private/lms-api.key;

    location / {
        proxy_pass http://127.0.0.1:9000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## GitHub Actions Secrets

Configure these in your repository for automated deploy:

| Secret | Description |
|--------|-------------|
| `BIZNET_HOST` | VM IP or hostname |
| `BIZNET_USER` | SSH user |
| `BIZNET_SSH_KEY` | Private SSH key |

## Health Checks

- Liveness: `GET /api/v1/health`
- Readiness: `GET /api/v1/health/ready`

## Backup

Schedule daily PostgreSQL backups:

```bash
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```
