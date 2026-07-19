# ParulSoftTechAI — Scope

## In Scope (MVP)

### Auth & RBAC
- Register, login, logout, "current user" endpoint
- Roles: ADMIN, DEVELOPER
- Organizations (create, join, member roles)
- JWT in httpOnly cookie; middleware protects routes + API

### Developer Workspace
- Dashboard: projects, recent scans, activity, quick actions
- Projects CRUD
- Settings: theme, preferred model, default language

### AI Modules (7 engines)
1. Code Review — line-by-line findings (severity, line, root cause, fix)
2. Security Scanner — OWASP issues, hardcoded secrets
3. Bug Detection & Auto-Fix — crash/loop/async/race detection
4. Documentation Generator — README + API docs
5. Test Generator — unit/integration test scaffolds
6. Architecture Assistant — pattern recommendation
7. Performance Optimizer — bottleneck detection
8. Project Generator — prompt → structured plan + code blocks

### Admin Console
- User management (list, role change, suspend/activate)
- Model configs CRUD
- Prompt library CRUD
- Analytics (users, scans, tokens, cost, trends)

## Out of Scope (future roadmap)
- Mobile apps (Flutter/React Native)
- Desktop IDE
- Real-time collaborative editing (live cursors)
- CI/CD pipeline execution (GitHub/GitLab/Bitbucket integration)
- Docker/Kubernetes deployment
- Voice/screenshot/design-to-code
- Marketplace for plugins
- SSO / MFA (basic auth only for MVP)
- Vector databases / RAG
