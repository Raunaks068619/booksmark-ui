import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { bookmarks, collections } from '@/lib/db/schema';
import { eq, desc, count } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AutoOrganize from './AutoOrganize';
import Link from 'next/link';
import { Folder } from 'lucide-react';
import { getCollectionDesign, COLLECTION_ICON_MAP } from '@/lib/constants';
import MorphingSearch from '@/components/search/MorphingSearch';
import styles from './page.module.css';

export default async function DashboardPage() {
    const session = await getSession();

    if (!session?.internalId) {
        redirect('/login');
    }

    let userCollectionsWithStats: Array<{
        id: string;
        name: string;
        description: string | null;
        icon: string | null;
        color: string | null;
        count: number;
    }> = [];

    try {
        userCollectionsWithStats = await db.select({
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
            .orderBy(desc(collections.created_at))
            .limit(4);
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
            .orderBy(desc(collections.created_at))
            .limit(4);

        userCollectionsWithStats = legacyCollections.map((collection) => ({
            ...collection,
            icon: null,
            color: null,
        }));
        console.warn('Falling back to legacy dashboard collections query without icon/color columns:', error);
    }

    // Fetch recent bookmarks
    const recentBookmarks = await db.query.bookmarks.findMany({
        where: eq(bookmarks.user_id, session.internalId),
        orderBy: [desc(bookmarks.saved_at)],
        limit: 6,
    });

    // Apply designs (icons and colors)
    const collectionsWithCount = userCollectionsWithStats.map((col, index) => {
        const fallbackDesign = getCollectionDesign(col.name, index);
        return {
            ...col,
            icon: col.icon || fallbackDesign.icon,
            color: col.color || fallbackDesign.color,
        };
    });

    return (
        <DashboardLayout>
            <AutoOrganize />
            <div className={styles.dashboard}>
                {/* Welcome Header */}
                <div className={styles.welcome}>
                    <h1 className={styles.welcomeTitle}>Welcome back!</h1>
                    <p className={styles.welcomeSubtitle}>Here's what's happening with your bookmarks</p>
                </div>

                {/* Morphing Search Bar */}
                <MorphingSearch />

                {/* Collections Section */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>Your Collections</h2>
                        <Link href="/collections" className={styles.sectionLink}>
                            View all →
                        </Link>
                    </div>

                    {collectionsWithCount.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Folder size={48} strokeWidth={1.5} />
                            <p>No collections yet. They'll be auto-created from your bookmarks!</p>
                        </div>
                    ) : (
                        <div className={styles.collectionsGrid}>
                            {collectionsWithCount.map((collection) => (
                                <Link
                                    key={collection.id}
                                    href={`/collections/${collection.id}`}
                                    className={styles.collectionCard}
                                >
                                    <div
                                        className={styles.collectionGlow}
                                        style={{ backgroundColor: collection.color }}
                                    />
                                    <span className={styles.collectionIcon}>
                                        {(() => {
                                            const Icon = COLLECTION_ICON_MAP[collection.icon] as React.ElementType || Folder;
                                            return <Icon size={24} strokeWidth={2} />;
                                        })()}
                                    </span>
                                    <div className={styles.collectionInfo}>
                                        <h3 className={styles.collectionName}>{collection.name}</h3>
                                        <p className={styles.collectionCount}>{collection.count} bookmarks</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                {/* Recent Bookmarks Section */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>Recent Bookmarks</h2>
                        <Link href="/bookmarks" className={styles.sectionLink}>
                            View all →
                        </Link>
                    </div>

                    {recentBookmarks.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p>No bookmarks yet. Complete onboarding to sync your X bookmarks!</p>
                        </div>
                    ) : (
                        <div className={styles.bookmarksGrid}>
                            {recentBookmarks.map((bookmark) => (
                                <Link
                                    key={bookmark.id}
                                    href={`/bookmarks/${bookmark.tweet_id}`}
                                    className={styles.bookmarkCard}
                                >
                                    <div className={styles.bookmarkHeader}>
                                        <div className={styles.bookmarkAuthor}>
                                            <div className={styles.authorAvatar}>
                                                {bookmark.author_avatar_url ? <img
                                                    style={{ width: "100%", height: "100%", borderRadius: "50%" }}
                                                    src={bookmark.author_avatar_url.replace('_normal', '_400x400')}
                                                    alt={bookmark.author_name || "Unknown"}
                                                /> : bookmark.author_name?.[0] || "?"}
                                            </div>
                                            <div className={styles.authorInfo}>
                                                <span className={styles.authorName}>{bookmark.author_name || "Unknown"}</span>
                                                <span className={styles.authorHandle}>@{bookmark.author_username || "unknown"}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <p className={styles.bookmarkSummary}>
                                        {bookmark.summary || bookmark.content?.slice(0, 120) + "..."}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
