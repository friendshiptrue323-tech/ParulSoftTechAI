import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, forbidden, notFound, serverError } from '@/lib/api-response';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== 'ADMIN') return forbidden();

  try {
    const { id } = await params;
    const body = await req.json();
    const { displayName, isActive, contextWindow, costPer1kInput, costPer1kOutput, description } = body;

    const model = await prisma.modelConfig.findUnique({ where: { id } });
    if (!model) return notFound('Model not found');

    const updated = await prisma.modelConfig.update({
      where: { id },
      data: {
        ...(displayName !== undefined && { displayName }),
        ...(isActive !== undefined && { isActive }),
        ...(contextWindow !== undefined && { contextWindow }),
        ...(costPer1kInput !== undefined && { costPer1kInput }),
        ...(costPer1kOutput !== undefined && { costPer1kOutput }),
        ...(description !== undefined && { description }),
      },
    });

    return ok({ model: updated });
  } catch (err) {
    console.error('Update model error:', err);
    return serverError();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== 'ADMIN') return forbidden();

  const { id } = await params;
  const model = await prisma.modelConfig.findUnique({ where: { id } });
  if (!model) return notFound('Model not found');

  await prisma.modelConfig.delete({ where: { id } });
  return ok({ success: true });
}
