'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';
import { useState } from 'react';

export default function DocsPage() {
  const { runScan, loading, error, data, reset } = useAiScan('docs');
  const result = data?.result as { readme?: string; apiDocs?: string; architectureNotes?: string } | undefined;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">📄 Documentation Generator</h1>
        <p className="text-muted-foreground mt-1">Generate README, API docs, and architecture notes from your code.</p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title="Generate Documentation" description="Paste code and the AI will generate comprehensive Markdown documentation." submitLabel="Generate Docs" />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">📄</div>
          <p className="font-medium">Generating documentation...</p>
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
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Generated Documentation</h2>
            <button onClick={reset} className="text-sm text-primary hover:underline font-medium">← New</button>
          </div>
          {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
          <DocSection title="README" icon="📘" content={result.readme} />
          <DocSection title="API Documentation" icon="🔌" content={result.apiDocs} />
          <DocSection title="Architecture Notes" icon="🏗️" content={result.architectureNotes} />
        </div>
      )}
    </AppShell>
  );
}

function DocSection({ title, icon, content }: { title: string; icon: string; content?: string }) {
  const [copied, setCopied] = useState(false);
  if (!content) return null;
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <h3 className="font-semibold flex items-center gap-2"><span>{icon}</span> {title}</h3>
        <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(content); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
          {copied ? '✓ Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="p-4 text-sm whitespace-pre-wrap font-mono bg-background/30 overflow-x-auto">{content}</pre>
    </Card>
  );
}
