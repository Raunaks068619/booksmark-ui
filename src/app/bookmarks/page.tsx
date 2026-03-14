import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { bookmarks, collections, genai_insights } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkListClient from './BookmarkListClient';
import { getCollectionDesign } from '@/lib/constants';

export default async function BookmarksPage() {
    const session = await getSession();

    if (!session?.internalId) {
        redirect('/login');
    }

    // Fetch all bookmarks for the user
    const userBookmarks = await db.query.bookmarks.findMany({
        where: eq(bookmarks.user_id, session.internalId),
        orderBy: [desc(bookmarks.saved_at)],
    });

    // Fetch all AI insights for these bookmarks
    const bookmarkIds = userBookmarks.map(b => b.id);
    const insights = bookmarkIds.length > 0
        ? await db.query.genai_insights.findMany({
            where: (table, { and, inArray, eq }) => and(
                inArray(table.target_id, bookmarkIds),
                eq(table.target_type, 'bookmark')
            )
        })
        : [];

    let userCollections: Array<{
        id: string;
        name: string;
        color: string | null;
    }> = [];

    try {
        userCollections = await db.select({
            id: collections.id,
            name: collections.name,
            color: collections.color,
        })
            .from(collections)
            .where(eq(collections.user_id, session.internalId))
            .orderBy(desc(collections.created_at));
    } catch (error) {
        userCollections = await db.select({
            id: collections.id,
            name: collections.name,
        })
            .from(collections)
            .where(eq(collections.user_id, session.internalId))
            .orderBy(desc(collections.created_at))
            .then((rows) => rows.map((row) => ({ ...row, color: null })));
        console.warn('Falling back to legacy collections query without color column:', error);
    }

    const collectionMap = new Map(userCollections.map((collection, index) => {
        const fallbackDesign = getCollectionDesign(collection.name, index);
        return [
            collection.id,
            {
                id: collection.id,
                name: collection.name,
                color: collection.color || fallbackDesign.color,
            }
        ] as const;
    }));

    // Map insights to bookmarks for easier rendering
    const bookmarksWithInsights = userBookmarks.map(bookmark => ({
        ...bookmark,
        insight: insights.find(i => i.target_id === bookmark.id),
        collection: bookmark.collection_id ? collectionMap.get(bookmark.collection_id) : null,
    }));

    return (
        <DashboardLayout>
            <BookmarkListClient initialBookmarks={bookmarksWithInsights} />
        </DashboardLayout>
    );
}
