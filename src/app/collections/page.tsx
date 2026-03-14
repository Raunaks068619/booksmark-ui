import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { collections, bookmarks } from '@/lib/db/schema';
import { eq, count, desc } from 'drizzle-orm';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import CollectionsClient from '@/components/collections/CollectionsClient';
import React from 'react';

export default async function CollectionsPage() {
    const session = await getSession();

    if (!session || !session.internalId) {
        return <div>Unauthorized</div>;
    }

    let userCollections: Array<{
        id: string;
        name: string;
        description: string | null;
        icon: string | null;
        color: string | null;
        count: number;
    }> = [];

    try {
        userCollections = await db.select({
            id: collections.id,
            name: collections.name,
            description: collections.description,
            icon: collections.icon,
            color: collections.color,
            count: count(bookmarks.id)
        })
            .from(collections)
            .leftJoin(bookmarks, eq(bookmarks.collection_id, collections.id))
            .where(eq(collections.user_id, session.internalId))
            .groupBy(collections.id)
            .orderBy(desc(collections.created_at));
    } catch (error) {
        const legacyCollections = await db.select({
            id: collections.id,
            name: collections.name,
            description: collections.description,
            count: count(bookmarks.id)
        })
            .from(collections)
            .leftJoin(bookmarks, eq(bookmarks.collection_id, collections.id))
            .where(eq(collections.user_id, session.internalId))
            .groupBy(collections.id)
            .orderBy(desc(collections.created_at));

        userCollections = legacyCollections.map((collection) => ({
            ...collection,
            icon: null,
            color: null,
        }));
        console.warn('Falling back to legacy collections query without icon/color columns:', error);
    }

    // Fetch user bookmarks for the creation modal
    const userBookmarks = await db.select({
        id: bookmarks.id,
        content: bookmarks.content,
        author_name: bookmarks.author_name,
        author_username: bookmarks.author_username,
    })
        .from(bookmarks)
        .where(eq(bookmarks.user_id, session.internalId))
        .orderBy(desc(bookmarks.tweet_created_at));

    return (
        <DashboardLayout>
            <CollectionsClient
                initialCollections={userCollections}
                bookmarks={userBookmarks}
            />
        </DashboardLayout>
    );
}
