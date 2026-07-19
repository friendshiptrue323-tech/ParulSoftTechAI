/**
 * Prompt builders for all AI scan types.
 * Each builder takes the user's input (code or description) and returns
 * the chat messages to send to the AI gateway.
 */
import type { ChatMessage } from './ai-gateway';

export type ScanType =
  | 'review'
  | 'security'
  | 'bugfix'
  | 'docs'
  | 'tests'
  | 'architecture'
  | 'performance'
  | 'generate';

// ===== Shared types for structured AI output =====

export interface AiFinding {
  severity: 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: string;
  title: string;
  description: string;
  lineStart?: number;
  lineEnd?: number;
  rootCause?: string;
  suggestedFix?: string;
  explanation?: string;
}

export interface FindingResult {
  summary: string;
  findings: AiFinding[];
}

export interface DocResult {
  readme: string;
  apiDocs: string;
  architectureNotes: string;
}

export interface TestResult {
  summary: string;
  testFramework: string;
  testCode: string;
  coverage: string[];
}

export interface ArchitectureResult {
  currentPattern: string;
  assessment: string;
  recommendations: Array<{
    pattern: string;
    reason: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
  }>;
  improvements: string[];
}

export interface PerformanceResult {
  summary: string;
  score: number; // 0-100
  bottlenecks: AiFinding[];
}

export interface BugResult {
  summary: string;
  bugs: AiFinding[];
}

export interface GenerateResult {
  projectName: string;
  description: string;
  techStack: string[];
  folderStructure: string;
  databaseSchema: string;
  apiEndpoints: Array<{ method: string; path: string; description: string }>;
  starterCode: Array<{ filename: string; language: string; code: string }>;
  deploymentConfig: string;
  nextSteps: string[];
}

// ===== Prompt builders =====

function baseSystem(context: string): string {
  return `You are an expert software engineering AI assistant for ParulSoftTechAI, an AI code intelligence platform. ${context}

You analyze code with the depth of a senior engineer. You are precise, practical, and actionable. You always respond with valid JSON when asked for structured output.

CRITICAL RULES:
- Be specific about line numbers when referencing code.
- Provide concrete, copy-pasteable code fixes.
- Explain WHY, not just WHAT.
- Prioritize findings by real-world impact.
- If something is correct and good, don't invent issues.`;
}

