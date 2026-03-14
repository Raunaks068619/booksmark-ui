import { ArrowLeft, User } from 'lucide-react';
import Link from 'next/link';
import styles from '@/app/bookmarks/[id]/page.module.css';
import BookmarkDeckSection from './BookmarkDeckSection';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { fetchFromBackend } from '@/lib/server-api';

interface BookmarkDetailViewProps {
  tweetId: string;
  backHref: string;
  backLabel: string;
}

const PROMPT_CHIPS = [
  'Explain this simply',
  "What's the key insight?",
  'Why does this matter?',
];

export default async function BookmarkDetailView({ tweetId, backHref, backLabel }: BookmarkDetailViewProps) {
  try {
    const { bookmark, insight } = await fetchFromBackend<{
      bookmark: {
        id: string;
        tweet_id: string;
        content: string | null;
        summary: string | null;
        author_name: string | null;
        author_username: string | null;
        author_avatar_url: string | null;
        tweet_type?: string | null;
        url?: string | null;
        saved_at?: string | Date | null;
        tweet_created_at?: string | Date | null;
        media?: unknown;
      };
      insight: {
        md_summary?: string | null;
        detailed_summary?: string | null;
        key_takeaways?: string[] | null;
      } | null;
    }>(`/api/bookmarks/${tweetId}`);

    const summaryText = bookmark.summary || insight?.detailed_summary || null;
    const primaryContent = insight?.md_summary || summaryText || bookmark.content || '';
    const actionableTakeaways = Array.isArray(insight?.key_takeaways)
      ? insight.key_takeaways.filter(Boolean)
      : [];
    const authorName = bookmark.author_name || 'Unknown';
    const authorHandle = bookmark.author_username || 'unknown';
    const tweetType = bookmark.tweet_type || null;
    const tweetUrl = bookmark.url || `https://x.com/${authorHandle}/status/${bookmark.tweet_id}`;
    const displayDate = bookmark.saved_at || bookmark.tweet_created_at;

    return (
      <main className={styles.container}>
        <div className={styles.header}>
          <Link href={backHref} className={styles.backButton}>
            <ArrowLeft size={20} />
            <span>{backLabel}</span>
          </Link>
        </div>

        <div className={styles.content}>
          <div className={styles.originalPost}>
            <div className={styles.author}>
              {bookmark.author_avatar_url ? (
                <img
                  src={bookmark.author_avatar_url.replace('_normal', '_400x400')}
                  className={styles.avatar}
                  alt={authorName}
                />
              ) : (
                <div className={styles.avatarPlaceholder}>
                  <User size={20} />
                </div>
              )}
              <div className={styles.authorInfo}>
                <span className={styles.authorName}>{authorName}</span>
                <span className={styles.authorHandle}>@{authorHandle}</span>
              </div>
              {tweetType === 'article' && (
                <span className={styles.articleBadge}>✦ Article</span>
              )}
            </div>

            <div className={styles.originalContent}>
              <div className={styles.markdownContent}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {primaryContent}
                </ReactMarkdown>
              </div>

              <div className={styles.meta}>
                <time className={styles.time}>
                  {displayDate
                    ? new Date(displayDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                    : 'Unknown date'}
                </time>
                <div className={styles.metaDivider} />
                <a href={tweetUrl} target="_blank" rel="noreferrer" className={styles.viewOnX}>
                  View on X
                </a>
              </div>
            </div>
          </div>

          {actionableTakeaways.length > 0 && (
            <div className={styles.takeawaysSection}>
              <h2 className={styles.takeawaysTitle}>Actionable Takeaways</h2>
              <div className={styles.takeawaysList}>
                {actionableTakeaways.map((takeaway, index) => (
                  <p key={index} className={styles.takeawayItem}>
                    • {takeaway}
                  </p>
                ))}
              </div>
            </div>
          )}

          <BookmarkDeckSection
            bookmarkKey={tweetId}
            authorName={authorName}
            content={primaryContent}
            forceShow
          />

          <div className={styles.chat}>
            <h2 className={styles.chatTitle}>Ask about this post</h2>
            <div className={styles.chips}>
              {PROMPT_CHIPS.map((chip) => (
                <button key={chip} type="button" className={styles.chip}>
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  } catch {
    return (
      <div className={styles.container}>
        <h1 className="text-xl font-bold">Bookmark not found</h1>
        <Link href={backHref} className="text-blue-500 hover:underline mt-4 inline-block">{backLabel}</Link>
      </div>
    );
  }
}
