"use client";

import Link from "next/link";
import { BookType, Star, Bookmark as BookmarkIcon, Save } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { MOCK_EXPLORE_ITEMS } from "@/lib/constants";
import styles from "./page.module.css";

export default function ExplorePage() {
    return (
        <DashboardLayout>
            <div className={styles.explore}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Explore</h1>
                </div>

                <div className={styles.grid}>
                    {MOCK_EXPLORE_ITEMS.map((item) => (
                        <Link href={`/explore/${item.id}`} key={item.id} className={styles.card}>
                            <div className={styles.cardHeader}>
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
                            </div>

                            <h3 className={styles.cardTitle}>{item.title}</h3>
                            <p className={styles.cardDescription}>{item.description}</p>

                            <div className={styles.cardFooter}>
                                <div className={styles.author}>
                                    <div className={styles.avatar}>{item.author[0]}</div>
                                    <span className={styles.authorName}>{item.author}</span>
                                </div>

                                <div className={styles.stats}>
                                    <span className={styles.stat}>
                                        <span className={styles.statIcon}>
                                            <BookmarkIcon size={16} strokeWidth={2} />
                                        </span>
                                        {item.bookmarks}
                                    </span>
                                    <span className={styles.stat}>
                                        <span className={styles.statIcon}>
                                            <Save size={16} strokeWidth={2} />
                                        </span>
                                        {item.saves}
                                    </span>
                                </div>
                            </div>

                            <button
                                className={styles.saveButton}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    alert("Saved!");
                                }}
                            >
                                Save Collection
                            </button>
                        </Link>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
