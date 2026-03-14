import { cookies } from 'next/headers';

const BACKEND = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8888'
).replace(/\/$/, '');

export async function fetchFromBackend<T = unknown>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.getAll()
    .map(cookie => `${cookie.name}=${cookie.value}`)
    .join('; ');

  const response = await fetch(`${BACKEND}${path}`, {
    headers: cookieHeader ? { Cookie: cookieHeader } : {},
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Backend ${path} -> ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export interface ServerSession {
  internalId: string;
  username?: string | null;
  onboarding_completed?: boolean;
  user?: {
    name?: string | null;
    avatar_url?: string | null;
  } | null;
}

export async function getServerSession(): Promise<ServerSession | null> {
  try {
    return await fetchFromBackend<ServerSession>('/api/auth/session');
  } catch {
    return null;
  }
}
