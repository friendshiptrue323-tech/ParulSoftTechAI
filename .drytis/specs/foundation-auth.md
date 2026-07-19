# Task: foundation-auth — Phase 1 + 2

## Goal
Scaffold the Next.js app, create the Prisma schema + migrations + seed, wire env,
build the base UI kit, and implement full auth (register/login/logout) with JWT
in httpOnly cookies + RBAC middleware.

## Files to create
- prisma/schema.prisma (exists)
- prisma/seed.ts — idempotent seed: 1 ADMIN, 1 DEVELOPER, demo project, default models + prompts
- src/lib/prisma.ts — singleton
- src/lib/auth.ts — hashPassword, verifyPassword, signToken, verifyToken, getSession
- src/lib/crypto.ts — encrypt/decrypt for user API keys (AES via node:crypto)
- src/middleware.ts — protect /dashboard, /projects, /admin, /review etc.
- src/lib/validators.ts — zod schemas for register/login
- src/app/layout.tsx — root layout with theme provider
- src/app/globals.css — Tailwind + glassmorphism utilities
- src/app/page.tsx — landing page
- src/app/(auth)/login/page.tsx + register/page.tsx — client forms
- src/app/api/auth/register/route.ts, login/route.ts, logout/route.ts, me/route.ts
- src/components/ui/* — Button, Card, Input, Badge, Select, Modal, Spinner
- src/components/layout/AppShell.tsx — sidebar + topbar for authenticated pages
- src/lib/api-response.ts — standard response helpers

## Acceptance Criteria
- [ ] `npx prisma migrate dev` succeeds and creates all tables
- [ ] `npx prisma db seed` creates 1 admin + 1 developer + demo data without error
- [ ] POST /api/auth/register creates a user, sets httpOnly cookie, returns user (no passwordHash)
- [ ] POST /api/auth/login verifies credentials, sets cookie, returns user
- [ ] POST /api/auth/logout clears cookie
- [ ] GET /api/auth/me returns current user from cookie
- [ ] middleware blocks unauthenticated access to /dashboard, /admin/*
- [ ] middleware blocks non-admin access to /admin/*
- [ ] Login page: enter seed creds → redirects to /dashboard
- [ ] Register page: create account → auto-login → redirect /dashboard
- [ ] No hardcoded DB creds / URLs / secrets in source
- [ ] vitest unit tests for auth helpers (hashPassword/verifyPassword/signToken) pass

## Tests
- Unit: src/lib/__tests__/auth.test.ts
- Integration: src/app/api/auth/__tests__/ (via supertest or direct route call)
