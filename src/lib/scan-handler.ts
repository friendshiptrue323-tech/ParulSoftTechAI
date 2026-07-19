/**
 * Shared AI scan handler — used by all /api/ai/* endpoints.
 * Handles auth, input validation, AI call, persistence, and response.
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma';
import { getSession } from './auth';
import { callAiJson, callAi } from './ai-gateway';
import { buildPrompt, hashInput, type ScanType } from './prompts';
import { ok, badRequest, unauthorized, serverError } from './api-response';
import { rateLimit, cleanupRateLimitBuckets } from './rate-limit';
import { cleanGenerateResult } from './generate-postprocess';
import type { ScanType as PrismaScanType } from '@prisma/client';
import { Prisma } from '@prisma/client';

const SCAN_TYPE_MAP: Record<ScanType, PrismaScanType> = {
  review: 'REVIEW',
  security: 'SECURITY',
  bugfix: 'BUGFIX',
  docs: 'DOCS',
  tests: 'TESTS',
  architecture: 'ARCHITECTURE',
  performance: 'PERFORMANCE',
  generate: 'GENERATE',
};

// Scan types that return finding-based results (saved as ai_findings)
const FINDING_SCAN_TYPES: ScanType[] = ['review', 'security', 'bugfix', 'performance'];

interface ScanRequestBody {
  code?: string;
  description?: string;
  language?: string;
  framework?: string;
  model?: string;
  projectId?: string;
  title?: string;
}

export async function handleAiScan(req: NextRequest, scanType: ScanType) {
  const user = await getSession();
  if (!user) return unauthorized();

  // Rate limit AI calls (15/min per user)
  cleanupRateLimitBuckets();
  const rl = rateLimit(user.id);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait a minute and try again.' },
      { status: 429 },
    );
  }

  let body: ScanRequestBody;
  try {
    body = await req.json();
  } catch {
    return badRequest('Invalid JSON body');
  }

  // For 'generate', the input is a description; otherwise it's code
  const input = scanType === 'generate' ? body.description : body.code;
  if (!input || input.trim().length < 5) {
    return badRequest(
      scanType === 'generate'
        ? 'Description is required (min 5 characters)'
        : 'Code input is required (min 5 characters)',
    );
  }

  // Input length guard
  const MAX_INPUT = 50000;
  if (input.length > MAX_INPUT) {
    return badRequest(`Input too large (max ${MAX_INPUT} characters)`);
  }

  try {
    const messages = buildPrompt(scanType, input, {
      language: body.language,
      framework: body.framework,
    });

    const isFindingScan = FINDING_SCAN_TYPES.includes(scanType);
    const prismaScanType = SCAN_TYPE_MAP[scanType];

    // Create a PENDING scan record
    const scan = await prisma.aiScan.create({
      data: {
        userId: user.id,
        projectId: body.projectId || null,
        scanType: prismaScanType,
        title: body.title || null,
        inputHash: hashInput(input),
        inputExcerpt: input.slice(0, 500),
        inputLanguage: body.language || null,
        resultJson: Prisma.JsonNull,
        model: body.model || 'pending',
        status: 'PROCESSING',
      },
    });

    try {
      if (isFindingScan) {
        // Finding-based scans expect JSON output
        const { data, meta } = await callAiJson(messages, {
          model: body.model,
          responseFormat: 'json_object',
          temperature: 0.2,
        });

        const findings = extractFindings(data, scanType);
        const summary = extractSummary(data, scanType);

        // Update scan record
        const updated = await prisma.aiScan.update({
          where: { id: scan.id },
          data: {
            resultJson: data as Prisma.InputJsonValue,
            model: meta.model,
            tokensUsed: meta.tokensUsed,
            cost: meta.cost,
            durationMs: meta.durationMs,
            status: 'COMPLETED',
          },
        });

        // Persist findings
        if (findings.length > 0) {
          await prisma.aiFinding.createMany({
            data: findings.map((f) => ({
              scanId: scan.id,
              severity: normalizeSeverity(f.severity),
              category: f.category || 'General',
              title: f.title || 'Untitled finding',
              description: f.description || '',
              lineStart: f.lineStart || null,
              lineEnd: f.lineEnd || null,
              rootCause: f.rootCause || null,
              suggestedFix: f.suggestedFix || null,
              explanation: f.explanation || null,
            })),
          });
        }

        // Log activity
        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: `ai.scan.${scanType}`,
            metadataJson: {
              scanId: scan.id,
              findingsCount: findings.length,
              tokens: meta.tokensUsed,
              cost: meta.cost,
            } as Prisma.InputJsonValue,
          },
        });

        const scanWithFindings = await prisma.aiScan.findUnique({
          where: { id: scan.id },
          include: { findings: true },
        });

        return ok({
          scan: scanWithFindings,
          summary,
          findings,
          meta: { model: meta.model, tokensUsed: meta.tokensUsed, cost: meta.cost, durationMs: meta.durationMs },
        });
      } else {
        // Text-based scans (docs, tests, architecture, generate)
        const result = await callAi(messages, {
          model: body.model,
          responseFormat: 'json_object',
          temperature: 0.3,
        });

        const parsed = safeParse(result.content);

        // For 'generate' scans, run the post-processor to repair common LLM
        // defects (truncated filenames, dropped method names in starter code).
        const cleaned =
          scanType === 'generate' && parsed && typeof parsed === 'object'
            ? cleanGenerateResult(parsed as Record<string, unknown>)
            : parsed;

        await prisma.aiScan.update({
          where: { id: scan.id },
          data: {
            resultJson: cleaned ?? (result.content as unknown as Prisma.InputJsonValue),
            model: result.model,
            tokensUsed: result.tokensUsed,
            cost: result.cost,
            durationMs: result.durationMs,
            status: 'COMPLETED',
          },
        });

        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: `ai.scan.${scanType}`,
            metadataJson: {
              scanId: scan.id,
              tokens: result.tokensUsed,
              cost: result.cost,
            } as Prisma.InputJsonValue,
          },
        });

        return ok({
          scanId: scan.id,
          result: cleaned ?? result.content,
          raw: result.content,
          meta: { model: result.model, tokensUsed: result.tokensUsed, cost: result.cost, durationMs: result.durationMs },
        });
      }
    } catch (aiErr) {
      // Mark scan as failed
      await prisma.aiScan.update({
        where: { id: scan.id },
        data: { status: 'FAILED' },
      });
      console.error(`AI scan error (${scanType}):`, aiErr);
      return serverError(`AI analysis failed: ${(aiErr as Error).message}`);
    }
  } catch (err) {
    console.error(`Scan handler error (${scanType}):`, err);
    return serverError();
  }
}

// ===== Helpers =====

function extractFindings(data: any, scanType: ScanType): any[] {
  if (scanType === 'performance') return data.bottlenecks || data.findings || [];
  if (scanType === 'bugfix') return data.bugs || data.findings || [];
  return data.findings || [];
}

function extractSummary(data: any, scanType: ScanType): string {
  return data.summary || data.overview || `AI ${scanType} analysis complete`;
}

function normalizeSeverity(sev: string): 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  const s = (sev || '').toUpperCase();
  if (['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'].includes(s)) {
    return s as 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  }
  if (s.includes('CRIT')) return 'CRITICAL';
  if (s.includes('HIGH')) return 'HIGH';
  if (s.includes('MED')) return 'MEDIUM';
  if (s.includes('LOW')) return 'LOW';
  return 'INFO';
}

function safeParse(content: string): unknown | null {
  try {
    return JSON.parse(content);
  } catch {
    // Try code-block extraction
    const m = content.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (m) {
      try { return JSON.parse(m[1].trim()); } catch { return null; }
    }
    return null;
  }
}
