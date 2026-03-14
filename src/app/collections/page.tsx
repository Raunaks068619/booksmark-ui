import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import CollectionsClient from '@/components/collections/CollectionsClient';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function CollectionsPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const [{ collections }, { bookmarks }] = await Promise.all([
    fetchFromBackend<{ collections: Array<{
      id: string;
      name: string;
      description: string | null;
      icon: string | null;
      color: string | null;
      count: number | string;
    }> }>('/api/collections'),
    fetchFromBackend<{ bookmarks: Array<{
      id: string;
      content: string | null;
      author_name: string | null;
      author_username: string | null;
    }> }>('/api/bookmarks'),
  ]);

  return (
    <DashboardLayout>
      <CollectionsClient
        initialCollections={collections.map(collection => ({
          ...collection,
          count: Number(collection.count || 0),
        }))}
        bookmarks={bookmarks}
      />
    </DashboardLayout>
  );
}
