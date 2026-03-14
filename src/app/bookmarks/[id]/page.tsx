import { getSession } from '@/lib/auth/session';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkDetailView from '@/components/bookmarks/BookmarkDetailView';
import { redirect } from 'next/navigation';

export default async function BookmarkDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getSession();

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
