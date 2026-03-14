import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AutoOrganize from './AutoOrganize';
import Link from 'next/link';
import { Folder } from 'lucide-react';
import { getCollectionDesign, COLLECTION_ICON_MAP } from '@/lib/constants';
import MorphingSearch from '@/components/search/MorphingSearch';
import styles from './page.module.css';
import { fetchFromBackend, getServerSession } from '@/lib/server-api';

export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session?.internalId) {
    redirect('/login');
  }

  const [{ collections }, { bookmarks: recentBookmarks }] = await Promise.all([
    fetchFromBackend<{ collections: Array<{
      id: string;
      name: string;
      description: string | null;
      icon: string | null;
      color: string | null;
      count: number | string;
    }> }>('/api/collections?limit=4'),
    fetchFromBackend<{ bookmarks: Array<{
      id: string;
      tweet_id: string;
      content: string | null;
      summary: string | null;
      author_name: string | null;
      author_username: string | null;
      author_avatar_url: string | null;
    }> }>('/api/bookmarks?limit=6'),
  ]);

  const collectionsWithCount = collections.map((collection, index) => {
    const fallbackDesign = getCollectionDesign(collection.name, index);
    return {
      ...collection,
      count: Number(collection.count || 0),
      icon: collection.icon || fallbackDesign.icon,
      color: collection.color || fallbackDesign.color,
    };
  });

  return (
    <DashboardLayout>
      <AutoOrganize />
      <div className={styles.dashboard}>
        <div className={styles.welcome}>
          <h1 className={styles.welcomeTitle}>Welcome back!</h1>
          <p className={styles.welcomeSubtitle}>Here&apos;s what&apos;s happening with your bookmarks</p>
        </div>

        <MorphingSearch />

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
              <p>No collections yet. They&apos;ll be auto-created from your bookmarks!</p>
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
                        {bookmark.author_avatar_url ? (
                          <img
                            style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                            src={bookmark.author_avatar_url.replace('_normal', '_400x400')}
                            alt={bookmark.author_name || 'Unknown'}
                          />
                        ) : (
                          bookmark.author_name?.[0] || '?'
                        )}
                      </div>
                      <div className={styles.authorInfo}>
                        <span className={styles.authorName}>{bookmark.author_name || 'Unknown'}</span>
                        <span className={styles.authorHandle}>@{bookmark.author_username || 'unknown'}</span>
                      </div>
                    </div>
                  </div>
                  <p className={styles.bookmarkSummary}>
                    {bookmark.summary || `${bookmark.content?.slice(0, 120) || ''}...`}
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
