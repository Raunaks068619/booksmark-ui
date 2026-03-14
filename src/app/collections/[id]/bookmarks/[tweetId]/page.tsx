import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { collections } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkDetailView from '@/components/bookmarks/BookmarkDetailView';
import { redirect } from 'next/navigation';

export default async function CollectionBookmarkDetailPage({
    params
}: {
    params: Promise<{ id: string; tweetId: string }>
}) {
    const { id, tweetId } = await params;
    const session = await getSession();

    if (!session || !session.internalId) {
        redirect('/login');
    }

    const [collection] = await db.select({
        id: collections.id,
        name: collections.name,
    })
        .from(collections)
        .where(
            and(
                eq(collections.id, id),
                eq(collections.user_id, session.internalId)
            )
        )
        .limit(1);

    if (!collection) {
        redirect('/collections');
    }

    return (
        <DashboardLayout>
            <BookmarkDetailView
                tweetId={tweetId}
                backHref={`/collections/${id}`}
                backLabel={`Back to ${collection.name}`}
            />
        </DashboardLayout>
    );
}
