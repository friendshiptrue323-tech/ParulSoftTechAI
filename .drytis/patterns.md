# ParulSoftTechAI — Patterns

## Naming
- Files: kebab-case for routes/API, PascalCase for React components
- DB tables: snake_case (via @@map); Prisma models: PascalCase
- API routes: REST nouns, lowercase; query params camelCase

## Auth & Authorization
- Every API route reads JWT from `pst_session` cookie via `getSession()`
- ADMIN-only routes check `user.role === 'ADMIN'` and return 403 otherwise
- Never expose passwordHash or tokens in API responses

## AI Gateway
- Always call through `src/lib/ai-gateway.ts` — never call OpenAI SDK directly in routes
- Default model from env `AI_DEFAULT_MODEL`; user preference overrides if set
- Parse structured JSON responses defensively (LLM output is not guaranteed valid)
- Persist the raw result_json + tokens + cost on every scan

## Error Handling
- API: return `{ error: string }` with appropriate HTTP status (400, 401, 403, 404, 500)
- Client: catch fetch errors, show user-friendly message via toast/banner
- Never leak stack traces to the client

## Database
- Prisma client via `src/lib/prisma.ts` singleton (avoids connection exhaustion in dev)
- All schema changes via `prisma migrate dev` → committed migrations
- Seed data in `prisma/seed.ts`

## UI
- Tailwind utility classes; component primitives in `components/ui/`
- Dark theme default; light theme toggle in settings
- Glassmorphism: `bg-white/5 backdrop-blur-md border border-white/10`
- All forms client components; data pages server components where possible

## Testing
- Unit tests (vitest): ai-gateway prompt building, auth helpers, cost calc
- Integration tests: API endpoints against test DB
- Browser tests: tester sub-agent via Playwright against preview URL

## Security
- Passwords hashed with bcrypt (10 rounds)
- User API keys encrypted at rest with ENCRYPTION_KEY
- Input validation on all API bodies (zod schemas)
- Rate limiting on AI endpoints (in-memory token bucket, per user)
