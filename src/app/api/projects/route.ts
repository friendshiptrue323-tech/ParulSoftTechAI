import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, badRequest, serverError } from '@/lib/api-response';
import { projectCreateSchema } from '@/lib/validators';

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: 'desc' },
    take: limit,
    include: { _count: { select: { scans: true } } },
  });

  return ok({ projects });
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const parsed = projectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest('Invalid input', parsed.error.flatten());
    }

    const { name, description, language, framework, repoUrl } = parsed.data;

    const project = await prisma.project.create({
      data: {
        userId: user.id,
        name: name.trim(),
        description: description || null,
        language: language || null,
        framework: framework || null,
        repoUrl: repoUrl || null,
      },
    });

    await prisma.activityLog.create({
      data: { userId: user.id, action: 'project.created', metadataJson: { projectId: project.id } },
    });

    return ok({ project });
  } catch (err) {
    console.error('Create project error:', err);
    return serverError();
  }
}
