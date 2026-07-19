import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, badRequest, serverError } from '@/lib/api-response';

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');

  const where: Record<string, unknown> = {};
  if (category) where.category = category;

  const prompts = await prisma.promptLibrary.findMany({
    where,
    orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
  });
  return ok({ prompts });
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const { name, category, promptText, isSystem } = body;

    if (!name || !category || !promptText) {
      return badRequest('name, category, and promptText are required');
    }

    // Only admins can create system prompts
    const isSys = isSystem && user.role === 'ADMIN';

    const prompt = await prisma.promptLibrary.create({
      data: {
        name,
        category,
        promptText,
        isSystem: isSys,
        createdBy: user.id,
      },
    });

    return ok({ prompt });
  } catch (err) {
    console.error('Create prompt error:', err);
    return serverError();
  }
}
