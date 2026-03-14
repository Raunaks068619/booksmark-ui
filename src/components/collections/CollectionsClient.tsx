"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap, TrendingUp, Brain, PenTool, Folder, ArrowRight, Plus, X, Search, Check } from "lucide-react";
import { COLLECTION_ICON_MAP, getCollectionDesign } from "@/lib/constants";
import styles from "@/app/collections/page.module.css";
import { useRouter } from "next/navigation";

interface Collection {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    count: number;
}

interface Bookmark {
    id: string;
    content: string | null;
    author_name: string | null;
    author_username: string | null;
}

interface CollectionsClientProps {
    initialCollections: Collection[];
    bookmarks: Bookmark[];
}

const ICON_OPTIONS = [
    { key: "folder", label: "Folder", Icon: Folder },
    { key: "zap", label: "Lightning", Icon: Zap },
    { key: "trending-up", label: "Trending", Icon: TrendingUp },
    { key: "brain", label: "Brain", Icon: Brain },
    { key: "pen-tool", label: "Writing", Icon: PenTool },
] as const;

const COLOR_OPTIONS = [
    "#7C3AED",
    "#10B981",
    "#F59E0B",
    "#3B82F6",
    "#EF4444",
    "#EC4899",
    "#14B8A6",
    "#111827",
] as const;

export default function CollectionsClient({ initialCollections, bookmarks }: CollectionsClientProps) {
    const router = useRouter();

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [step, setStep] = useState(1);
    const [collectionName, setCollectionName] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBookmarks, setSelectedBookmarks] = useState<string[]>([]);
    const [selectedIcon, setSelectedIcon] = useState<string>("folder");
    const [selectedColor, setSelectedColor] = useState<string>("#7C3AED");

    const filteredBookmarks = bookmarks.filter(b =>
        (b.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.author_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.author_username?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const toggleBookmark = (id: string) => {
        setSelectedBookmarks(prev =>
            prev.includes(id) ? prev.filter(bid => bid !== id) : [...prev, id]
        );
    };

    const handleCreate = async () => {
        // In a real app, this would be an API call
        console.log("Creating collection:", { name: collectionName, bookmarks: selectedBookmarks });

        try {
            const response = await fetch('/api/collections/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: collectionName,
                    bookmarkIds: selectedBookmarks,
                    icon: selectedIcon,
                    color: selectedColor,
                })
            });

            if (response.ok) {
                const data = await response.json();
                router.push(`/collections/${data.id}`);
            } else {
                // Fallback or error handling
                setIsModalOpen(false);
                router.refresh();
            }
        } catch (error) {
            console.error("Failed to create collection:", error);
            setIsModalOpen(false);
        }
    };

    const resetModal = () => {
        setIsModalOpen(false);
        setStep(1);
        setCollectionName("");
        setSelectedBookmarks([]);
        setSearchQuery("");
        setSelectedIcon("folder");
        setSelectedColor("#7C3AED");
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Collections</h1>
                <button className={styles.createButton} onClick={() => setIsModalOpen(true)}>
                    <Plus size={24} />
                </button>
            </div>

            <div className={styles.masonryGrid}>
                {initialCollections.map((collection, index) => {
                    const fallbackDesign = getCollectionDesign(collection.name, index);
                    const iconKey = collection.icon || fallbackDesign.icon;
                    const color = collection.color || fallbackDesign.color;
                    const Icon = COLLECTION_ICON_MAP[iconKey] || Folder;

                    return (
                        <Link
                            key={collection.id}
                            href={`/collections/${collection.id}`}
                            className={styles.card}
                            style={{ "--accent-color": color } as any}
                        >
                            <div className={styles.cardHeader}>
                                <div className={styles.leftSection}>
                                    <div className={styles.iconWrapper} style={{ backgroundColor: `${color}15` }}>
                                        <Icon size={32} strokeWidth={1.5} />
                                    </div>

                                    <div className={styles.headerInfo}>
                                        <h3 className={styles.cardName}>{collection.name}</h3>
                                        <span className={styles.countText}>
                                            {collection.count || 0} posts
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.rightSection}>
                                    {collection.name === "Tech" || collection.name === "Philosophy" ? (
                                        <div className={styles.newBadge}>
                                            {collection.name === "Tech" ? "3 NEW" : "2 NEW"}
                                        </div>
                                    ) : null}
                                    <div className={styles.hoverArrow}>
                                        <ArrowRight size={20} />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Create Collection Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={resetModal}>
                    <div
                        className={`${styles.modalContent} ${step === 2 ? styles.modalContentLarge : ''}`}
                        onClick={e => e.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <h2>{step === 1 ? "New Collection" : "Add bookmarks"}</h2>
                            <button onClick={resetModal} className={styles.closeBtn}>
                                <X size={24} />
                            </button>
                        </div>

                        {step === 1 ? (
                            <div className={styles.step1}>
                                <label className={styles.label}>Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Inspiration, recipes..."
                                    className={styles.input}
                                    value={collectionName}
                                    onChange={e => setCollectionName(e.target.value)}
                                    autoFocus
                                />

                                <div className={styles.selectionSection}>
                                    <label className={styles.label}>Icon</label>
                                    <div className={styles.iconGrid}>
                                        {ICON_OPTIONS.map((option) => {
                                            const OptionIcon = option.Icon;
                                            const isSelected = selectedIcon === option.key;
                                            return (
                                                <button
                                                    key={option.key}
                                                    type="button"
                                                    className={`${styles.iconOption} ${isSelected ? styles.iconOptionSelected : ''}`}
                                                    onClick={() => setSelectedIcon(option.key)}
                                                >
                                                    <OptionIcon size={18} />
                                                    <span>{option.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className={styles.selectionSection}>
                                    <label className={styles.label}>Color</label>
                                    <div className={styles.colorRow}>
                                        {COLOR_OPTIONS.map((color) => (
                                            <button
                                                key={color}
                                                type="button"
                                                className={`${styles.colorOption} ${selectedColor === color ? styles.colorOptionSelected : ''}`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => setSelectedColor(color)}
                                                aria-label={`Select color ${color}`}
                                            >
                                                {selectedColor === color && <Check size={14} color="white" strokeWidth={3} />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className={styles.modalFooter}>
                                    <button
                                        className={styles.primaryBtn}
                                        disabled={!collectionName.trim()}
                                        onClick={() => setStep(2)}
                                    >
                                        Continue
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.step2}>
                                <div className={styles.searchBar}>
                                    <Search size={18} className={styles.searchIcon} />
                                    <input
                                        type="text"
                                        placeholder="Search your bookmarks..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                    />
                                </div>

                                <div className={styles.bookmarksList}>
                                    {filteredBookmarks.map(bookmark => (
                                        <div
                                            key={bookmark.id}
                                            className={`${styles.bookmarkItem} ${selectedBookmarks.includes(bookmark.id) ? styles.selected : ''}`}
                                            onClick={() => toggleBookmark(bookmark.id)}
                                        >
                                            <div className={styles.checkbox}>
                                                {selectedBookmarks.includes(bookmark.id) && <Check size={14} color="white" strokeWidth={3} />}
                                            </div>
                                            <div className={styles.bookmarkText}>
                                                <div className={styles.bookmarkAuthor}>{bookmark.author_name || bookmark.author_username || "Unknown"}</div>
                                                <div className={styles.bookmarkSnippet}>{bookmark.content}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={styles.modalFooter}>
                                    <div className={styles.selectedCount}>
                                        {selectedBookmarks.length} selected
                                    </div>
                                    <button
                                        className={styles.primaryBtn}
                                        onClick={handleCreate}
                                    >
                                        Create Collection
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
