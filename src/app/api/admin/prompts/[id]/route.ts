import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, forbidden, notFound, serverError } from '@/lib/api-response';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, category, promptText } = body;

    const prompt = await prisma.promptLibrary.findUnique({ where: { id } });
    if (!prompt) return notFound('Prompt not found');

    // Only the author or an admin can edit
    if (prompt.createdBy !== user.id && user.role !== 'ADMIN') {
      return forbidden();
    }

    const updated = await prisma.promptLibrary.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(promptText !== undefined && { promptText }),
      },
    });

    return ok({ prompt: updated });
  } catch (err) {
    console.error('Update prompt error:', err);
    return serverError();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  const { id } = await params;
  const prompt = await prisma.promptLibrary.findUnique({ where: { id } });
  if (!prompt) return notFound('Prompt not found');

  if (prompt.createdBy !== user.id && user.role !== 'ADMIN') {
    return forbidden();
  }

  await prisma.promptLibrary.delete({ where: { id } });
  return ok({ success: true });
}
