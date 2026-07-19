import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, serverError } from '@/lib/api-response';

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const { searchParams } = new URL(req.url);
    const scanType = searchParams.get('type');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const projectId = searchParams.get('projectId');

    const where: Record<string, unknown> = { userId: user.id };
    if (scanType) where.scanType = scanType.toUpperCase();
    if (projectId) where.projectId = projectId;

    const scans = await prisma.aiScan.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        _count: { select: { findings: true } },
      },
    });

    return ok({ scans });
  } catch (err) {
    console.error('List scans error:', err);
    return serverError();
  }
}
