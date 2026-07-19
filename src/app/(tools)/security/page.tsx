'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CodeInput } from '@/components/feature/CodeInput';
import { FindingsList } from '@/components/feature/FindingsList';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAiScan } from '@/hooks/useAiScan';

const CONFIG = {
  title: '🛡️ Security Scanner',
  subtitle: 'OWASP Top 10 detection: SQL injection, XSS, CSRF, hardcoded secrets, weak auth, and more.',
  toolTitle: 'Submit Code for Security Scan',
  toolDesc: 'Paste any code and the AI will detect security vulnerabilities with severity, root cause, and fixes.',
  submitLabel: 'Run Security Scan',
};

export default function SecurityPage() {
  const { runScan, loading, error, data, reset } = useAiScan('security');

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">{CONFIG.title}</h1>
        <p className="text-muted-foreground mt-1">{CONFIG.subtitle}</p>
      </div>

      {!data && !error && (
        <CodeInput onSubmit={(code, lang) => runScan(code, lang)} loading={loading} title={CONFIG.toolTitle} description={CONFIG.toolDesc} submitLabel={CONFIG.submitLabel} />
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">🛡️</div>
          <p className="font-medium">Scanning for security vulnerabilities...</p>
          <p className="text-sm text-muted-foreground mt-1">Checking against OWASP Top 10 categories.</p>
        </Card>
      )}

      {error && (
        <Card className="p-6">
          <div className="text-danger font-medium mb-2">⚠ Scan Failed</div>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button onClick={reset} className="mt-4 text-primary hover:underline text-sm font-medium">← Try again</button>
        </Card>
      )}

      {data && data.findings && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold">Security Report</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{data.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              {data.meta?.model && <Badge variant="primary">{data.meta.model}</Badge>}
              <button onClick={reset} className="text-sm text-primary hover:underline font-medium ml-3">← New Scan</button>
            </div>
          </div>
          <FindingsList findings={data.findings as any[]} />
        </div>
      )}
    </AppShell>
  );
}
