import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkListClient from '../bookmarks/BookmarkListClient';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function LibraryPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const { bookmarks } = await fetchFromBackend<{ bookmarks: Array<{
    id: string;
    tweet_id: string;
    content: string | null;
    summary: string | null;
    author_name: string | null;
    author_username: string | null;
    author_avatar_url: string | null;
    insight?: {
      key_takeaways?: unknown;
      detailed_summary?: string | null;
      tags?: unknown;
    } | null;
  }> }>('/api/bookmarks?limit=50');

  return (
    <DashboardLayout>
      <BookmarkListClient
        initialBookmarks={bookmarks}
        title="Library"
      />
    </DashboardLayout>
  );
}
