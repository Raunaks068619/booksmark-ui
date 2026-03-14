import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkDetailView from '@/components/bookmarks/BookmarkDetailView';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function CollectionBookmarkDetailPage({
  params,
}: {
  params: Promise<{ id: string; tweetId: string }>
}) {
  const { id, tweetId } = await params;
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  try {
    const { collection } = await fetchFromBackend<{
      collection: { id: string; name: string };
    }>(`/api/collections/${id}`);

    return (
      <DashboardLayout>
        <BookmarkDetailView
          tweetId={tweetId}
          backHref={`/collections/${id}`}
          backLabel={`Back to ${collection.name}`}
        />
      </DashboardLayout>
    );
  } catch {
    redirect('/collections');
  }
}
