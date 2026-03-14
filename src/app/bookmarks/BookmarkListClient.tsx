"use client";

import { useState } from "react";
import Link from "next/link";
import { User, LayoutGrid, List, MessageCircle } from "lucide-react";
import TodaysDigest from "@/components/dashboard/TodaysDigest";
import { useDashboard } from "@/contexts/DashboardContext";
import styles from "./page.module.css";

interface BookmarkWithInsight {
    id: string;
    tweet_id: string;
    content: string | null;
    summary: string | null;
    author_name: string | null;
    author_username: string | null;
    author_avatar_url: string | null;
    collection?: {
        id: string;
        name: string;
        color: string;
    } | null;
    insight?: {
        key_takeaways?: any;
        detailed_summary?: string | null;
        tags?: any;
    } | null;
}

export default function BookmarkListClient({
    initialBookmarks,
    title = "All Bookmarks"
}: {
    initialBookmarks: BookmarkWithInsight[],
    title?: string
}) {
    const [viewMode, setViewMode] = useState<"summary" | "original">("summary");
    const [viewLayout, setViewLayout] = useState<"grid" | "list">("grid");
    const { toggleAiSidebar } = useDashboard();

    return (
        <div className={styles.bookmarks}>
            {/* Header */}
            <div className={styles.header}>
                <h1 className={styles.title}>{title}</h1>

                <div className={styles.controls}>
                    {/* Content Toggle */}
                    <div className={`${styles.toggle} ${styles.modeToggle}`} id="view-toggle">
                        <button
                            onClick={() => setViewMode("summary")}
                            className={`${styles.toggleButton} ${viewMode === "summary" ? styles.toggleButtonActive : ""}`}
                        >
                            Summary
                        </button>
                        <button
                            onClick={() => setViewMode("original")}
                            className={`${styles.toggleButton} ${viewMode === "original" ? styles.toggleButtonActive : ""}`}
                        >
                            Actual
                        </button>
                    </div>

                    {/* Layout Toggle - Icon Only */}
                    <div className={`${styles.toggle} ${styles.layoutToggle}`}>
                        <button
                            onClick={() => setViewLayout("grid")}
                            className={`${styles.iconButton} ${viewLayout === "grid" ? styles.toggleButtonActive : ""}`}
                            aria-label="Grid View"
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button
                            onClick={() => setViewLayout("list")}
                            className={`${styles.iconButton} ${viewLayout === "list" ? styles.toggleButtonActive : ""}`}
                            aria-label="List View"
                        >
                            <List size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Today's Digest */}
            <TodaysDigest />

            {/* Bookmarks List */}
            <div className={viewLayout === "grid" ? styles.list : styles.listLayout}>
                {initialBookmarks.map((bookmark) => {
                    const oneLiner = Array.isArray(bookmark.insight?.key_takeaways)
                        ? bookmark.insight?.key_takeaways?.[0]
                        : null;

                    return (
                        <Link
                            href={`/bookmarks/${bookmark.tweet_id}`}
                            key={bookmark.id}
                            className={styles.bookmarkCard}
                        >
                            {/* Author */}
                            <div className={styles.author}>
                                {bookmark.author_avatar_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={bookmark.author_avatar_url}
                                        alt={bookmark.author_name || "Unknown"}
                                        className={styles.avatar}
                                    />
                                ) : (
                                    <div className={styles.avatar}>
                                        <User size={20} />
                                    </div>
                                )}

                                <div className={styles.authorInfo}>
                                    <span className={styles.authorName}>{bookmark.author_name || "Unknown"}</span>
                                    <span className={styles.authorHandle}>@{bookmark.author_username || "unknown"}</span>
                                </div>

                                {bookmark.collection && (
                                    <span
                                        className={styles.collectionBadge}
                                        style={{
                                            backgroundColor: `${bookmark.collection.color}15`,
                                            color: bookmark.collection.color
                                        }}
                                    >
                                        {bookmark.collection.name}
                                    </span>
                                )}
                            </div>

                            {/* Content */}
                            <div className={styles.content}>
                                {viewMode === "summary" ? (
                                    <>
                                        {oneLiner && <h3 className={styles.oneLiner}>{oneLiner}</h3>}
                                        <p className={styles.summaryText}>
                                            {bookmark.summary || bookmark.insight?.detailed_summary || bookmark.content || "No summary yet."}
                                        </p>
                                    </>
                                ) : (
                                    <p className={styles.originalText}>{bookmark.content || "No content available."}</p>
                                )}
                            </div>

                            {/* AI Icon - Visible on Hover */}
                            <button
                                className={styles.aiButton}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleAiSidebar();
                                }}
                                aria-label="Chat about this bookmark with AI"
                            >
                                <MessageCircle size={18} />
                            </button>
                        </Link>
                    );
                })}
            </div>

            {initialBookmarks.length === 0 && (
                <div className={styles.emptyState}>
                    <p className={styles.emptyTitle}>No bookmarks found</p>
                    <p className={styles.emptySubtitle}>Complete onboarding or sync your bookmarks to see them here.</p>
                </div>
            )}
        </div>
    );
}
