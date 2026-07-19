# ParulSoftTechAI — Architecture

## Directory Structure
```
/workspace
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/                  # login, register pages
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/             # authenticated developer area
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── history/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── (tools)/                 # AI tool pages
│   │   │   ├── review/page.tsx
│   │   │   ├── security/page.tsx
│   │   │   ├── bugfix/page.tsx
│   │   │   ├── docs/page.tsx
│   │   │   ├── tests/page.tsx
│   │   │   ├── architecture/page.tsx
│   │   │   ├── performance/page.tsx
│   │   │   └── generate/page.tsx
│   │   ├── (admin)/                 # admin-only pages
│   │   │   └── admin/
│   │   │       ├── users/page.tsx
│   │   │       ├── models/page.tsx
│   │   │       ├── prompts/page.tsx
│   │   │       └── analytics/page.tsx
│   │   ├── api/                     # REST API
│   │   │   ├── auth/
│   │   │   ├── projects/
│   │   │   ├── ai/
│   │   │   ├── scans/
│   │   │   └── admin/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                 # landing
│   ├── lib/
│   │   ├── prisma.ts                # Prisma client singleton
│   │   ├── auth.ts                  # JWT sign/verify, password hash, session
│   │   ├── ai-gateway.ts            # OpenAI-compatible client
│   │   ├── prompts.ts               # Prompt builders per scan type
│   │   ├── crypto.ts                # encrypt/decrypt user API keys
│   │   └── analytics.ts             # cost/token aggregation
│   ├── components/
│   │   ├── ui/                      # Button, Card, Input, Badge, Modal, Select
│   │   ├── layout/                  # Sidebar, Topbar, AppShell
│   │   └── feature/                 # CodeInput, FindingsList, ScanResult, ModelPicker
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useTheme.ts
│   ├── middleware.ts                # route protection
│   └── types/                       # shared TS types
└── package.json, next.config.ts, tailwind.config.ts
```

## Data Flow
1. User submits code/prompt on a tool page → POST /api/ai/{type}
2. API route authenticates via JWT cookie, loads user
3. ai-gateway.ts builds structured prompt, calls Drytis LLM, parses JSON result
4. Result persisted to ai_scans + ai_findings (for finding-based scans)
5. Cost + tokens stored on the scan row
6. Activity logged
7. UI renders findings inline (CodeReview) or streamed text (Docs/Tests/Generate)

## Routing
- `/` — public landing page
- `/login`, `/register` — public auth
- `/dashboard`, `/projects/*`, `/history`, `/settings` — authenticated developers
- `/review`, `/security`, `/bugfix`, `/docs`, `/tests`, `/architecture`, `/performance`, `/generate` — AI tools (auth)
- `/admin/*` — ADMIN role only

## Authentication
- bcryptjs for password hashing
- jose for JWT signing/verification (HS256)
- Token stored in httpOnly cookie `pst_session`, 7-day expiry
- middleware.ts checks cookie on protected routes
