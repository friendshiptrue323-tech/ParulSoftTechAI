'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';

interface User {
  id: string; name: string; email: string; role: string; status: string;
  title: string | null; createdAt: string; lastLoginAt: string | null;
  _count: { projects: number; scans: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch('/api/admin/users').then((r) => r.json()).then((data) => setUsers(data.users || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function updateUser(id: string, updates: { role?: string; status?: string }) {
    await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updates) });
    load();
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">👥 User Management</h1>
        <p className="text-muted-foreground mt-1">Manage users, roles, and status.</p>
      </div>

      {loading ? (
        <Card className="p-12 text-center text-muted-foreground">Loading...</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border/30">
                <tr className="text-left text-xs uppercase text-muted-foreground">
                  <th className="p-4">User</th><th className="p-4">Role</th><th className="p-4">Status</th>
                  <th className="p-4">Activity</th><th className="p-4">Last Login</th><th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/20 hover:bg-muted/20">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={user.role === 'ADMIN' ? 'primary' : 'default'}>{user.role}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={user.status === 'ACTIVE' ? 'success' : user.status === 'SUSPENDED' ? 'danger' : 'warning'}>{user.status}</Badge>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {user._count.projects} projects · {user._count.scans} scans
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        {user.role === 'DEVELOPER' ? (
                          <Button variant="ghost" size="sm" onClick={() => updateUser(user.id, { role: 'ADMIN' })}>Make Admin</Button>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => updateUser(user.id, { role: 'DEVELOPER' })}>Make Dev</Button>
                        )}
                        {user.status === 'ACTIVE' ? (
                          <Button variant="ghost" size="sm" onClick={() => updateUser(user.id, { status: 'SUSPENDED' })}>Suspend</Button>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => updateUser(user.id, { status: 'ACTIVE' })}>Activate</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </AppShell>
  );
}
