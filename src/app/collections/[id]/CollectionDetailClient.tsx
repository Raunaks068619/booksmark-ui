"use client";

import { useState } from "react";
import { ArrowLeft, Search, Filter, MoreVertical } from 'lucide-react';
import Link from 'next/link';
import BookmarkCard from '@/components/dashboard/BookmarkCard';
import styles from './page.module.css';

interface BookmarkWithInsight {
    id: string;
    tweet_id: string;
    content: string | null;
    summary: string | null;
    author_name: string | null;
    author_username: string | null;
    author_avatar_url: string | null;
    insight?: {
        key_takeaways: any;
    };
}

interface CollectionDetailClientProps {
    collection: { id: string; name: string };
    bookmarks: BookmarkWithInsight[];
    design: { color: string };
}

export default function CollectionDetailClient({
    collection,
    bookmarks: collectionBookmarks,
    design
}: CollectionDetailClientProps) {
    const [viewMode, setViewMode] = useState<"summary" | "original">("summary");

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Link href="/collections" className={styles.backButton}>
                    <ArrowLeft size={20} />
                    <span>Back to Collections</span>
                </Link>

                <div className={styles.headerContent}>
                    <div className={styles.collectionInfo}>
                        <div
                            className={styles.iconWrapper}
                            style={{
                                backgroundColor: `${design.color}15`,
                                color: design.color
                            }}
                        >
                            <span className={styles.iconLetter}>{collection.name[0]}</span>
                        </div>
                        <div>
                            <h1 className={styles.title}>{collection.name}</h1>
                            <p className={styles.subtitle}>{collectionBookmarks.length} curated insights</p>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <div className={styles.toggleContainer}>
                            <button
                                onClick={() => setViewMode("summary")}
                                className={`${styles.toggleBtn} ${viewMode === "summary" ? styles.toggleBtnActive : ""}`}
                            >
                                Summary
                            </button>
                            <button
                                onClick={() => setViewMode("original")}
                                className={`${styles.toggleBtn} ${viewMode === "original" ? styles.toggleBtnActive : ""}`}
                            >
                                Original
                            </button>
                        </div>
                        <div className={styles.searchWrapper}>
                            <Search size={18} className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search in collection..."
                                className={styles.searchInput}
                            />
                        </div>
                        <button className={styles.iconButton}>
                            <Filter size={18} />
                        </button>
                        <button className={styles.iconButton}>
                            <MoreVertical size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <div className={styles.bookmarksGrid}>
                {collectionBookmarks.map((bookmark) => (
                    <BookmarkCard
                        key={bookmark.id}
                        authorName={bookmark.author_name || 'Anonymous'}
                        authorHandle={bookmark.author_username || 'unknown'}
                        authorAvatarUrl={bookmark.author_avatar_url}
                        content={bookmark.content || ''}
                        summary={bookmark.summary}
                        takeaways={bookmark.insight?.key_takeaways as string[]}
                        tweetId={bookmark.tweet_id}
                        accentColor={design.color}
                        displayMode={viewMode}
                        href={`/collections/${collection.id}/bookmarks/${bookmark.tweet_id}`}
                    />
                ))}
                {collectionBookmarks.length === 0 && (
                    <div className="col-span-full p-20 text-center saas-card border-dashed">
                        <p className="text-gray-400 italic">No bookmarks in this collection yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
