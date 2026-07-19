import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, sanitizeUser } from '@/lib/auth';
import { ok, unauthorized, forbidden, notFound, badRequest, serverError } from '@/lib/api-response';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getSession();
  if (!currentUser) return unauthorized();
  if (currentUser.role !== 'ADMIN') return forbidden();

  try {
    const { id } = await params;
    const body = await req.json();
    const { role, status } = body;

    if (role && !['ADMIN', 'DEVELOPER'].includes(role)) {
      return badRequest('Invalid role');
    }
    if (status && !['ACTIVE', 'SUSPENDED', 'PENDING'].includes(status)) {
      return badRequest('Invalid status');
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return notFound('User not found');

    // Prevent self-demotion of the last admin
    if (role && role !== 'ADMIN' && target.role === 'ADMIN') {
      const adminCount = await prisma.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } });
      if (adminCount <= 1) {
        return badRequest('Cannot demote the last admin');
      }
    }

    // Prevent self-suspension
    if (status === 'SUSPENDED' && id === currentUser.id) {
      return badRequest('You cannot suspend your own account');
    }

    const data: Record<string, unknown> = {};
    if (role) data.role = role;
    if (status) data.status = status;

    const updated = await prisma.user.update({ where: { id }, data });
    return ok({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error('Update user error:', err);
    return serverError();
  }
}