export function buildReviewPrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are performing a comprehensive line-by-line code review.'),
    },
    {
      role: 'user',
      content: `Review the following ${language || ''} code line-by-line. Analyze it for:
- Syntax errors and runtime errors
- Logic issues
- Null safety / error handling
- Code complexity and readability
- Duplicate or dead code
- API misuse
- Coding standards violations
- Maintainability concerns
- Documentation coverage

For EACH issue, provide: severity (INFO|LOW|MEDIUM|HIGH|CRITICAL), category, title, description, exact line range (lineStart, lineEnd), root cause, suggested fix (as actual code), and explanation.

Also provide a brief overall summary of the code quality.

Respond as JSON in this exact format:
{
  "summary": "Overall assessment...",
  "findings": [
    {
      "severity": "HIGH",
      "category": "Error Handling",
      "title": "Unhandled null reference",
      "description": "...",
      "lineStart": 42,
      "lineEnd": 42,
      "rootCause": "...",
      "suggestedFix": "const safe = obj?.property ?? defaultValue;",
      "explanation": "..."
    }
  ]
}

If the code is clean with no issues, return an empty findings array with a positive summary.

CODE TO REVIEW:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildSecurityPrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a security expert performing a vulnerability scan. Focus on OWASP Top 10.'),
    },
    {
      role: 'user',
      content: `Perform a thorough security analysis of the following ${language || ''} code. Check for:
- SQL Injection
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- Insecure API calls
- Hardcoded secrets, keys, passwords, tokens
- Weak authentication / authorization
- Insecure dependencies
- Path traversal
- Command injection
- Insecure deserialization
- Token/session mismanagement
- Mass assignment
- Information disclosure

For EACH vulnerability, provide: severity (INFO|LOW|MEDIUM|HIGH|CRITICAL), category (the OWASP class), title, description, line range, root cause, suggested fix (as code), and explanation.

Respond as JSON in this exact format:
{
  "summary": "Security assessment...",
  "findings": [
    {
      "severity": "CRITICAL",
      "category": "SQL Injection",
      "title": "...",
      "description": "...",
      "lineStart": 1,
      "lineEnd": 1,
      "rootCause": "...",
      "suggestedFix": "...",
      "explanation": "..."
    }
  ]
}

CODE TO SCAN:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildBugfixPrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a debugging expert. You find bugs others miss.'),
    },
    {
      role: 'user',
      content: `Analyze the following ${language || ''} code for bugs. Detect:
- Crashes and exceptions
- Infinite loops
- Async/await issues (missing await, unhandled promises)
- Race conditions
- Memory leaks
- State management errors
- API failure handling
- UI rendering issues
- Database errors
- Off-by-one errors
- Null reference exceptions
- Type coercion bugs
- Resource cleanup issues

For EACH bug, provide: severity, category, title, description, line range, root cause, suggested fix (as code), and explanation of why the fix works.

Respond as JSON:
{
  "summary": "...",
  "bugs": [
    {
      "severity": "HIGH",
      "category": "Async Issue",
      "title": "...",
      "description": "...",
      "lineStart": 1,
      "lineEnd": 1,
      "rootCause": "...",
      "suggestedFix": "...",
      "explanation": "..."
    }
  ]
}

CODE TO ANALYZE:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildDocsPrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a technical writer generating comprehensive documentation.'),
    },
    {
      role: 'user',
      content: `Generate comprehensive documentation for the following ${language || ''} code. Include:
1. A README section with overview, features, and usage
2. API documentation (endpoints, parameters, responses — if applicable)
3. Architecture notes explaining the design and data flow

Use Markdown formatting. Be thorough but clear.

Respond as JSON:
{
  "readme": "# Project Name\\n\\n...markdown...",
  "apiDocs": "## API\\n\\n...markdown...",
  "architectureNotes": "## Architecture\\n\\n...markdown..."
}

CODE TO DOCUMENT:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildTestsPrompt(code: string, language?: string, framework?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a test engineer generating comprehensive test suites.'),
    },
    {
      role: 'user',
      content: `Generate comprehensive tests for the following ${language || ''} code${framework ? ` using ${framework}` : ''}.

Cover:
- Main happy paths
- Edge cases (null, empty, boundary values)
- Error cases
- Integration points if applicable

Respond as JSON:
{
  "summary": "Test strategy overview...",
  "testFramework": "${framework || 'detected framework'}",
  "testCode": "...full test code...",
  "coverage": ["function A - happy path", "function A - null input", ...]
}

CODE TO TEST:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildArchitecturePrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a software architect evaluating and recommending architecture patterns.'),
    },
    {
      role: 'user',
      content: `Analyze the architecture of the following ${language || ''} code. 

Assess the current pattern and recommend improvements. Consider: Clean Architecture, MVVM, MVC, MVP, Bloc/Cubit, Riverpod, Redux, Microservices, Event-Driven Design, Domain-Driven Design.

Respond as JSON:
{
  "currentPattern": "What pattern (if any) the code currently follows",
  "assessment": "Detailed assessment of the current architecture...",
  "recommendations": [
    {
      "pattern": "Clean Architecture",
      "reason": "Why this would help...",
      "priority": "HIGH"
    }
  ],
  "improvements": ["Specific actionable improvement 1", "Specific actionable improvement 2"]
}

CODE TO ANALYZE:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildPerformancePrompt(code: string, language?: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are a performance optimization expert.'),
    },
    {
      role: 'user',
      content: `Analyze the following ${language || ''} code for performance issues. Check:
- CPU-intensive operations
- Memory usage and leaks
- Unnecessary network calls
- N+1 database queries
- Missing indexes / inefficient queries
- Inefficient algorithms (high time/space complexity)
- Unnecessary re-renders (frontend)
- Bundle size concerns
- Missing caching opportunities
- Blocking operations

Provide a performance score (0-100) and list bottlenecks.

Respond as JSON:
{
  "summary": "Performance overview...",
  "score": 75,
  "bottlenecks": [
    {
      "severity": "HIGH",
      "category": "Database",
      "title": "N+1 query pattern",
      "description": "...",
      "lineStart": 1,
      "lineEnd": 1,
      "rootCause": "...",
      "suggestedFix": "...",
      "explanation": "Estimated 50% improvement in query time"
    }
  ]
}

CODE TO ANALYZE:
\`\`\`${language || ''}
${code}
\`\`\``,
    },
  ];
}

