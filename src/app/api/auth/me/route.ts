import { getSession, sanitizeUser } from '@/lib/auth';
import { ok, unauthorized } from '@/lib/api-response';

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  return ok({ user: sanitizeUser(user) });
}
