import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, signToken, setSessionCookie, sanitizeUser } from '@/lib/auth';
import { registerSchema } from '@/lib/validators';
import { ok, badRequest, serverError } from '@/lib/api-response';
import { UserRole, UserStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest('Invalid input', parsed.error.flatten());
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return badRequest('An account with this email already exists');
    }

    // First user becomes admin
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? UserRole.ADMIN : UserRole.DEVELOPER;

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        status: UserStatus.ACTIVE,
      },
    });

    // Create default settings
    await prisma.userSettings.create({
      data: { userId: user.id, theme: 'dark', defaultLanguage: 'typescript' },
    });

    await prisma.activityLog.create({
      data: { userId: user.id, action: 'user.registered', metadataJson: { role } },
    });

    const token = await signToken(user);
    await setSessionCookie(token);

    return ok({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Register error:', err);
    return serverError();
  }
}
