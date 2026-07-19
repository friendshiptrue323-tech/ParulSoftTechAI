'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';
import { useState } from 'react';

export default function TestsPage() {
  const { runScan, loading, error, data, reset } = useAiScan('tests');
  const result = data?.result as { summary?: string; testFramework?: string; testCode?: string; coverage?: string[] } | undefined;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🧪 Test Generator</h1>
        <p className="text-muted-foreground mt-1">Generate unit and integration tests that cover main paths and edge cases.</p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title="Generate Tests" description="Paste code and the AI will write comprehensive tests for it." submitLabel="Generate Tests" />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🧪</div>
          <p className="font-medium">Generating test suite...</p>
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
            <div>
              <h2 className="text-xl font-bold">Generated Tests</h2>
              {result.summary && <p className="text-sm text-muted-foreground mt-0.5">{result.summary}</p>}
            </div>
            <div className="flex items-center gap-2">
              {result.testFramework && <Badge variant="primary">{result.testFramework}</Badge>}
              {data.meta?.model && <Badge variant="default">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New</button>
            </div>
          </div>

          {result.coverage && result.coverage.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-2">Coverage Areas ({result.coverage.length})</h3>
              <ul className="space-y-1">
                {result.coverage.map((c, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-success">✓</span> {c}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {result.testCode && (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-border/30">
                <h3 className="font-semibold">Test Code</h3>
                <CopyButton text={result.testCode} />
              </div>
              <pre className="p-4 text-sm whitespace-pre-wrap font-mono bg-background/30 overflow-x-auto max-h-[600px]">{result.testCode}</pre>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
      {copied ? '✓ Copied' : 'Copy Code'}
    </Button>
  );
}
