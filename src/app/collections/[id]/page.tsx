import { db } from '@/lib/db';
import { collections, bookmarks } from '@/lib/db/schema';
import { eq, and, desc, count } from 'drizzle-orm';
import { getSession } from '@/lib/auth/session';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import CollectionDetailClient from './CollectionDetailClient';
import { getCollectionDesign } from '@/lib/constants';
import styles from './page.module.css';

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getSession();

    if (!session || !session.internalId) {
        return <div>Unauthorized</div>;
    }

    let collection: {
        id: string;
        user_id: string | null;
        name: string;
        description: string | null;
        color: string | null;
        created_at: Date | null;
    } | null = null;

    try {
        const [row] = await db.select({
            id: collections.id,
            user_id: collections.user_id,
            name: collections.name,
            description: collections.description,
            color: collections.color,
            created_at: collections.created_at,
        })
            .from(collections)
            .where(
                and(
                    eq(collections.id, id),
                    eq(collections.user_id, session.internalId)
                )
            )
            .limit(1);
        collection = row ?? null;
    } catch (error) {
        const [legacyRow] = await db.select({
            id: collections.id,
            user_id: collections.user_id,
            name: collections.name,
            description: collections.description,
            created_at: collections.created_at,
        })
            .from(collections)
            .where(
                and(
                    eq(collections.id, id),
                    eq(collections.user_id, session.internalId)
                )
            )
            .limit(1);
        collection = legacyRow ? { ...legacyRow, color: null } : null;
        console.warn('Falling back to legacy collections query without color column:', error);
    }

    if (!collection) {
        return <div>Collection not found</div>;
    }

    const collectionBookmarks = await db.query.bookmarks.findMany({
        where: eq(bookmarks.collection_id, id),
        orderBy: [desc(bookmarks.saved_at)],
    });

    const bookmarkIds = collectionBookmarks.map(b => b.id);
    const insights = bookmarkIds.length > 0
        ? await db.query.genai_insights.findMany({
            where: (table, { and, inArray, eq }) => and(
                inArray(table.target_id, bookmarkIds),
                eq(table.target_type, 'bookmark')
            )
        })
        : [];

    const bookmarksWithInsights = collectionBookmarks.map(bookmark => ({
        ...bookmark,
        insight: insights.find(i => i.target_id === bookmark.id)
    }));

    const fallbackDesign = getCollectionDesign(collection.name, 0);
    const design = {
        color: collection.color || fallbackDesign.color,
    };

    return (
        <DashboardLayout>
            <CollectionDetailClient
                collection={collection}
                bookmarks={bookmarksWithInsights as any}
                design={design}
            />
        </DashboardLayout>
    );
}
