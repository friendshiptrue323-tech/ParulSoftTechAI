'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';

interface NavItem {
  label: string;
  href: string;
  icon: string;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: '🏠', group: 'Overview' },
  { label: 'Projects', href: '/projects', icon: '📁', group: 'Overview' },
  { label: 'Scan History', href: '/history', icon: '🕘', group: 'Overview' },
  { label: 'Code Review', href: '/review', icon: '🔍', group: 'AI Tools' },
  { label: 'Security Scanner', href: '/security', icon: '🛡️', group: 'AI Tools' },
  { label: 'Bug Detection', href: '/bugfix', icon: '🐛', group: 'AI Tools' },
  { label: 'Documentation', href: '/docs', icon: '📄', group: 'AI Tools' },
  { label: 'Test Generator', href: '/tests', icon: '🧪', group: 'AI Tools' },
  { label: 'Architecture', href: '/architecture', icon: '🏗️', group: 'AI Tools' },
  { label: 'Performance', href: '/performance', icon: '⚡', group: 'AI Tools' },
  { label: 'Project Generator', href: '/generate', icon: '🚀', group: 'AI Tools' },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'User Management', href: '/admin/users', icon: '👥', group: 'Admin' },
  { label: 'AI Models', href: '/admin/models', icon: '🤖', group: 'Admin' },
  { label: 'Prompt Library', href: '/admin/prompts', icon: '💬', group: 'Admin' },
  { label: 'Analytics', href: '/admin/analytics', icon: '📊', group: 'Admin' },
];

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: string;
  title?: string | null;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
        else router.push('/login');
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const allItems = user.role === 'ADMIN' ? [...NAV_ITEMS, ...ADMIN_ITEMS] : NAV_ITEMS;
  const groups = [...new Set(allItems.map((i) => i.group))];

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 glass-strong border-r border-border/30 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center gap-2.5 h-16 px-5 border-b border-border/30">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="font-bold tracking-tight hidden sm:block">ParulSoftTechAI</span>
          </Link>
        </div>

        <nav className="overflow-y-auto h-[calc(100%-4rem)] py-4 px-3">
          {groups.map((group) => (
            <div key={group} className="mb-5">
              <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                {group}
              </p>
              {allItems
                .filter((i) => i.group === group)
                .map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all mb-0.5 ${
                        active
                          ? 'bg-primary/15 text-primary'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      {item.label}
                    </Link>
                  );
                })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 glass-strong border-b border-border/30 h-16 flex items-center justify-between px-4 sm:px-6">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-muted/50"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-3 ml-auto">
            {user.role === 'ADMIN' && <Badge variant="primary">Admin</Badge>}
            <Link href="/settings">
              <div className="flex items-center gap-2.5 cursor-pointer hover:bg-muted/40 px-2 py-1.5 rounded-lg transition">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
                </div>
              </div>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