export function buildGeneratePrompt(description: string): ChatMessage[] {
  return [
    {
      role: 'system',
      content: baseSystem('You are generating a complete project plan from a natural language description.'),
    },
    {
      role: 'user',
      content: `A developer wants to build the following application. Generate a complete project plan.

DESCRIPTION:
${description}

Generate:
1. A project name
2. A description of what will be built
3. Recommended tech stack (languages, frameworks, database, deployment)
4. Complete folder structure
5. Database schema (as SQL or Prisma schema)
6. API endpoints (method, path, description)
7. 2-3 starter code files (real, runnable code)
8. Deployment configuration
9. Next steps for the developer

STRICT FORMATTING RULES (violations break the user's tool — follow exactly):
- Every filename in "folderStructure" MUST include its full extension.
  Examples: \`package.json\`, \`tsconfig.json\`, \`next.config.mjs\`, \`tailwind.config.ts\`.
  NEVER write a bare name with a trailing dot such as "package." or "tsconfig.".
- Every entry in "starterCode" MUST be complete, syntactically valid, runnable code.
- NEVER drop a method name before its parentheses. Always write the full call:
  - CORRECT: \`NextResponse.json({ ... }, { status: 201 })\`
  - WRONG:   \`NextResponse.({ ... }, { status: 201 })\`
  - CORRECT: \`const body = await request.json()\`
  - WRONG:   \`const body = await request.()\`
- Do not truncate any string. If a code file is long, still emit it in full.
- All JSON strings MUST be properly escaped (\\n for newlines, \\" for quotes).

Respond as JSON:
{
  "projectName": "...",
  "description": "...",
  "techStack": ["Next.js", "Prisma", "..."],
  "folderStructure": "tree-style structure",
  "databaseSchema": "sql or prisma schema",
  "apiEndpoints": [
    {"method": "GET", "path": "/api/users", "description": "List users"}
  ],
  "starterCode": [
    {"filename": "src/index.ts", "language": "typescript", "code": "..."}
  ],
  "deploymentConfig": "...",
  "nextSteps": ["step 1", "step 2"]
}`,
    },
  ];
}

// ===== Dispatcher =====

export function buildPrompt(scanType: ScanType, input: string, opts?: { language?: string; framework?: string }): ChatMessage[] {
  switch (scanType) {
    case 'review': return buildReviewPrompt(input, opts?.language);
    case 'security': return buildSecurityPrompt(input, opts?.language);
    case 'bugfix': return buildBugfixPrompt(input, opts?.language);
    case 'docs': return buildDocsPrompt(input, opts?.language);
    case 'tests': return buildTestsPrompt(input, opts?.language, opts?.framework);
    case 'architecture': return buildArchitecturePrompt(input, opts?.language);
    case 'performance': return buildPerformancePrompt(input, opts?.language);
    case 'generate': return buildGeneratePrompt(input);
    default: throw new Error(`Unknown scan type: ${scanType}`);
  }
}

// ===== Input hashing for dedup/cache =====

export function hashInput(input: string): string {
  // Simple non-crypto hash for dedup display
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}
