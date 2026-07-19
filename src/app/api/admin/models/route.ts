import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, forbidden, badRequest, serverError } from '@/lib/api-response';

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();

  const models = await prisma.modelConfig.findMany({
    where: { isActive: true },
    orderBy: { displayName: 'asc' },
  });
  return ok({ models });
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== 'ADMIN') return forbidden();

  try {
    const body = await req.json();
    const { provider, modelName, displayName, contextWindow, costPer1kInput, costPer1kOutput, description } = body;

    if (!provider || !modelName || !displayName) {
      return badRequest('provider, modelName, and displayName are required');
    }

    const model = await prisma.modelConfig.create({
      data: {
        provider,
        modelName,
        displayName,
        contextWindow: contextWindow || 128000,
        costPer1kInput: costPer1kInput || 0,
        costPer1kOutput: costPer1kOutput || 0,
        description: description || null,
      },
    });

    return ok({ model });
  } catch (err) {
    console.error('Create model error:', err);
    return serverError();
  }
}
