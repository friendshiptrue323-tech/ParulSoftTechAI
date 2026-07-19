'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';

export default function ArchitecturePage() {
  const { runScan, loading, error, data, reset } = useAiScan('architecture');
  const result = data?.result as {
    currentPattern?: string; assessment?: string;
    recommendations?: Array<{ pattern: string; reason: string; priority: string }>;
    improvements?: string[];
  } | undefined;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🏗️ Architecture Assistant</h1>
        <p className="text-muted-foreground mt-1">Evaluate your architecture and get pattern recommendations.</p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title="Analyze Architecture" description="Paste code and the AI will assess the architecture and recommend patterns." submitLabel="Analyze Architecture" />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🏗️</div>
          <p className="font-medium">Analyzing architecture...</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">← Try again</button>
        </Card>
      )}

      {data && result && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-xl font-bold">Architecture Analysis</h2>
            <div className="flex items-center gap-2">
              {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New</button>
            </div>
          </div>

          {result.currentPattern && (
            <Card className="p-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">Current Pattern</h3>
              <p className="text-lg font-medium">{result.currentPattern}</p>
            </Card>
          )}

          {result.assessment && (
            <Card className="p-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Assessment</h3>
              <p className="text-sm leading-relaxed">{result.assessment}</p>
            </Card>
          )}

          {result.recommendations && result.recommendations.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Recommended Patterns</h3>
              {result.recommendations.map((rec, i) => (
                <Card key={i} className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold">{rec.pattern}</span>
                    <Badge variant={rec.priority === 'HIGH' ? 'danger' : rec.priority === 'MEDIUM' ? 'warning' : 'info'}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{rec.reason}</p>
                </Card>
              ))}
            </div>
          )}

          {result.improvements && result.improvements.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold mb-2">Actionable Improvements</h3>
              <ul className="space-y-2">
                {result.improvements.map((imp, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="text-primary font-bold">{i + 1}.</span> {imp}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
