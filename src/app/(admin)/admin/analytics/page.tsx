'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useEffect, useState } from 'react';

interface Analytics {
  totals: { users: number; activeUsers: number; recentUsers: number; scans: number; projects: number; findings: number; openFindings: number };
  costs: { totalTokens: number; totalCost: number; avgDurationMs: number };
  breakdowns: {
    scansByType: Array<{ scanType: string; _count: number }>;
    findingsBySeverity: Array<{ severity: string; _count: number }>;
    dailyScans: Array<{ date: string; count: number; cost: number; tokens: number }>;
  };
}

const TYPE_ICONS: Record<string, string> = { REVIEW: '🔍', SECURITY: '🛡️', BUGFIX: '🐛', DOCS: '📄', TESTS: '🧪', ARCHITECTURE: '🏗️', PERFORMANCE: '⚡', GENERATE: '🚀' };

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics').then((r) => r.json()).then((d) => setData(d)).finally(() => setLoading(false));
  }, []);

  if (loading) return <AppShell><Card className="p-12 text-center text-muted-foreground">Loading analytics...</Card></AppShell>;
  if (!data) return null;

  const maxDaily = Math.max(...data.breakdowns.dailyScans.map((d) => d.count), 1);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">📊 Platform Analytics</h1>
        <p className="text-muted-foreground mt-1">Usage, costs, and trends across the platform.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Users" value={data.totals.users} sublabel={`${data.totals.activeUsers} active · ${data.totals.recentUsers} new (7d)`} icon="👥" />
        <StatCard label="Total Scans" value={data.totals.scans} sublabel={`${data.totals.projects} projects`} icon="🔬" />
        <StatCard label="Total Findings" value={data.totals.findings} sublabel={`${data.totals.openFindings} open`} icon="⚠️" />
        <StatCard label="Total Cost" value={`$${data.costs.totalCost.toFixed(4)}`} sublabel={`${(data.costs.totalTokens / 1000).toFixed(1)}K tokens`} icon="💰" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Scans by type */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Scans by Type</h3>
          <div className="space-y-2">
            {data.breakdowns.scansByType.map((s) => {
              const total = data.breakdowns.scansByType.reduce((a, b) => a + b._count, 0);
              const pct = total > 0 ? (s._count / total) * 100 : 0;
              return (
                <div key={s.scanType} className="flex items-center gap-3">
                  <span className="text-sm w-40">{TYPE_ICONS[s.scanType] || ''} {s.scanType}</span>
                  <div className="flex-1 h-6 bg-muted/30 rounded-lg overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary/60 to-accent/60 rounded-lg flex items-center justify-end px-2" style={{ width: `${Math.max(pct, 5)}%` }}>
                      <span className="text-xs font-medium">{s._count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Findings by severity */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Findings by Severity</h3>
          <div className="space-y-2">
            {data.breakdowns.findingsBySeverity.map((f) => {
              const total = data.breakdowns.findingsBySeverity.reduce((a, b) => a + b._count, 0);
              const pct = total > 0 ? (f._count / total) * 100 : 0;
              const colors: Record<string, string> = { CRITICAL: 'bg-danger', HIGH: 'bg-orange-500', MEDIUM: 'bg-warning', LOW: 'bg-blue-500', INFO: 'bg-muted-foreground' };
              return (
                <div key={f.severity} className="flex items-center gap-3">
                  <span className="text-sm w-24">{f.severity}</span>
                  <div className="flex-1 h-6 bg-muted/30 rounded-lg overflow-hidden">
                    <div className={`h-full ${colors[f.severity] || 'bg-primary'} rounded-lg flex items-center justify-end px-2`} style={{ width: `${Math.max(pct, 5)}%` }}>
                      <span className="text-xs font-medium text-white">{f._count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Daily scan chart */}
      {data.breakdowns.dailyScans.length > 0 && (
        <Card className="p-6 mt-6">
          <h3 className="font-semibold mb-4">Scan Activity (Last 14 Days)</h3>
          <div className="flex items-end gap-1 h-40">
            {data.breakdowns.dailyScans.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                <div className="w-full bg-gradient-to-t from-primary/40 to-accent/60 rounded-t-md transition-all group-hover:from-primary/60 group-hover:to-accent/80"
                  style={{ height: `${(d.count / maxDaily) * 100}%`, minHeight: d.count > 0 ? '4px' : '0' }} />
                <span className="text-[10px] text-muted-foreground">{d.date.slice(5)}</span>
                <div className="absolute -top-8 bg-card border border-border/50 rounded-lg px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-10">
                  {d.count} scans · ${d.cost.toFixed(4)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </AppShell>
  );
}

function StatCard({ label, value, sublabel, icon }: { label: string; value: string | number; sublabel: string; icon: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{sublabel}</p>
    </Card>
  );
}
