"use client";

import React from 'react';
import { Sparkles, MessageCircle, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './BookmarkCard.module.css';

interface BookmarkCardProps {
    authorName: string;
    authorHandle: string;
    authorAvatarUrl?: string | null;
    content: string;
    summary?: string | null;
    takeaways?: string[] | null;
    tweetId: string;
    accentColor?: string;
    displayMode?: 'summary' | 'original';
    href?: string;
}

const BookmarkCard: React.FC<BookmarkCardProps> = ({
    authorName,
    authorHandle,
    authorAvatarUrl,
    content,
    summary,
    takeaways,
    tweetId,
    accentColor = '#6366F1',
    displayMode = 'summary',
    href
}) => {
    const isSummaryMode = displayMode === 'summary';
    const router = useRouter();

    const handleCardClick = () => {
        router.push(href || `/bookmarks/${tweetId}`);
    };

    const handleActionClick = (e: React.MouseEvent) => {
        e.stopPropagation();
    };

    return (
        <div
            className={styles.card}
            style={{ '--accent-color': accentColor } as any}
            onClick={handleCardClick}
        >
            <div className={styles.header}>
                <div className={styles.author}>
                    {authorAvatarUrl ? (
                        <img src={authorAvatarUrl} alt={authorName} className={styles.avatar} />
                    ) : (
                        <div className={styles.avatarPlaceholder} style={{ backgroundColor: accentColor }}>
                            {authorName?.[0] || 'U'}
                        </div>
                    )}
                    <div className={styles.authorDetails}>
                        <div className={styles.authorName}>{authorName}</div>
                        <div className={styles.authorHandle}>@{authorHandle}</div>
                    </div>
                </div>
                {isSummaryMode && (
                    <div className={styles.aiBadge}>
                        <Sparkles size={11} />
                        AI
                    </div>
                )}
            </div>

            <div className={styles.content}>
                {isSummaryMode ? (
                    <div className={styles.summaryContent}>
                        <p className={styles.summaryText}>
                            {summary || 'Insight from this post'}
                        </p>
                        {takeaways && takeaways.length > 0 && (
                            <ul className={styles.takeaways}>
                                {takeaways.slice(0, 3).map((item, idx) => (
                                    <li key={idx} className={styles.takeawayItem}>
                                        <span className={styles.takeawayDot}>•</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className={styles.text}>{content}</p>
                )}
            </div>

            <div className={styles.footer} onClick={handleActionClick}>
                <button className={styles.chatButton}>
                    <MessageCircle size={14} />
                    <span>Chat</span>
                </button>
                <a
                    href={`https://x.com/i/status/${tweetId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.postLink}
                >
                    View on X <ExternalLink size={14} />
                </a>
            </div>
        </div>
    );
};

export default BookmarkCard;
