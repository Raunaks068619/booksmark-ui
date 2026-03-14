import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkDetailView from '@/components/bookmarks/BookmarkDetailView';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/server-api';

export default async function BookmarkDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getServerSession();

    if (!session || !session.internalId) {
        redirect('/login');
    }

    return (
        <DashboardLayout>
            <BookmarkDetailView
                tweetId={id}
                backHref="/bookmarks"
                backLabel="Back to Bookmarks"
            />
        </DashboardLayout>
    );
}
