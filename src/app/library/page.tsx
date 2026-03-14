import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { bookmarks, genai_insights, users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import BookmarkListClient from '../bookmarks/BookmarkListClient';

export default async function LibraryPage() {
    const session = await getSession();

    if (!session?.internalId) {
        redirect('/login');
    }

    const user = await db.query.users.findFirst({
        where: eq(users.id, session.internalId)
    });

    if (!user) {
        redirect('/login');
    }

    // Fetch all bookmarks for the user
    const userBookmarks = await db.query.bookmarks.findMany({
        where: eq(bookmarks.user_id, session.internalId),
        orderBy: [desc(bookmarks.saved_at)],
        limit: 50,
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

    // Map insights to bookmarks for easier rendering
    const bookmarksWithInsights = userBookmarks.map(bookmark => ({
        ...bookmark,
        insight: insights.find(i => i.target_id === bookmark.id)
    }));

    return (
        <DashboardLayout>
            <BookmarkListClient
                initialBookmarks={bookmarksWithInsights}
                title="Library"
            />
        </DashboardLayout>
    );
}
