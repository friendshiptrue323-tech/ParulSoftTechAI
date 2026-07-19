'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { useEffect, useState } from 'react';

interface Settings {
  theme: string; preferredModelId: string | null; defaultLanguage: string; emailNotifications: boolean;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({ theme: 'dark', preferredModelId: null, defaultLanguage: 'typescript', emailNotifications: true });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">⚙️ Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your preferences.</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader><CardTitle>Preferences</CardTitle><CardDescription>Customize your experience</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <Select label="Theme" value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
              options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
            <Select label="Default Language" value={settings.defaultLanguage} onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
              options={[
                { value: 'typescript', label: 'TypeScript' }, { value: 'javascript', label: 'JavaScript' },
                { value: 'python', label: 'Python' }, { value: 'java', label: 'Java' }, { value: 'go', label: 'Go' },
              ]} />
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={settings.emailNotifications} onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                className="h-5 w-5 rounded border-border accent-primary" />
              <span className="text-sm">Email notifications</span>
            </label>
            <Button onClick={() => { setSaving(true); setTimeout(() => { setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000); }, 500); }} disabled={saving}>
              {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Account</CardTitle><CardDescription>Your account information</CardDescription></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Manage your account details from the top-right profile menu.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
