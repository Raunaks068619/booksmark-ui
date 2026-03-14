"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, User, MessageCircle, BookType, Star } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useDashboard } from "@/contexts/DashboardContext";
import { MOCK_EXPLORE_ITEMS, MockExploreItem } from "@/lib/constants";
import styles from "./page.module.css";

type ExampleBookmark = {
    id: string;
    content: string;
    authorName: string;
    authorHandle: string;
    authorAvatar: string | null;
};

type ExampleSummary = {
    summary: string;
    oneLiner: string;
};

const EXAMPLE_BOOKMARKS: ExampleBookmark[] = [
    {
        id: "mock_1",
        content: "Execution beats expertise. Ship early, ship often, learn from feedback.",
        authorName: "Paul Graham",
        authorHandle: "paulg",
        authorAvatar: "https://unavatar.io/twitter/paulg",
    },
    {
        id: "mock_2",
        content: "Your first 10 customers should be people you can email directly.",
        authorName: "Sahil Lavingia",
        authorHandle: "shl",
        authorAvatar: "https://unavatar.io/twitter/shl",
    },
    {
        id: "mock_3",
        content: "Niche down until it hurts, then niche down some more.",
        authorName: "Pieter Levels",
        authorHandle: "levelsio",
        authorAvatar: "https://unavatar.io/twitter/levelsio",
    },
    {
        id: "mock_4",
        content: "Compound interest applies to knowledge too.",
        authorName: "James Clear",
        authorHandle: "jamesclear",
        authorAvatar: "https://unavatar.io/twitter/jamesclear",
    },
    {
        id: "mock_5",
        content: "Consistency is more important than intensity.",
        authorName: "Sahil Bloom",
        authorHandle: "SahilBloom",
        authorAvatar: "https://unavatar.io/twitter/SahilBloom",
    },
    {
        id: "mock_6",
        content: "Start now. Don't wait for perfect conditions.",
        authorName: "Tim Ferriss",
        authorHandle: "tferriss",
        authorAvatar: "https://unavatar.io/twitter/tferriss",
    },
    {
        id: "mock_7",
        content: "Teaching is the best way to deepen understanding.",
        authorName: "Naval Ravikant",
        authorHandle: "naval",
        authorAvatar: "https://unavatar.io/twitter/naval",
    },
    {
        id: "mock_8",
        content: "Great writing is the result of great thinking.",
        authorName: "David Perell",
        authorHandle: "david_perell",
        authorAvatar: "https://unavatar.io/twitter/david_perell",
    },
    {
        id: "mock_9",
        content: "Deep work is a superpower in a distracted world.",
        authorName: "Cal Newport",
        authorHandle: "calnewport",
        authorAvatar: "https://unavatar.io/twitter/calnewport",
    },
];

const EXAMPLE_SUMMARIES: Record<string, ExampleSummary> = {
    mock_1: {
        oneLiner: "Action and iteration create better outcomes than over-planning.",
        summary: "• Ship early\n• Learn from user feedback\n• Prioritize execution",
    },
    mock_2: {
        oneLiner: "Direct outreach beats scale in the earliest stage.",
        summary: "• Talk to users directly\n• Optimize for learning\n• Build for real pain",
    },
    mock_3: {
        oneLiner: "Strong products start with narrow, specific audiences.",
        summary: "• Define a clear persona\n• Solve one sharp problem\n• Expand later",
    },
    mock_4: {
        oneLiner: "Knowledge compounds with consistency over time.",
        summary: "• Small daily habits\n• Long-term edge\n• Repetition compounds",
    },
    mock_5: {
        oneLiner: "Sustained consistency beats occasional spikes of effort.",
        summary: "• Daily cadence matters\n• Build momentum\n• Keep process simple",
    },
    mock_6: {
        oneLiner: "Progress starts when you act before conditions are perfect.",
        summary: "• Start now\n• Improve in motion\n• Avoid perfection traps",
    },
    mock_7: {
        oneLiner: "Explaining ideas reveals understanding gaps quickly.",
        summary: "• Teach to learn\n• Clarify core concepts\n• Strengthen recall",
    },
    mock_8: {
        oneLiner: "Writing is a thinking tool, not just communication.",
        summary: "• Write to clarify\n• Simplify to understand\n• Create knowledge assets",
    },
    mock_9: {
        oneLiner: "Focused deep work is a durable competitive advantage.",
        summary: "• Protect focus blocks\n• Reduce context switching\n• Do hard things first",
    },
};

