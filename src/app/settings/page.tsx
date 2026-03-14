import { redirect } from 'next/navigation';
import SettingsClient from './SettingsClient';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function SettingsPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const [{ user }, { count: bookmarkCount }] = await Promise.all([
    fetchFromBackend<{ user: {
      name: string | null;
      email: string | null;
      avatar_url: string | null;
      username: string | null;
      digest_enabled?: boolean | null;
      digest_frequency?: string | null;
    } }>('/api/user/me'),
    fetchFromBackend<{ count: number }>('/api/bookmarks/stats'),
  ]);

  return (
    <SettingsClient
      user={{
        name: user.name || 'User',
        email: user.email || '',
        image: user.avatar_url || '',
      }}
      xAccount={user.username ? {
        username: user.username,
        lastSyncAt: null,
      } : null}
      digestEnabled={Boolean(user.digest_enabled)}
      digestFrequency={user.digest_frequency || 'daily'}
      bookmarkCount={bookmarkCount}
    />
  );
}
