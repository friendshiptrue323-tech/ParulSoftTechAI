import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, sanitizeUser } from '@/lib/auth';
import { ok, unauthorized, forbidden, serverError } from '@/lib/api-response';

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== 'ADMIN') return forbidden();

  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        title: true,
        avatarUrl: true,
        createdAt: true,
        lastLoginAt: true,
        _count: { select: { projects: true, scans: true } },
      },
    });

    return ok({ users });
  } catch (err) {
    console.error('List users error:', err);
    return serverError();
  }
}
