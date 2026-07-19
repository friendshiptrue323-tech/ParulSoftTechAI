# ParulSoftTechAI — Infrastructure

## Proxy Routes (Caddy)
- `/` → reverse_proxy to port 3000 (Next.js production server)

## Background Service
- `next-server`: `npm run start` (Next.js production)
  - Working directory: /workspace
  - Port 3000 (Next.js default)
  - Setup script builds first: `npm run build`

## Env Vars (saved via backend env-key tool)
| Key | Tag/Value | Secret |
|-----|-----------|--------|
| DATABASE_URL | mysql://... (template) | no |
| JWT_SECRET | static | yes |
| OPENAI_API_KEY | static (gateway key) | yes |
| OPENAI_BASE_URL | https://llm.drytis.ai | no |
| AI_DEFAULT_MODEL | gpt-4o-mini | no |
| NEXT_PUBLIC_APP_NAME | ParulSoftTechAI | no |
| NEXT_PUBLIC_APP_URL | https://{{DOMAIN}} | no |
| APP_ENV | development | no |
| ENCRYPTION_KEY | static | yes |

## Ports
- 3000: Next.js (the only HTTP server)

## Setup Script Order
1. `npm ci` (or `npm install`)
2. `npx prisma generate`
3. `npx prisma migrate deploy`
4. `npm run build`
5. `npx prisma db seed` (idempotent — creates admin + demo data only if absent)
6. Background service `next-server` runs `npm run start`
