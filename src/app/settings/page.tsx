import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { users, bookmarks } from '@/lib/db/schema';
import { eq, count } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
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

    // Get bookmark count
    const [result] = await db.select({ value: count() }).from(bookmarks).where(eq(bookmarks.user_id, user.id));
    const bookmarkCount = result.value;

    return (
        <SettingsClient
            user={{
                name: user.name || "User",
                email: user.email || "",
                image: user.avatar_url || "",
            }}
            xAccount={user.username ? {
                username: user.username,
                lastSyncAt: null,
            } : null}
            digestEnabled={false} // Placeholder, need digest table if exists
            digestFrequency="daily"
            bookmarkCount={bookmarkCount}
        />
    );
}
