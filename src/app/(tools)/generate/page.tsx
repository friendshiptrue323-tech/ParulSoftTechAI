'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';
import { useState } from 'react';

export default function GeneratePage() {
  const { runScan, loading, error, data, reset } = useAiScan('generate');
  const result = data?.result as {
    projectName?: string; description?: string; techStack?: string[];
    folderStructure?: string; databaseSchema?: string;
    apiEndpoints?: Array<{ method: string; path: string; description: string }>;
    starterCode?: Array<{ filename: string; language: string; code: string }>;
    deploymentConfig?: string; nextSteps?: string[];
  } | undefined;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🚀 Project Generator</h1>
        <p className="text-muted-foreground mt-1">
          Describe an app in plain English — get folder structure, schema, APIs, and starter code.
        </p>
      </div>

      {!data && !error && (
        <CodeInput
          onSubmit={(desc) => runScan(desc, '')}
          loading={loading}
          title="Describe Your Project"
          description="Example: 'Create a food delivery app with real-time tracking, payments, and admin dashboard.'"
          submitLabel="Generate Project"
          inputMode="text"
          inputLabel="Project Description"
          placeholder="Describe the app you want to build..."
        />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🚀</div>
          <p className="font-medium">Generating complete project plan...</p>
          <p className="text-sm text-muted-foreground mt-1">This may take 20-40 seconds.</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Generation Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">← Try again</button>
        </Card>
      )}

      {data && result && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold">{result.projectName || 'Generated Project'}</h2>
              {result.description && <p className="text-sm text-muted-foreground mt-0.5">{result.description}</p>}
            </div>
            <div className="flex items-center gap-2">
              {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New</button>
            </div>
          </div>

          {result.techStack && result.techStack.length > 0 && (
            <Card className="p-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tech Stack</h3>
              <div className="flex flex-wrap gap-2">
                {result.techStack.map((t, i) => <Badge key={i} variant="primary">{t}</Badge>)}
              </div>
            </Card>
          )}

          {result.folderStructure && (
            <CodeBlock title="Folder Structure" content={result.folderStructure} language="bash" />
          )}

          {result.databaseSchema && (
            <CodeBlock title="Database Schema" content={result.databaseSchema} language="sql" />
          )}

          {result.apiEndpoints && result.apiEndpoints.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">API Endpoints ({result.apiEndpoints.length})</h3>
              <div className="space-y-2">
                {result.apiEndpoints.map((ep, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                    <Badge variant={ep.method === 'GET' ? 'info' : ep.method === 'POST' ? 'success' : ep.method === 'DELETE' ? 'danger' : 'warning'}>
                      {ep.method}
                    </Badge>
                    <code className="text-sm font-mono">{ep.path}</code>
                    <span className="text-sm text-muted-foreground ml-auto">{ep.description}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.starterCode && result.starterCode.map((file, i) => (
            <CodeBlock key={i} title={file.filename} content={file.code} language={file.language} />
          ))}

          {result.deploymentConfig && (
            <CodeBlock title="Deployment Configuration" content={result.deploymentConfig} language="yaml" />
          )}

          {result.nextSteps && result.nextSteps.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Next Steps</h3>
              <ol className="space-y-2">
                {result.nextSteps.map((step, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}

function CodeBlock({ title, content, language }: { title: string; content: string; language: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        <h3 className="font-semibold font-mono text-sm">{title}</h3>
        <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(content); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
          {copied ? '✓ Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="p-4 text-sm whitespace-pre-wrap font-mono bg-background/30 overflow-x-auto max-h-[500px]"><code>{content}</code></pre>
    </Card>
  );
}
