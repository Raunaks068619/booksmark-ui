import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import SyncSettings from '@/components/dashboard/SyncSettings';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function ProfilePage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/');
  }

  const { user } = await fetchFromBackend<{ user: {
    id: string;
    name: string | null;
    username: string | null;
    description: string | null;
    avatar_url: string | null;
    followers_count: number | null;
    following_count: number | null;
    tweet_count: number | null;
    created_at: string | Date | null;
  } }>('/api/user/me');

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="saas-card p-8">
          <div className="flex items-start gap-6">
            {user.avatar_url && (
              <img
                src={user.avatar_url.replace('_normal', '_400x400')}
                alt={user.name || 'User'}
                className="w-24 h-24 rounded-2xl border border-gray-100 object-cover"
              />
            )}
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900">{user.name}</h2>
              <p className="text-xl text-gray-400 mb-4">@{user.username}</p>

              {user.description && (
                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {user.description}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
              <div className="text-2xl font-bold text-gray-900">{user.followers_count?.toLocaleString()}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1 font-semibold">Followers</div>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
              <div className="text-2xl font-bold text-gray-900">{user.following_count?.toLocaleString()}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1 font-semibold">Following</div>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
              <div className="text-2xl font-bold text-gray-900">{user.tweet_count?.toLocaleString()}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1 font-semibold">Posts</div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-700/50 text-xs text-gray-400 flex justify-between font-medium">
            <span>Database ID: {user.id}</span>
            <span>Member since: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}</span>
          </div>

          <SyncSettings />

          <details className="mt-12 group">
            <summary className="cursor-pointer text-gray-400 text-xs hover:text-gray-600 transition-colors list-none flex items-center gap-2 font-semibold uppercase tracking-wider">
              <span className="group-open:rotate-90 transition-transform">▶</span>
              Raw Data
            </summary>
            <pre className="mt-4 p-6 rounded-xl bg-gray-900 text-[10px] sm:text-xs text-blue-300 overflow-auto max-h-[400px] font-mono leading-relaxed">
              {JSON.stringify(user, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    </DashboardLayout>
  );
}
