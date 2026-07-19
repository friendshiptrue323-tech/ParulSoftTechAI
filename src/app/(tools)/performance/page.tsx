'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { FindingsList } from '@/components/feature/FindingsList';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';

export default function PerformancePage() {
  const { runScan, loading, error, data, reset } = useAiScan('performance');
  const result = data?.result as { score?: number; summary?: string; bottlenecks?: any[] } | undefined;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">⚡ Performance Optimizer</h1>
        <p className="text-muted-foreground mt-1">
          Detect CPU/memory bottlenecks, N+1 queries, missing caches, and high-complexity algorithms.
        </p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title="Submit Code for Performance Analysis" description="Paste code and the AI will identify performance bottlenecks with estimated impact." submitLabel="Analyze Performance" />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">⚡</div>
          <p className="font-medium">Analyzing performance characteristics...</p>
          <p className="text-sm text-muted-foreground mt-1">Checking complexity, queries, memory, and caching.</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Analysis Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">← Try again</button>
        </Card>
      )}

      {data && result && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <ScoreCircle score={result.score || 0} />
              <div>
                <h2 className="text-xl font-bold">Performance Report</h2>
                <p className="text-sm text-muted-foreground mt-0.5">{result.summary}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New Analysis</button>
            </div>
          </div>
          <FindingsList findings={result.bottlenecks || data.findings || []} />
        </div>
      )}
    </AppShell>
  );
}

function ScoreCircle({ score }: { score: number }) {
  const color = score >= 80 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-danger';
  const bg = score >= 80 ? 'from-success/20 to-success/5' : score >= 50 ? 'from-warning/20 to-warning/5' : 'from-danger/20 to-danger/5';
  return (
    <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${bg} flex items-center justify-center`}>
      <span className={`text-2xl font-bold ${color}`}>{score}</span>
    </div>
  );
}
