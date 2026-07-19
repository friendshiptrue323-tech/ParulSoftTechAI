import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const FEATURES = [
  {
    icon: '🔍',
    title: 'AI Code Review',
    desc: 'Line-by-line analysis with severity, root cause, suggested fixes, and explanations.',
    href: '/review',
  },
  {
    icon: '🛡️',
    title: 'Security Scanner',
    desc: 'OWASP Top 10 detection: SQLi, XSS, CSRF, hardcoded secrets, weak auth.',
    href: '/security',
  },
  {
    icon: '🐛',
    title: 'Bug Detection & Auto-Fix',
    desc: 'Catch crashes, infinite loops, race conditions, async issues before they hit production.',
    href: '/bugfix',
  },
  {
    icon: '📄',
    title: 'Documentation Generator',
    desc: 'READMEs, API docs, and architecture notes generated from your code automatically.',
    href: '/docs',
  },
  {
    icon: '🧪',
    title: 'Test Generator',
    desc: 'Unit, integration, and E2E test scaffolds that cover edge cases and main paths.',
    href: '/tests',
  },
  {
    icon: '🏗️',
    title: 'Architecture Assistant',
    desc: 'Pattern recommendations: Clean Architecture, MVVM, Bloc, Redux, Microservices, DDD.',
    href: '/architecture',
  },
  {
    icon: '⚡',
    title: 'Performance Optimizer',
    desc: 'Bottleneck detection with estimated impact for CPU, memory, queries, and rendering.',
    href: '/performance',
  },
  {
    icon: '🚀',
    title: 'Project Generator',
    desc: 'Describe an app in plain English — get folder structure, schema, APIs, and starter code.',
    href: '/generate',
  },
];

export default function HomePage() {
  return (
    <div className="bg-aurora min-h-screen">
      {/* Nav */}
      <nav className="glass-strong sticky top-0 z-50 border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-lg shadow-primary/30">
              P
            </div>
            <span className="font-bold text-lg tracking-tight">ParulSoftTechAI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="md">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="md">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-muted-foreground mb-8 animate-fade-in">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
          AI-Powered Software Development
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-[1.1]">
          The AI Platform for
          <span className="bg-gradient-to-r from-primary via-accent to-pink-400 bg-clip-text text-transparent">
            {' '}Intelligent Code
          </span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Generate, review, secure, document, test, and deploy applications with autonomous AI assistance —
          from idea to production.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg" className="animate-pulse-glow">
              Start Building Free →
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">View Demo</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[
            { label: 'AI Engines', value: '8' },
            { label: 'Languages', value: '15+' },
            { label: 'Frameworks', value: '20+' },
            { label: 'Findings Types', value: '50+' },
          ].map((s) => (
            <Card key={s.label} className="p-4 text-center">
              <div className="text-3xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">
                {s.value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Everything you need to ship better code</h2>
          <p className="mt-3 text-muted-foreground">AI assists across the entire software development lifecycle.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6 hover:border-primary/40 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <Card className="p-12 text-center bg-gradient-to-br from-primary/10 via-accent/10 to-pink-500/10">
          <h2 className="text-3xl font-bold">Ready to code with AI?</h2>
          <p className="mt-3 text-muted-foreground">Join ParulSoftTechAI and let AI supercharge your development.</p>
          <Link href="/register">
            <Button size="lg" className="mt-6">Create Free Account</Button>
          </Link>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold">
              P
            </div>
            <span>ParulSoftTechAI — Innovating Tomorrow with AI & Software</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 ParulSoftTechAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
