import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, notFound, serverError } from '@/lib/api-response';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const { id } = await params;
    const scan = await prisma.aiScan.findFirst({
      where: { id, userId: user.id },
      include: { findings: true },
    });

    if (!scan) return notFound('Scan not found');
    return ok({ scan });
  } catch (err) {
    console.error('Get scan error:', err);
    return serverError();
  }
}
