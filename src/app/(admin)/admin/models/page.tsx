'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useEffect, useState } from 'react';

interface Model {
  id: string; provider: string; modelName: string; displayName: string; isActive: boolean;
  contextWindow: number; costPer1kInput: number; costPer1kOutput: number;
}

export default function AdminModelsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch('/api/admin/models').then((r) => r.json()).then((data) => setModels(data.models || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function toggleModel(id: string, isActive: boolean) {
    await fetch(`/api/admin/models/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !isActive }) });
    load();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">🤖 AI Models</h1>
        <p className="text-muted-foreground mt-1">Configure available AI models for the platform.</p>
      </div>

      {loading ? (
        <Card className="p-12 text-center text-muted-foreground">Loading...</Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {models.map((model) => (
            <Card key={model.id} className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{model.displayName}</h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">{model.modelName}</p>
                </div>
                <Badge variant={model.isActive ? 'success' : 'default'}>{model.isActive ? 'Active' : 'Disabled'}</Badge>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-muted-foreground">Provider: <span className="text-foreground font-medium">{model.provider}</span></p>
                <p className="text-muted-foreground">Context: <span className="text-foreground font-medium">{(model.contextWindow / 1000).toFixed(0)}K tokens</span></p>
                <p className="text-muted-foreground">Cost: <span className="text-foreground font-medium">${model.costPer1kInput}/1K in · ${model.costPer1kOutput}/1K out</span></p>
              </div>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => toggleModel(model.id, model.isActive)}>
                {model.isActive ? 'Disable' : 'Enable'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
