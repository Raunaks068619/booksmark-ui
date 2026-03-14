"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Sparkles, Folder, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { idbGetAllBookmarks, StoredBookmark } from '@/lib/indexdb';
import Link from 'next/link';
import styles from './MorphingSearch.module.css';

interface SearchResult {
    type: 'bookmark' | 'collection' | 'insight';
    id: string;
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    href: string;
}

export default function MorphingSearch() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<StoredBookmark[]>([]);
    const [allBookmarks, setAllBookmarks] = useState<StoredBookmark[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const loadBookmarks = async () => {
            const bookmarks = await idbGetAllBookmarks();
            setAllBookmarks(bookmarks);
        };
        loadBookmarks();
    }, []);

    useEffect(() => {
        if (query.trim() === '') {
            setResults([]);
            return;
        }

        const filtered = allBookmarks.filter(b =>
            b.content?.toLowerCase().includes(query.toLowerCase()) ||
            b.summary?.toLowerCase().includes(query.toLowerCase()) ||
            b.author_name?.toLowerCase().includes(query.toLowerCase())
        );
        setResults(filtered.slice(0, 8));
    }, [query, allBookmarks]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            document.body.style.overflow = 'hidden';
        } else {
            setQuery('');
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    const handleToggle = () => setIsOpen(!isOpen);

    const containerVariants = {
        closed: {
            width: '100%',
            maxWidth: '640px',
            height: '56px',
            borderRadius: '28px',
            margin: '0 auto',
            backgroundColor: 'var(--color-surface)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
        },
        open: {
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            borderRadius: '0px',
            position: 'fixed',
            top: 0,
            left: 0,
            margin: 0,
            zIndex: 1000,
            backgroundColor: 'var(--color-background)',
            boxShadow: 'none',
        }
    };

    return (
        <div className={styles.wrapper}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={styles.backdrop}
                        onClick={handleToggle}
                    />
                )}
            </AnimatePresence>

            <motion.div
                layout
                initial="closed"
                animate={isOpen ? "open" : "closed"}
                variants={containerVariants}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className={styles.container}
            >
                <div className={styles.searchHeader}>
                    <div className={styles.inputWrapper}>
                        <Search
                            size={isOpen ? 32 : 20}
                            className={styles.searchIcon}
                            strokeWidth={isOpen ? 2.5 : 2}
                        />
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={isOpen ? "Start typing..." : "Search your bookmarks with natural language..."}
                            className={`${styles.input} ${isOpen ? styles.inputOpen : ''}`}
                            onClick={() => !isOpen && setIsOpen(true)}
                        />
                    </div>
                    {isOpen && (
                        <button onClick={handleToggle} className={styles.closeBtn}>
                            <X size={24} />
                        </button>
                    )}
                </div>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ delay: 0.2 }}
                            className={styles.resultsArea}
                        >
                            {query.trim() === '' ? (
                                <div className={styles.emptyState}>
                                    <Sparkles size={48} className={styles.sparkleIcon} />
                                    <h3>Intelligent Search</h3>
                                    <p>Find anything across your collections, summaries, and original posts.</p>
                                </div>
                            ) : (
                                <div className={styles.resultsGrid}>
                                    <div className={styles.column}>
                                        <h4 className={styles.columnTitle}>Bookmarks</h4>
                                        {results.map((b) => (
                                            <Link key={b.tweet_id} href={`/bookmarks/${b.tweet_id}`} className={styles.resultItem} onClick={handleToggle}>
                                                <div className={styles.iconBox}>
                                                    <Search size={16} />
                                                </div>
                                                <div className={styles.resultInfo}>
                                                    <span className={styles.resultTitle}>{b.author_name}</span>
                                                    <span className={styles.resultSubtitle}>{b.summary || b.content?.slice(0, 60)}...</span>
                                                </div>
                                            </Link>
                                        ))}
                                        {results.length === 0 && <p className={styles.noResults}>No matches found</p>}
                                    </div>

                                    <div className={styles.column}>
                                        <h4 className={styles.columnTitle}>Quick Actions</h4>
                                        <div className={styles.actionList}>
                                            <Link href="/collections" className={styles.actionItem} onClick={handleToggle}>
                                                <Folder size={18} />
                                                <span>Browse Collections</span>
                                                <ArrowRight size={14} className={styles.arrow} />
                                            </Link>
                                            <Link href="/bookmarks" className={styles.actionItem} onClick={handleToggle}>
                                                <Search size={18} />
                                                <span>View All Bookmarks</span>
                                                <ArrowRight size={14} className={styles.arrow} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
