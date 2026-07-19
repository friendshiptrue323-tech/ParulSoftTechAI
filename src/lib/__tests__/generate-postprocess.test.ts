import { describe, it, expect } from 'vitest';
import {
  cleanGenerateResult,
  repairTruncatedFilenames,
  repairCodeLine,
} from '../generate-postprocess';

describe('generate-postprocess', () => {
  describe('repairTruncatedFilenames (folder tree + prose)', () => {
    it('repairs package. → package.json in a tree line', () => {
      expect(repairTruncatedFilenames('├── package.')).toBe('├── package.json');
    });

    it('repairs tsconfig. → tsconfig.json in a tree line', () => {
      expect(repairTruncatedFilenames('└── tsconfig.')).toBe('└── tsconfig.json');
    });

    it('repairs next.config. → next.config.mjs', () => {
      expect(repairTruncatedFilenames('├── next.config.')).toBe('├── next.config.mjs');
    });

    it('repairs vercel. → vercel.json (reviewer-flagged gap)', () => {
      expect(repairTruncatedFilenames('└── vercel.')).toBe('└── vercel.json');
    });

    it('repairs lines with intermediate tree characters', () => {
      expect(repairTruncatedFilenames('│   ├── package.')).toBe('│   ├── package.json');
    });

    it('repairs truncated names inside deployment prose (tester-flagged gap)', () => {
      expect(
        repairTruncatedFilenames('Add a postinstall script to package. so Prisma generates.'),
      ).toBe('Add a postinstall script to package.json so Prisma generates.');
    });

    it('leaves already-complete filenames untouched', () => {
      expect(repairTruncatedFilenames('├── package.json')).toBe('├── package.json');
      expect(repairTruncatedFilenames('└── README.md')).toBe('└── README.md');
      expect(repairTruncatedFilenames('├── src/')).toBe('├── src/');
    });

    it('does not treat a real extension boundary as truncation', () => {
      // `next.config.mjs` is a complete filename — the `.` after `next.config`
      // is followed by `mjs`, so it must NOT be repaired.
      expect(repairTruncatedFilenames('├── next.config.mjs')).toBe('├── next.config.mjs');
      expect(repairTruncatedFilenames('open package.json')).toBe('open package.json');
    });

    it('leaves non-truncated text untouched', () => {
      expect(repairTruncatedFilenames('A normal sentence.')).toBe('A normal sentence.');
    });
  });

  describe('repairCodeLine', () => {
    it('repairs NextResponse.(...) → NextResponse.json(...)', () => {
      expect(repairCodeLine('  return NextResponse.(post, { status: 201 });')).toBe(
        '  return NextResponse.json(post, { status: 201 });',
      );
    });

    it('repairs await request.() → await request.json()', () => {
      expect(repairCodeLine('  const body = await request.();')).toBe(
        '  const body = await request.json();',
      );
    });

    it('repairs chained receiver: const x = foo.NextResponse.(', () => {
      expect(repairCodeLine('const x = foo.NextResponse.({ ok: true });')).toBe(
        'const x = foo.NextResponse.json({ ok: true });',
      );
    });

    it('does NOT touch legitimate dotted chains ending in a real method', () => {
      expect(repairCodeLine('const x = obj.property.method();')).toBe(
        'const x = obj.property.method();',
      );
    });

    it('does NOT touch an unknown identifier before the broken pattern', () => {
      // `foo` is not in the known list → leave it alone (don't guess).
      expect(repairCodeLine('const x = foo.(arg);')).toBe('const x = foo.(arg);');
    });

    it('does NOT touch a bare trailing dot (no parens)', () => {
      expect(repairCodeLine('const x = obj.')).toBe('const x = obj.');
    });
  });

  describe('cleanGenerateResult', () => {
    it('repairs folderStructure, deploymentConfig, and starterCode together', () => {
      const input = {
        projectName: 'TaskFlow',
        folderStructure:
          'taskflow/\n├── package.\n├── tsconfig.\n└── src/',
        deploymentConfig:
          'Add a postinstall hook to package. so Prisma generates on install.',
        starterCode: [
          {
            filename: 'app/route.ts',
            language: 'typescript',
            code: 'return NextResponse.(todos);\nconst body = await request.();',
          },
        ],
      };

      const out = cleanGenerateResult(input);

      expect(out.folderStructure).toBe(
        'taskflow/\n├── package.json\n├── tsconfig.json\n└── src/',
      );
      expect(out.deploymentConfig).toBe(
        'Add a postinstall hook to package.json so Prisma generates on install.',
      );
      expect(out.starterCode?.[0].code).toBe(
        'return NextResponse.json(todos);\nconst body = await request.json();',
      );
    });

    it('is idempotent — applying twice yields the same output', () => {
      const input = {
        folderStructure: '├── package.\n├── tsconfig.\n└── vercel.',
        deploymentConfig: 'Edit package. and tsconfig.',
        starterCode: [{ filename: 'a.ts', code: 'return NextResponse.(x);' }],
      };
      const once = cleanGenerateResult(input);
      const twice = cleanGenerateResult(once);
      expect(twice).toEqual(once);
    });

    it('leaves already-clean input unchanged', () => {
      const clean = {
        projectName: 'Clean',
        folderStructure: '├── package.json\n└── src/',
        deploymentConfig: 'Edit package.json and tsconfig.json.',
        starterCode: [{ filename: 'a.ts', code: 'return NextResponse.json(x);' }],
      };
      expect(cleanGenerateResult(clean)).toEqual(clean);
    });

    it('does not throw on missing optional fields', () => {
      expect(() => cleanGenerateResult({})).not.toThrow();
      expect(() =>
        cleanGenerateResult({ starterCode: null } as unknown as Record<string, unknown>),
      ).not.toThrow();
      expect(() =>
        cleanGenerateResult({ folderStructure: null } as unknown as Record<string, unknown>),
      ).not.toThrow();
    });

    it('does not throw on a starterCode entry without code', () => {
      const input = { starterCode: [{ filename: 'a.ts' }] };
      const out = cleanGenerateResult(
        input as unknown as { starterCode: Array<{ filename: string }> },
      );
      expect(out.starterCode).toEqual([{ filename: 'a.ts' }]);
    });

    it('also repairs truncated starterCode filenames (tester-flagged)', () => {
      const input = {
        starterCode: [{ filename: 'package.', code: '{}' }],
      };
      const out = cleanGenerateResult(input as never);
      expect(out.starterCode?.[0].filename).toBe('package.json');
    });

    it('preserves unrelated fields (techStack, apiEndpoints, nextSteps)', () => {
      const input = {
        projectName: 'X',
        techStack: ['Next.js', 'Prisma'],
        apiEndpoints: [{ method: 'GET', path: '/a' }],
        nextSteps: ['one', 'two'],
        deploymentConfig: 'deploy me',
      };
      const out = cleanGenerateResult(input);
      expect(out.techStack).toEqual(['Next.js', 'Prisma']);
      expect(out.apiEndpoints).toEqual([{ method: 'GET', path: '/a' }]);
      expect(out.nextSteps).toEqual(['one', 'two']);
      expect(out.deploymentConfig).toBe('deploy me');
    });
  });
});
