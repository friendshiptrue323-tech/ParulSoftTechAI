/**
 * Post-processor for AI "generate" scan results.
 *
 * LLMs occasionally produce slightly malformed project plans even with a strict
 * prompt. The two most common defects we've observed from the live gateway:
 *
 *   1. Truncated filenames in the folder tree — `├── package.` / `├── tsconfig.`
 *      instead of `package.json` / `tsconfig.json`.
 *   2. Dropped method names before parentheses in generated starter code —
 *      `NextResponse.({ ... })` instead of `NextResponse.json({ ... })`.
 *
 * This module applies targeted, idempotent repairs to the parsed result before
 * it is persisted or returned to the client. It is intentionally conservative:
 * it only touches patterns we recognize, and never throws on unexpected input.
 */

// Files commonly truncated to a bare name + trailing dot in folder trees
// and deployment prose. Keys are the lowercase bare name; values are the
// full filename.
const TRUNCATED_FILES: Record<string, string> = {
  package: 'package.json',
  tsconfig: 'tsconfig.json',
  'next.config': 'next.config.mjs',
  'tailwind.config': 'tailwind.config.ts',
  'postcss.config': 'postcss.config.mjs',
  'eslint.config': 'eslint.config.mjs',
  prettier: 'prettier.config.mjs',
  vite: 'vite.config.ts',
  vitest: 'vitest.config.ts',
  webpack: 'webpack.config.js',
  babel: 'babel.config.json',
  jest: 'jest.config.js',
  vercel: 'vercel.json',
  'docker-compose': 'docker-compose.yml',
  'components.json': 'components.json',
  '.env.example': '.env.example',
};

// Identifiers known to be followed by `.json(...)` (or similar) in the
// frameworks the generator most often emits. We only repair `Name.(args)`
// for these to avoid touching legitimate code.
const METHOD_REPAIRS: Array<{ ident: RegExp; method: string }> = [
  { ident: /^(NextResponse|Response|res|response)$/, method: 'json' },
  { ident: /^request$/, method: 'json' },
  { ident: /^req$/, method: 'json' },
];

export interface GenerateStarterCode {
  filename?: string;
  language?: string;
  code?: string;
}

export interface GenerateResultInput {
  projectName?: string;
  description?: string;
  techStack?: string[];
  folderStructure?: string;
  databaseSchema?: string;
  apiEndpoints?: unknown;
  starterCode?: GenerateStarterCode[];
  deploymentConfig?: string;
  nextSteps?: string[];
}

/**
 * Repair truncated filenames in free-form text (folder tree OR prose).
 *
 * Matches a known bare name followed by a dot that is itself followed by
 * whitespace, end-of-string, or a non-identifier character — i.e. the dot is
 * NOT the start of an extension. This means:
 *   - `├── package.`            → `├── package.json`      ✓
 *   - `Add a script to package.`→ `Add a script to package.json` ✓
 *   - `package.json`            → unchanged               ✓ (next char is `j`)
 *   - `next.config.mjs`         → unchanged               ✓ (next char is `m`)
 *
 * The bare name must be preceded by a word boundary (start of line, whitespace,
 * or a tree-drawing char) so we don't match inside other identifiers.
 */
export function repairTruncatedFilenames(text: string): string {
  // Build a single alternation of all known bare names, longest first so
  // e.g. `next.config` wins over `config` if both were keys.
  const names = Object.keys(TRUNCATED_FILES).sort((a, b) => b.length - a.length);
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Bare name + dot + (whitespace OR end-of-string OR non-identifier next char)
  const re = new RegExp(`(^|[^\\w./])((?:${escaped.join('|')}))\\.(?=$|\\s|[^A-Za-z0-9_])`, 'g');
  return text.replace(re, (_full, prefix: string, name: string) => {
    const full = TRUNCATED_FILES[name.toLowerCase()];
    return full ? `${prefix}${full}` : `${prefix}${name}.`;
  });
}

/**
 * Repair a single line of generated code: fix `Identifier.(args)` →
 * `Identifier.<method>(args)` for known identifiers.
 *
 * Scans the whole line (not anchored to the start) so it also catches chained
 * receivers like `const x = foo.NextResponse.({...})`. Only identifiers in
 * METHOD_REPAIRS are touched — unknown receivers are left alone so we never
 * guess a method name.
 */
export function repairCodeLine(line: string): string {
  return line.replace(/\b(\w+)\.\(/g, (full, identRaw: string) => {
    for (const { ident, method } of METHOD_REPAIRS) {
      if (ident.test(identRaw)) {
        return `${identRaw}.${method}(`;
      }
    }
    return full;
  });
}

/**
 * Apply all repairs to a parsed generate result. Returns a new object; the
 * input is not mutated. Safe to call multiple times (idempotent).
 */
export function cleanGenerateResult<T extends GenerateResultInput>(result: T): T {
  if (!result || typeof result !== 'object') return result;

  const out: T = { ...result };

  // Repair folder structure (tree lines) and deployment config (prose) —
  // both can contain truncated filenames like `package.` / `tsconfig.`.
  if (typeof out.folderStructure === 'string') {
    out.folderStructure = repairTruncatedFilenames(out.folderStructure);
  }
  if (typeof out.deploymentConfig === 'string') {
    out.deploymentConfig = repairTruncatedFilenames(out.deploymentConfig);
  }

  // Repair starter code
  if (Array.isArray(out.starterCode)) {
    out.starterCode = out.starterCode.map((file) => {
      if (!file || typeof file !== 'object') return file;
      const repairedFile = { ...file };
      // The filename itself can also be truncated (e.g. "package." → "package.json")
      if (typeof repairedFile.filename === 'string') {
        repairedFile.filename = repairTruncatedFilenames(repairedFile.filename);
      }
      if (typeof repairedFile.code === 'string') {
        repairedFile.code = repairedFile.code.split('\n').map(repairCodeLine).join('\n');
      }
      return repairedFile;
    });
  }

  return out;
}
