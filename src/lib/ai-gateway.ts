/**
 * AI Gateway — OpenAI-compatible client for multi-model AI calls.
 * All AI features go through this module. Uses the Drytis LLM gateway.
 */

const DEFAULT_MODEL = process.env.AI_DEFAULT_MODEL || 'gpt-4o-mini';
const BASE_URL = process.env.OPENAI_BASE_URL || 'https://llm.drytis.ai';
const API_KEY = process.env.OPENAI_API_KEY || '';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiCallOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'text' | 'json_object';
}

export interface AiCallResult {
  content: string;
  model: string;
  tokensUsed: number;
  cost: number;
  durationMs: number;
}

/**
 * Call the AI model via the OpenAI-compatible gateway.
 * Returns the full text response + token/cost metadata.
 */
export async function callAi(
  messages: ChatMessage[],
  options: AiCallOptions = {},
): Promise<AiCallResult> {
  const start = Date.now();
  const model = options.model || DEFAULT_MODEL;

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: options.temperature ?? 0.3,
  };

  if (options.maxTokens) {
    body.max_tokens = options.maxTokens;
  }

  // Request JSON output when explicitly requested
  if (options.responseFormat === 'json_object') {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch(`${BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`AI gateway error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? '';
  const tokensUsed = data.usage?.total_tokens ?? 0;

  // Estimate cost (rough; actual pricing varies by model)
  const promptTokens = data.usage?.prompt_tokens ?? 0;
  const completionTokens = data.usage?.completion_tokens ?? 0;
  const cost = estimateCost(model, promptTokens, completionTokens);

  return {
    content,
    model,
    tokensUsed,
    cost,
    durationMs: Date.now() - start,
  };
}

/**
 * Call AI and parse the response as JSON. Includes fallback parsing
 * for when the model wraps JSON in markdown code blocks.
 */
export async function callAiJson<T = unknown>(
  messages: ChatMessage[],
  options: AiCallOptions = {},
): Promise<{ data: T; meta: AiCallResult }> {
  const result = await callAi(messages, {
    ...options,
    responseFormat: 'json_object',
  });

  const data = parseJsonResponse<T>(result.content);
  return { data, meta: result };
}

/**
 * Robustly parse a JSON response from the AI, handling:
 * - Plain JSON
 * - JSON wrapped in ```json ... ``` blocks
 * - JSON with leading/trailing text
 */
export function parseJsonResponse<T = unknown>(content: string): T {
  const trimmed = content.trim();

  // Try direct parse first
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // continue to fallbacks
  }

  // Try extracting from ```json ... ``` or ``` ... ```
  const codeBlockMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1].trim()) as T;
    } catch {
      // continue
    }
  }

  // Try finding the first { or [ and last } or ]
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  const start = firstBrace === -1 ? firstBracket : firstBracket === -1 ? firstBrace : Math.min(firstBrace, firstBracket);

  if (start !== -1) {
    const lastBrace = trimmed.lastIndexOf('}');
    const lastBracket = trimmed.lastIndexOf(']');
    const end = Math.max(lastBrace, lastBracket);
    if (end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        // continue
      }
    }
  }

  throw new Error('Failed to parse AI response as JSON');
}

/**
 * Rough cost estimation based on known model pricing.
 * Rates are USD per 1,000,000 (1M) tokens — the standard OpenAI/Anthropic
 * pricing unit. Falls back to a small default if model is unknown.
 *
 * Exposed for unit testing.
 */
export function estimateCost(model: string, promptTokens: number, completionTokens: number): number {
  const pricing: Record<string, { input: number; output: number }> = {
    'gpt-4o-mini': { input: 0.15, output: 0.6 },
    'gpt-4o': { input: 2.5, output: 10 },
    'gpt-4-turbo': { input: 10, output: 30 },
    'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
    'claude-3-5-sonnet': { input: 3, output: 15 },
    'claude-3-5-haiku': { input: 0.8, output: 4 },
    'gemini-1.5-flash': { input: 0.075, output: 0.3 },
    'gemini-1.5-pro': { input: 1.25, output: 5 },
    // Drytis LLM gateway models (per-1M-token rates)
    'z-ai/glm-5': { input: 0.5, output: 1.5 },
    'z-ai/glm-4.5': { input: 0.5, output: 1.5 },
  };

  // Sane per-1M fallback for unknown models (was previously $1/$2 per 1K,
  // which inflated costs ~1000x and produced $12+ charges for ~6k-token calls).
  const p = pricing[model] || { input: 0.5, output: 1.5 };
  const cost = (promptTokens / 1_000_000) * p.input + (completionTokens / 1_000_000) * p.output;
  return Math.round(cost * 1_000_000) / 1_000_000; // round to 6 decimals
}

export function getDefaultModel(): string {
  return DEFAULT_MODEL;
}
