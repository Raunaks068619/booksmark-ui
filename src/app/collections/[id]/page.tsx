import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import CollectionDetailClient from './CollectionDetailClient';
import { getCollectionDesign } from '@/lib/constants';
import styles from './page.module.css';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const { collection, bookmarks } = await fetchFromBackend<{
    collection: {
      id: string;
      user_id: string | null;
      name: string;
      description: string | null;
      color: string | null;
      created_at: Date | null;
    };
    bookmarks: Array<{
      id: string;
      tweet_id: string;
      content: string | null;
      summary: string | null;
      author_name: string | null;
      author_username: string | null;
      author_avatar_url: string | null;
      insight?: unknown;
    }>;
  }>(`/api/collections/${id}`);

  const fallbackDesign = getCollectionDesign(collection.name, 0);
  const design = {
    color: collection.color || fallbackDesign.color,
  };

  return (
    <DashboardLayout>
      <CollectionDetailClient
        collection={collection}
        bookmarks={bookmarks as any}
        design={design}
      />
    </DashboardLayout>
  );
}
