import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken, setSessionCookie, sanitizeUser } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { ok, badRequest, unauthorized, serverError } from '@/lib/api-response';
import { UserStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest('Invalid input', parsed.error.flatten());
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return unauthorized('Invalid email or password');
    }

    if (user.status === UserStatus.SUSPENDED) {
      return unauthorized('This account has been suspended. Contact an administrator.');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return unauthorized('Invalid email or password');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.activityLog.create({
      data: { userId: user.id, action: 'user.login' },
    });

    const token = await signToken(user);
    await setSessionCookie(token);

    return ok({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    return serverError();
  }
}
