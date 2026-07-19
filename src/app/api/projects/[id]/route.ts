import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, notFound, serverError } from '@/lib/api-response';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, userId: user.id },
    include: {
      scans: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: { id: true, scanType: true, status: true, createdAt: true, title: true, _count: { select: { findings: true } } },
      },
    },
  });

  if (!project) return notFound('Project not found');
  return ok({ project });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, language, framework, repoUrl } = body;

    const project = await prisma.project.findFirst({ where: { id, userId: user.id } });
    if (!project) return notFound('Project not found');

    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(language !== undefined && { language }),
        ...(framework !== undefined && { framework }),
        ...(repoUrl !== undefined && { repoUrl }),
      },
    });

    return ok({ project: updated });
  } catch (err) {
    console.error('Update project error:', err);
    return serverError();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  const { id } = await params;
  const project = await prisma.project.findFirst({ where: { id, userId: user.id } });
  if (!project) return notFound('Project not found');

  await prisma.project.delete({ where: { id } });
  return ok({ success: true });
}
