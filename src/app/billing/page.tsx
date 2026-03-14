import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BillingClient from './BillingClient';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function BillingPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const { count: bookmarkCount } = await fetchFromBackend<{ count: number }>('/api/bookmarks/stats');

  return (
    <DashboardLayout>
      <BillingClient bookmarkCount={bookmarkCount} />
    </DashboardLayout>
  );
}
