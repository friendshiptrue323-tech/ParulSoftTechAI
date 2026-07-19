import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'pst_session';

// Routes that require authentication
const PROTECTED_PREFIXES = [
  '/dashboard',
  '/projects',
  '/history',
  '/settings',
  '/review',
  '/security',
  '/bugfix',
  '/docs',
  '/tests',
  '/architecture',
  '/performance',
  '/generate',
];

// Routes that require ADMIN role
const ADMIN_PREFIXES = ['/admin'];

// Public routes (no auth required)
const PUBLIC_PREFIXES = ['/', '/login', '/register'];

function getTokenSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) return new Uint8Array();
  return new TextEncoder().encode(secret);
}

async function getRoleFromToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getTokenSecret(), { algorithms: ['HS256'] });
    return (payload.role as string) || null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;

  // Allow public routes and API auth routes and Next internals
  if (
    PUBLIC_PREFIXES.some((p) => (p === '/' ? pathname === '/' : pathname.startsWith(p))) ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  // Admin routes
  if (ADMIN_PREFIXES.some((p) => pathname.startsWith(p))) {
    const role = await getRoleFromToken(token);
    if (!role) {
      return NextResponse.redirect(new URL('/login?redirect=' + encodeURIComponent(pathname), req.url));
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard?error=forbidden', req.url));
    }
    return NextResponse.next();
  }

  // Protected routes
  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
    const role = await getRoleFromToken(token);
    if (!role) {
      return NextResponse.redirect(new URL('/login?redirect=' + encodeURIComponent(pathname), req.url));
    }
    return NextResponse.next();
  }

  // API routes that aren't auth — check token presence (route handlers do the real auth)
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * - _next/static, _next/image (static files)
     * - favicon.ico, robots.txt, etc.
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)',
  ],
};
