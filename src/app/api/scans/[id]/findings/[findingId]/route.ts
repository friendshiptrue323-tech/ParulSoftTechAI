import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, notFound, badRequest, serverError } from '@/lib/api-response';

const VALID_STATUSES = ['OPEN', 'FIXED', 'IGNORED', 'IN_PROGRESS'];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; findingId: string }> },
) {
  const user = await getSession();
  if (!user) return unauthorized();

  try {
    const { id, findingId } = await params;
    const body = await req.json();
    const { status } = body;

    if (!VALID_STATUSES.includes(status)) {
      return badRequest(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    // Verify the finding belongs to a scan owned by the user
    const scan = await prisma.aiScan.findFirst({ where: { id, userId: user.id } });
    if (!scan) return notFound('Scan not found');

    const updated = await prisma.aiFinding.update({
      where: { id: findingId, scanId: id },
      data: { status },
    });

    return ok({ finding: updated });
  } catch (err) {
    console.error('Update finding error:', err);
    return serverError();
  }
}
