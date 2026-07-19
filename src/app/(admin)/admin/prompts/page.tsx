'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useEffect, useState } from 'react';

interface Prompt {
  id: string; name: string; category: string; promptText: string; isSystem: boolean; createdAt: string;
}

export default function AdminPromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', promptText: '' });

  const load = () => {
    fetch('/api/admin/prompts').then((r) => r.json()).then((data) => setPrompts(data.prompts || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function createPrompt(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/admin/prompts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowForm(false); setForm({ name: '', category: '', promptText: '' }); load();
  }

  async function deletePrompt(id: string) {
    await fetch(`/api/admin/prompts/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">💬 Prompt Library</h1>
          <p className="text-muted-foreground mt-1">Manage AI prompt templates.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ New Prompt'}</Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-6 animate-fade-in">
          <form onSubmit={createPrompt} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required placeholder="review, security..." />
            </div>
            <Textarea label="Prompt Text" value={form.promptText} onChange={(e) => setForm({ ...form, promptText: e.target.value })} required className="min-h-[150px]" />
            <Button type="submit">Create Prompt</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="p-12 text-center text-muted-foreground">Loading...</Card>
      ) : (
        <div className="space-y-3">
          {prompts.map((prompt) => (
            <Card key={prompt.id} className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{prompt.name}</h3>
                    <Badge variant="info">{prompt.category}</Badge>
                    {prompt.isSystem && <Badge variant="primary">System</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Created {new Date(prompt.createdAt).toLocaleDateString()}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deletePrompt(prompt.id)}>Delete</Button>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3 mt-2">{prompt.promptText}</p>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
