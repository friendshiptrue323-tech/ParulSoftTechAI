# ParulSoftTechAI — Overview

## What
AI-powered code intelligence platform: developers paste code or describe an app,
and an AI reviews it line-by-line, detects bugs and security issues, generates
docs and tests, and scaffolds new projects. Super admins manage users, orgs,
models, prompts, and analytics.

## Tech Stack
- Next.js 14 (App Router) + TypeScript + Tailwind CSS v4
- Prisma ORM + MySQL (auto-provisioned)
- OpenAI-compatible AI gateway (multi-model via Drytis LLM)
- JWT auth (jose) in httpOnly cookies + bcryptjs; RBAC (ADMIN / DEVELOPER)
- Background service: `npm run start` (production Next.js server) on port 3000

## Key Decisions
- Single Next.js full-stack app (no separate backend service)
- Prisma migrations for all schema changes
- AI calls go through `/src/lib/ai-gateway.ts` → Drytis LLM gateway
- All scans persist findings to `ai_findings` table for history & analytics
- Cost/token tracking on every AI call (stored on `ai_scans`)
- Glassmorphism + dark/light themes via Tailwind
