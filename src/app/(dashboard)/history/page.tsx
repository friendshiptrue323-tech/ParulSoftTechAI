'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge, SeverityBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Scan {
  id: string; scanType: string; status: string; createdAt: string; title: string | null;
  inputLanguage: string | null; model: string; _count?: { findings: number };
}

const TYPE_ICONS: Record<string, string> = {
  REVIEW: '🔍', SECURITY: '🛡️', BUGFIX: '🐛', DOCS: '📄',
  TESTS: '🧪', ARCHITECTURE: '🏗️', PERFORMANCE: '⚡', GENERATE: '🚀',
};

export default function HistoryPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const router = useRouter();

  useEffect(() => {
    fetch('/api/scans?limit=50')
      .then((r) => r.json())
      .then((data) => setScans(data.scans || []))
      .finally(() => setLoading(false));
  }, []);

  const types = ['ALL', 'REVIEW', 'SECURITY', 'BUGFIX', 'DOCS', 'TESTS', 'ARCHITECTURE', 'PERFORMANCE', 'GENERATE'];
  const filtered = filter === 'ALL' ? scans : scans.filter((s) => s.scanType === filter);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🕘 Scan History</h1>
        <p className="text-muted-foreground mt-1">View all your previous AI scans.</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-4">
        {types.map((t) => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${filter === t ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted'}`}>
            {t === 'ALL' ? 'All' : `${TYPE_ICONS[t] || ''} ${t}`}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="p-12 text-center text-muted-foreground">Loading...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-3xl mb-2">📭</p>
          <p className="font-medium">No scans yet</p>
          <p className="text-sm text-muted-foreground mt-1">Run an AI tool to see your history here.</p>
          <Button onClick={() => router.push('/review')} className="mt-4">Start a Scan</Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((scan) => (
            <Card key={scan.id} className="p-4 flex items-center gap-3 hover:border-primary/30 cursor-pointer transition"
              onClick={() => router.push(`/history/${scan.id}`)}>
              <span className="text-2xl">{TYPE_ICONS[scan.scanType] || '📋'}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{scan.title || `${scan.scanType} scan`}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(scan.createdAt).toLocaleString()} · {scan.model}
                  {scan.inputLanguage && ` · ${scan.inputLanguage}`}
                </p>
              </div>
              {scan._count && scan._count.findings > 0 && (
                <Badge variant="warning">{scan._count.findings} findings</Badge>
              )}
              <Badge variant={scan.status === 'COMPLETED' ? 'success' : scan.status === 'FAILED' ? 'danger' : 'info'}>
                {scan.status}
              </Badge>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
