'use client';

import { useState } from 'react';

interface AiResponse {
  scan?: unknown;
  scanId?: string;
  result?: unknown;
  raw?: string;
  summary?: string;
  findings?: unknown[];
  meta?: { model: string; tokensUsed: number; cost: number; durationMs: number };
}

interface UseAiScanResult {
  runScan: (code: string, language: string) => Promise<AiResponse | null>;
  loading: boolean;
  error: string | null;
  data: AiResponse | null;
  reset: () => void;
}

export function useAiScan(endpoint: string): UseAiScanResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AiResponse | null>(null);

  const runScan = async (input: string, language: string): Promise<AiResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const isGenerate = endpoint === 'generate';
      const body = isGenerate
        ? { description: input }
        : { code: input, language };

      const res = await fetch(`/api/ai/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Analysis failed');
        return null;
      }

      setData(json);
      return json;
    } catch (err) {
      setError((err as Error).message || 'Network error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setData(null);
    setError(null);
  };

  return { runScan, loading, error, data, reset };
}
