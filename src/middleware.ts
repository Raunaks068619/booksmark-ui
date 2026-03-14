import { NextRequest, NextResponse } from 'next/server';

const BACKEND = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8888'
).replace(/\/$/, '');

const PUBLIC_ROUTES = new Set(['/', '/login', '/onboarding']);

async function getSession(request: NextRequest) {
  const cookieHeader = request.headers.get('cookie');

  if (!cookieHeader?.includes('session=')) {
    return null;
  }

  try {
    const response = await fetch(`${BACKEND}/api/auth/session`, {
      headers: { Cookie: cookieHeader },
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    return response.json() as Promise<{
      internalId: string;
      onboarding_completed?: boolean;
    }>;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/api/') ||
    pathname === '/favicon.ico' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const session = await getSession(request);
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);

  if (!session?.internalId) {
    return isPublicRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname === '/' || pathname === '/login') {
    const destination = session.onboarding_completed ? '/bookmarks' : '/onboarding';
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (!session.onboarding_completed && pathname !== '/onboarding') {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
