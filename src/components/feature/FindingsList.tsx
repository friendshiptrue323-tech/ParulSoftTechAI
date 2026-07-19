'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge, SeverityBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface Finding {
  severity?: string;
  category?: string;
  title: string;
  description?: string;
  lineStart?: number;
  lineEnd?: number;
  rootCause?: string;
  suggestedFix?: string;
  explanation?: string;
  status?: string;
  id?: string;
}

export function FindingsList({ findings }: { findings: Finding[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('ALL');

  const filters = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'];
  const filtered = filter === 'ALL' ? findings : findings.filter((f) => (f.severity || '').toUpperCase() === filter);

  // Sort by severity
  const severityOrder: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 };
  const sorted = [...filtered].sort((a, b) => {
    const sa = severityOrder[(a.severity || 'INFO').toUpperCase()] ?? 5;
    const sb = severityOrder[(b.severity || 'INFO').toUpperCase()] ?? 5;
    return sa - sb;
  });

  return (
    <div className="space-y-3">
      {/* Summary bar */}
      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((f) => {
          const count = f === 'ALL' ? findings.length : findings.filter((x) => (x.severity || '').toUpperCase() === f).length;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                filter === f ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted'
              }`}
            >
              {f} {count > 0 && `(${count})`}
            </button>
          );
        })}
      </div>

      {sorted.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-3xl mb-2">✅</p>
          <p className="font-medium">No findings in this category</p>
          <p className="text-sm text-muted-foreground mt-1">The code looks good for this severity level.</p>
        </Card>
      ) : (
        sorted.map((finding, i) => {
          const key = finding.id || `f-${i}`;
          const isOpen = expanded === key;
          return (
            <Card key={key} className="overflow-hidden">
              <button
                onClick={() => setExpanded(isOpen ? null : key)}
                className="w-full p-4 flex items-start gap-3 text-left hover:bg-muted/20 transition"
              >
                <div className="flex-shrink-0 mt-0.5">
                  {(finding.severity || '').toUpperCase() === 'CRITICAL' ? '🔴' :
                  (finding.severity || '').toUpperCase() === 'HIGH' ? '🟠' :
                  (finding.severity || '').toUpperCase() === 'MEDIUM' ? '🟡' :
                  (finding.severity || '').toUpperCase() === 'LOW' ? '🔵' : '⚪'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SeverityBadge severity={finding.severity || 'INFO'} />
                    {finding.category && <Badge variant="default">{finding.category}</Badge>}
                    {finding.lineStart && (
                      <span className="text-xs text-muted-foreground">
                        Line {finding.lineStart}{finding.lineEnd && finding.lineEnd !== finding.lineStart ? `–${finding.lineEnd}` : ''}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold mt-1.5">{finding.title}</p>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{finding.description}</p>
                </div>
                <svg className={`h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-0 border-t border-border/30 space-y-3 animate-fade-in">
                  {finding.rootCause && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Root Cause</p>
                      <p className="text-sm">{finding.rootCause}</p>
                    </div>
                  )}
                  {finding.suggestedFix && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Suggested Fix</p>
                        <CopyButton text={finding.suggestedFix} />
                      </div>
                      <pre className="bg-background/60 rounded-xl p-3 text-sm font-mono overflow-x-auto border border-border/30 whitespace-pre-wrap">
                        {finding.suggestedFix}
                      </pre>
                    </div>
                  )}
                  {finding.explanation && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Explanation</p>
                      <p className="text-sm text-muted-foreground">{finding.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </Button>
  );
}
