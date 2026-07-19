'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SeverityBadge } from '@/components/ui/Badge';

interface DashboardData {
  stats: { projects: number; scans: number; openFindings: number; tokensUsed: number };
  recentScans: Array<{ id: string; scanType: string; status: string; createdAt: string; title: string | null; _count?: { findings: number } }>;
}

const TYPE_ICONS: Record<string, string> = { REVIEW: '🔍', SECURITY: '🛡️', BUGFIX: '🐛', DOCS: '📄', TESTS: '🧪', ARCHITECTURE: '🏗️', PERFORMANCE: '⚡', GENERATE: '🚀' };

const QUICK_ACTIONS = [
  { label: 'Code Review', href: '/review', icon: '🔍', desc: 'Analyze code line-by-line' },
  { label: 'Security Scan', href: '/security', icon: '🛡️', desc: 'Find vulnerabilities' },
  { label: 'Generate Project', href: '/generate', icon: '🚀', desc: 'Scaffold a new app' },
  { label: 'Write Tests', href: '/tests', icon: '🧪', desc: 'Auto-generate test suites' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/scans?limit=5').then((r) => r.json()),
      fetch('/api/projects?limit=100').then((r) => r.json()),
    ]).then(([scansData, projectsData]) => {
      const scans = scansData.scans || [];
      const projects = projectsData.projects || [];
      setData({
        stats: {
          projects: projects.length,
          scans: scans.length,
          openFindings: scans.reduce((a: number, s: any) => a + (s._count?.findings || 0), 0),
          tokensUsed: 0,
        },
        recentScans: scans,
      });
    });
  }, []);

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to ParulSoftTechAI. Pick a tool to get started.</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {QUICK_ACTIONS.map((a) => (
          <button key={a.href} onClick={() => router.push(a.href)}>
            <Card className="p-5 hover:border-primary/40 hover:-translate-y-0.5 transition-all cursor-pointer h-full text-left">
              <div className="text-3xl mb-3">{a.icon}</div>
              <h3 className="font-semibold mb-1">{a.label}</h3>
              <p className="text-xs text-muted-foreground">{a.desc}</p>
            </Card>
          </button>
        ))}
      </div>

      {/* Stats */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatBox label="Projects" value={data.stats.projects} icon="📁" />
          <StatBox label="Recent Scans" value={data.recentScans.length} icon="🔬" />
          <StatBox label="Total Findings" value={data.stats.openFindings} icon="⚠️" />
          <StatBox label="All AI Tools" value={8} icon="🤖" />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Scans */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div><CardTitle>Recent Scans</CardTitle><CardDescription>Your latest AI analyses</CardDescription></div>
            <Button variant="ghost" size="sm" onClick={() => router.push('/history')}>View All →</Button>
          </CardHeader>
          <CardContent>
            {!data || data.recentScans.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground mb-3">No scans yet. Try one!</p>
                <Button onClick={() => router.push('/review')} size="sm">Run Code Review</Button>
              </div>
            ) : (
              <div className="space-y-2">
                {data.recentScans.map((scan) => (
                  <div key={scan.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/history`)}>
                    <span className="text-lg">{TYPE_ICONS[scan.scanType] || '📋'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{scan.title || `${scan.scanType} scan`}</p>
                      <p className="text-xs text-muted-foreground">{new Date(scan.createdAt).toLocaleString()}</p>
                    </div>
                    {scan._count && scan._count.findings > 0 && <Badge variant="warning">{scan._count.findings}</Badge>}
                    <Badge variant={scan.status === 'COMPLETED' ? 'success' : scan.status === 'FAILED' ? 'danger' : 'info'}>{scan.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Engines */}
        <Card>
          <CardHeader><CardTitle>AI Engines</CardTitle><CardDescription>Eight intelligent code analysis tools</CardDescription></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Code Review', href: '/review', icon: '🔍' },
                { label: 'Security', href: '/security', icon: '🛡️' },
                { label: 'Bug Detection', href: '/bugfix', icon: '🐛' },
                { label: 'Documentation', href: '/docs', icon: '📄' },
                { label: 'Test Generator', href: '/tests', icon: '🧪' },
                { label: 'Architecture', href: '/architecture', icon: '🏗️' },
                { label: 'Performance', href: '/performance', icon: '⚡' },
                { label: 'Project Generator', href: '/generate', icon: '🚀' },
              ].map((t) => (
                <button key={t.href} onClick={() => router.push(t.href)} className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/30 hover:bg-muted/60 text-sm font-medium transition text-left">
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function StatBox({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </Card>
  );
}
