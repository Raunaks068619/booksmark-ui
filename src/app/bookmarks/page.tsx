import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkListClient from './BookmarkListClient';
import { getCollectionDesign } from '@/lib/constants';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function BookmarksPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const [{ bookmarks }, { collections }] = await Promise.all([
    fetchFromBackend<{ bookmarks: Array<{
      id: string;
      tweet_id: string;
      collection_id: string | null;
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
    }> }>('/api/bookmarks'),
    fetchFromBackend<{ collections: Array<{
      id: string;
      name: string;
      color: string | null;
    }> }>('/api/collections'),
  ]);

  const collectionMap = new Map(collections.map((collection, index) => {
    const fallbackDesign = getCollectionDesign(collection.name, index);
    return [
      collection.id,
      {
        id: collection.id,
        name: collection.name,
        color: collection.color || fallbackDesign.color,
      },
    ] as const;
  }));

  const bookmarksWithCollections = bookmarks.map(bookmark => ({
    ...bookmark,
    collection: bookmark.collection_id ? collectionMap.get(bookmark.collection_id) || null : null,
  }));

  return (
    <DashboardLayout>
      <BookmarkListClient initialBookmarks={bookmarksWithCollections} />
    </DashboardLayout>
  );
}
