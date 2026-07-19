'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { FindingsList } from '@/components/feature/FindingsList';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';

export default function BugfixPage() {
  const { runScan, loading, error, data, reset } = useAiScan('bugfix');

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🐛 Bug Detection & Auto-Fix</h1>
        <p className="text-muted-foreground mt-1">
          Detect crashes, infinite loops, async issues, race conditions, memory leaks, and state errors.
        </p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title="Submit Code for Bug Analysis" description="Paste code and the AI will find bugs and propose fixes with explanations." submitLabel="Detect Bugs" />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🐛</div>
          <p className="font-medium">Detecting bugs and issues...</p>
          <p className="text-sm text-muted-foreground mt-1">Checking for async issues, races, leaks, and more.</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Analysis Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">← Try again</button>
        </Card>
      )}

      {data && data.findings && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold">Bug Report</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{data.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New Analysis</button>
            </div>
          </div>
          <FindingsList findings={data.findings as any[]} />
        </div>
      )}
    </AppShell>
  );
}
