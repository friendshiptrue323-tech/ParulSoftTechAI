import { describe, it, expect } from 'vitest';
import { parseJsonResponse, estimateCost } from '../ai-gateway';
import { buildReviewPrompt, buildSecurityPrompt, buildGeneratePrompt, hashInput } from '../prompts';

describe('ai-gateway', () => {
  describe('parseJsonResponse', () => {
    it('parses plain JSON', () => {
      const result = parseJsonResponse('{"key": "value"}');
      expect(result).toEqual({ key: 'value' });
    });

    it('parses JSON wrapped in ```json code blocks', () => {
      const input = 'Here is the result:\n```json\n{"findings": []}\n```\nDone.';
      const result = parseJsonResponse<{ findings: unknown[] }>(input);
      expect(result.findings).toEqual([]);
    });

    it('parses JSON wrapped in plain code blocks', () => {
      const input = '```\n{"summary": "ok"}\n```';
      const result = parseJsonResponse<{ summary: string }>(input);
      expect(result.summary).toBe('ok');
    });

    it('parses JSON with leading/trailing text (brace extraction)', () => {
      const input = 'The analysis result:\n{"severity": "HIGH", "title": "Bug"}\nThat is all.';
      const result = parseJsonResponse<{ severity: string; title: string }>(input);
      expect(result.severity).toBe('HIGH');
      expect(result.title).toBe('Bug');
    });

    it('throws on completely invalid input', () => {
      expect(() => parseJsonResponse('not json at all')).toThrow();
    });
  });
});

describe('prompts', () => {
  describe('buildReviewPrompt', () => {
    it('includes the code in the user message', () => {
      const messages = buildReviewPrompt('const x = 1;', 'typescript');
      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe('system');
      expect(messages[1].role).toBe('user');
      expect(messages[1].content).toContain('const x = 1;');
    });

    it('includes the language hint', () => {
      const messages = buildReviewPrompt('print("hi")', 'python');
      expect(messages[1].content).toContain('python');
    });

    it('requests JSON output format', () => {
      const messages = buildReviewPrompt('code', 'javascript');
      expect(messages[1].content).toContain('"findings"');
      expect(messages[1].content).toContain('"severity"');
    });
  });

  describe('buildSecurityPrompt', () => {
    it('mentions OWASP categories', () => {
      const messages = buildSecurityPrompt('code', 'javascript');
      expect(messages[1].content).toContain('OWASP');
      expect(messages[1].content).toContain('SQL Injection');
      expect(messages[1].content).toContain('XSS');
    });
  });

  describe('buildGeneratePrompt', () => {
    it('includes the project description', () => {
      const messages = buildGeneratePrompt('Build a todo app with React');
      expect(messages[1].content).toContain('Build a todo app with React');
      expect(messages[1].content).toContain('projectName');
      expect(messages[1].content).toContain('techStack');
      expect(messages[1].content).toContain('databaseSchema');
    });

    it('forbids truncated filenames and dropped method names', () => {
      const messages = buildGeneratePrompt('Build an app');
      const content = messages[1].content;
      // The strict formatting rules section must be present.
      expect(content).toContain('STRICT FORMATTING RULES');
      // It must explicitly call out the broken patterns to avoid.
      expect(content).toContain('package.json');
      expect(content).toContain('NextResponse.json');
      expect(content).toMatch(/NEVER write a bare name/i);
    });
  });

  describe('hashInput', () => {
    it('produces a hex string', () => {
      const hash = hashInput('some code');
      expect(hash).toMatch(/^[0-9a-f]+$/);
    });

    it('produces the same hash for the same input', () => {
      expect(hashInput('same')).toBe(hashInput('same'));
    });

    it('produces different hashes for different input', () => {
      expect(hashInput('a')).not.toBe(hashInput('b'));
    });
  });
});

describe('estimateCost', () => {
  it('charges per 1M tokens, not per 1K (gpt-4o-mini)', () => {
    // gpt-4o-mini input rate is $0.15 per 1M → 1000 prompt tokens = $0.00015
    const cost = estimateCost('gpt-4o-mini', 1000, 0);
    // Must be the per-1M figure, not the old per-1K figure ($0.15).
    expect(cost).toBeCloseTo(0.00015, 6);
    expect(cost).toBeLessThan(0.001);
  });

  it('combines input and output at per-1M rates', () => {
    // gpt-4o: input $2.5/1M, output $10/1M
    // 1M input + 1M output = $2.5 + $10 = $12.5
    const cost = estimateCost('gpt-4o', 1_000_000, 1_000_000);
    expect(cost).toBeCloseTo(12.5, 6);
  });

  it('uses the configured rate for the gateway model z-ai/glm-5', () => {
    // Configured: input $0.5/1M, output $1.5/1M → 1M input = $0.5
    const cost = estimateCost('z-ai/glm-5', 1_000_000, 0);
    expect(cost).toBeCloseTo(0.5, 6);
  });

  it('returns a sane (< $1/1M) fallback for unknown models', () => {
    // Regression: previously the fallback was $1 input / $2 output PER 1K,
    // inflating a 6000-token call to ~$12. The new fallback must be per-1M
    // and total well under $1 for typical requests.
    const cost6k = estimateCost('some-unknown-model', 6000, 0);
    expect(cost6k).toBeLessThan(0.01);

    const cost1M = estimateCost('some-unknown-model', 1_000_000, 0);
    expect(cost1M).toBeLessThan(1);
  });

  it('keeps a realistic ~6k-token generate call under $0.01', () => {
    // Regression guard for the bug that reported $13 for 6.7k tokens.
    const cost = estimateCost('z-ai/glm-5', 5000, 1700);
    expect(cost).toBeLessThan(0.01);
  });
});
