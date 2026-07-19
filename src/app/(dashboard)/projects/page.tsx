'use client';

import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Project {
  id: string; name: string; description: string | null;
  language: string | null; framework: string | null; createdAt: string;
  _count?: { scans: number };
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', language: '', framework: '' });
  const router = useRouter();

  const load = () => {
    fetch('/api/projects').then((r) => r.json()).then((data) => setProjects(data.projects || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/projects', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProject),
    });
    if (res.ok) {
      setShowCreate(false);
      setNewProject({ name: '', description: '', language: '', framework: '' });
      load();
    }
  }

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📁 Projects</h1>
          <p className="text-muted-foreground mt-1">Organize your scans and code by project.</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Cancel' : '+ New Project'}</Button>
      </div>

      {showCreate && (
        <Card className="p-6 mb-6 animate-fade-in">
          <form onSubmit={createProject} className="space-y-4">
            <Input label="Name" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} required placeholder="My App" />
            <Input label="Description" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} placeholder="What does this project do?" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Language" value={newProject.language} onChange={(e) => setNewProject({ ...newProject, language: e.target.value })} placeholder="typescript" />
              <Input label="Framework" value={newProject.framework} onChange={(e) => setNewProject({ ...newProject, framework: e.target.value })} placeholder="next.js" />
            </div>
            <Button type="submit">Create Project</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="p-12 text-center text-muted-foreground">Loading...</Card>
      ) : projects.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-3xl mb-2">📁</p>
          <p className="font-medium">No projects yet</p>
          <p className="text-sm text-muted-foreground mt-1">Create a project to organize your scans.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Card key={project.id} className="p-5 cursor-pointer hover:border-primary/40 hover:-translate-y-0.5 transition-all"
              onClick={() => router.push(`/projects/${project.id}`)}>
              <h3 className="font-semibold mb-1">{project.name}</h3>
              {project.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{project.description}</p>}
              <div className="flex items-center gap-2 flex-wrap">
                {project.language && <Badge variant="info">{project.language}</Badge>}
                {project.framework && <Badge variant="primary">{project.framework}</Badge>}
                {project._count && <Badge variant="default">{project._count.scans} scans</Badge>}
              </div>
              <p className="text-xs text-muted-foreground mt-3">Created {new Date(project.createdAt).toLocaleDateString()}</p>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