const EXPLORE_BOOKMARKS: Record<string, string[]> = {
    explore_1: ["mock_1", "mock_2", "mock_3"],
    explore_2: ["mock_7", "mock_8", "mock_9"],
    explore_3: ["mock_4", "mock_5", "mock_6"],
};

function ExploreDetailContent({ item, itemId }: { item: MockExploreItem; itemId: string }) {
    const { toggleAiSidebar } = useDashboard();

    const bookmarkIds = EXPLORE_BOOKMARKS[itemId] || [];
    const bookmarks = bookmarkIds
        .map((id) => EXAMPLE_BOOKMARKS.find((b) => b.id === id))
        .filter(Boolean) as ExampleBookmark[];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Link href="/explore" className={styles.backButton}>
                    <ArrowLeft size={20} />
                    <span>Back to Explore</span>
                </Link>

                <div className={styles.headerContent}>
                    <div className={styles.headerInfo}>
                        <span className={`${styles.badge} ${item.type === "collection" ? styles.badgeCollection : styles.badgePost}`}>
                            {item.type === "collection" ? (
                                <>
                                    <BookType size={14} strokeWidth={2} />
                                    <span>Collection</span>
                                </>
                            ) : (
                                <>
                                    <Star size={14} strokeWidth={2} />
                                    <span>Trending</span>
                                </>
                            )}
                        </span>
                        <h1 className={styles.title}>{item.title}</h1>
                        <p className={styles.description}>{item.description}</p>
                        <div className={styles.meta}>
                            <span className={styles.metaAuthor}>Curated by {item.author}</span>
                            <span className={styles.metaStat}>{item.bookmarks} bookmarks</span>
                            <span className={styles.metaStat}>{item.saves} saves</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.postsGrid}>
                {bookmarks.map((bookmark) => {
                    const summary = EXAMPLE_SUMMARIES[bookmark.id];

                    return (
                        <article key={bookmark.id} className={styles.postCard}>
                            <div className={styles.postHeader}>
                                <div className={styles.author}>
                                    {bookmark.authorAvatar ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={bookmark.authorAvatar}
                                            alt={bookmark.authorName}
                                            className={styles.avatar}
                                        />
                                    ) : (
                                        <div className={styles.avatarPlaceholder}>
                                            <User size={20} />
                                        </div>
                                    )}
                                    <div className={styles.authorInfo}>
                                        <span className={styles.authorName}>{bookmark.authorName}</span>
                                        <span className={styles.authorHandle}>@{bookmark.authorHandle}</span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.postContent}>
                                {summary ? (
                                    <>
                                        <h3 className={styles.oneLiner}>{summary.oneLiner}</h3>
                                        <p className={styles.summaryText}>{summary.summary}</p>
                                    </>
                                ) : (
                                    <p className={styles.originalText}>{bookmark.content}</p>
                                )}
                            </div>

                            <button
                                className={styles.chatButton}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleAiSidebar();
                                }}
                                aria-label="Chat about this tweet with AI"
                            >
                                <MessageCircle size={18} />
                            </button>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}

export default function ExploreDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const itemId = resolvedParams.id;
    const item = MOCK_EXPLORE_ITEMS.find((e) => e.id === itemId);

    if (!item) {
        return (
            <DashboardLayout>
                <div className={styles.container}>
                    <p>Explore item not found.</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <ExploreDetailContent item={item} itemId={itemId} />
        </DashboardLayout>
    );
}
