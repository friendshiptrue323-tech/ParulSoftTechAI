'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { FindingsList } from '@/components/feature/FindingsList';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';

export default function ReviewPage() {
  const { runScan, loading, error, data, reset } = useAiScan('review');

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🔍 Code Review</h1>
        <p className="text-muted-foreground mt-1">
          Line-by-line analysis: syntax, logic, error handling, complexity, duplicates, standards, and more.
        </p>
      </div>

      {!data && !error && (
        <CodeInput
          onSubmit={(code, lang) => runScan(code, lang)}
          loading={loading}
          title="Submit Code for Review"
          description="Paste any code snippet. The AI will analyze it line-by-line and report issues with severities, root causes, and fixes."
          submitLabel="Run Review"
        />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="font-medium">Analyzing your code line-by-line...</p>
          <p className="text-sm text-muted-foreground mt-1">This usually takes 10-20 seconds.</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Analysis Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">
            ← Try again
          </button>
        </Card>
      )}

      {data && data.findings && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold">Review Results</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{data.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              <ScanMeta model={data.meta?.model} tokens={data.meta?.tokensUsed} cost={data.meta?.cost} />
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">
                ← New Review
              </button>
            </div>
          </div>
          <FindingsList findings={data.findings as any[]} />
        </div>
      )}
    </AppShell>
  );
}

function ScanMeta({ model, tokens, cost }: { model?: string; tokens?: number; cost?: number }) {
  if (!model) return null;
  return (
    <div className="flex items-center gap-1.5">
      {model && <Badge variant="primary">{model}</Badge>}
      {tokens && <Badge variant="default">{tokens.toLocaleString()} tokens</Badge>}
      {cost !== undefined && cost > 0 && <Badge variant="default">${cost.toFixed(4)}</Badge>}
    </div>
  );
}
