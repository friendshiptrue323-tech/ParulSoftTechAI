# ParulSoftTechAI — Schema

## Tables (see prisma/schema.prisma for full definition)

### users
- id (cuid PK), name, email (unique), passwordHash, role (ADMIN|DEVELOPER),
  status (ACTIVE|SUSPENDED|PENDING), avatarUrl, bio, title, timestamps, lastLoginAt
- FK organizationId → organizations

### organizations
- id, name, slug (unique), ownerId → users, timestamps

### org_members
- id, organizationId, userId, role (OWNER|ADMIN|MEMBER)
- Unique [organizationId, userId]

### projects
- id, userId, organizationId?, name, description, language, framework, repoUrl, timestamps

### ai_scans
- id, userId, projectId?, scanType (REVIEW|SECURITY|DOCS|TESTS|ARCHITECTURE|PERFORMANCE|GENERATE|BUGFIX),
  title, inputHash, inputExcerpt, inputLanguage, resultJson, model, tokensUsed, cost, durationMs,
  status, createdAt

### ai_findings
- id, scanId, severity (INFO|LOW|MEDIUM|HIGH|CRITICAL), category, title, description,
  lineStart, lineEnd, rootCause, suggestedFix, explanation, status (OPEN|FIXED|IGNORED|IN_PROGRESS), createdAt

### prompt_library
- id, name, category, promptText, isSystem, createdBy, timestamps

### model_configs
- id, provider, modelName, displayName, isActive, contextWindow, costPer1kInput, costPer1kOutput, timestamps

### activity_log
- id, userId, action, metadataJson, createdAt

### user_settings
- userId (PK), theme, preferredModelId, apiKeyEncrypted, defaultLanguage, emailNotifications, timestamps

## Relationships
- User 1—N Projects, AiScans, ActivityLogs; 0..1 Org; 0..1 UserSettings
- Organization 1—N OrgMembers, Projects; 1—1 owner User
- Project 1—N AiScans
- AiScan 1—N AiFindings
- PromptLibrary N—0..1 User (author)

## API Endpoints (REST, /api prefix)
### Auth
- POST /api/auth/register, /api/auth/login, /api/auth/logout
- GET /api/auth/me

### Projects
- GET|POST /api/projects
- GET|PATCH|DELETE /api/projects/[id]

### AI (stream JSON results)
- POST /api/ai/review, /api/ai/security, /api/ai/docs, /api/ai/tests,
       /api/ai/architecture, /api/ai/performance, /api/ai/bugfix, /api/ai/generate

### Scans & Findings
- GET /api/scans (list, filterable by type)
- GET /api/scans/[id]
- PATCH /api/scans/[id]/findings/[findingId]

### Admin
- GET|POST /api/admin/users, PATCH /api/admin/users/[id]
- GET|POST /api/admin/models, PATCH|DELETE /api/admin/models/[id]
- GET|POST /api/admin/prompts, PATCH|DELETE /api/admin/prompts/[id]
- GET /api/admin/analytics
- GET /api/admin/organizations
