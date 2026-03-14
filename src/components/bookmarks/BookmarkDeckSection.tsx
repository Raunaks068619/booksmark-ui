"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import DeckViewer from "@/components/deck/DeckViewer";
import { useDashboard } from "@/contexts/DashboardContext";
import { DeckSlide, isDeckEligible } from "@/lib/deckUtils";
import styles from "./BookmarkDeckSection.module.css";

interface BookmarkDeckSectionProps {
    bookmarkKey: string;
    authorName: string;
    content: string;
    forceShow?: boolean;
}

export default function BookmarkDeckSection({ bookmarkKey, authorName, content, forceShow = false }: BookmarkDeckSectionProps) {
    const { startDeckGeneration, setDeckReady, getDeckJob } = useDashboard();
    const eligible = isDeckEligible({ content: content || "" });
    const deckJob = getDeckJob(bookmarkKey);
    const deckStatus = deckJob?.status || "idle";
    const deckSlides = deckJob?.slides || [];
    const checkedRef = useRef(false);
    const [provider, setProvider] = useState<"openai-svg" | "openai-img" | "vertex-img">("openai-img");

    // On mount: silently check the DB for an existing ready deck.
    // If found, pre-populate the context so the deck renders immediately (no CTA needed).
    useEffect(() => {
        if (checkedRef.current) return;      // only run once per mount
        if (deckJob) return;                  // already in context (generating / ready / failed)
        checkedRef.current = true;

        fetch(`/api/deck/check?tweetId=${encodeURIComponent(bookmarkKey)}`)
            .then((r) => r.json())
            .then((data) => {
                if (data.found && Array.isArray(data.slides) && data.slides.length > 0) {
                    setDeckReady(bookmarkKey, authorName || "Author", data.slides as DeckSlide[]);
                }
            })
            .catch(() => {
                // Silent fail — just show the CTA as normal
            });
    }, [bookmarkKey, authorName, deckJob, setDeckReady]);

    if (!forceShow && !eligible) {
        return null;
    }

    const handleGenerateDeck = () => {
        startDeckGeneration(bookmarkKey, authorName || "Author", async (): Promise<DeckSlide[]> => {
            const response = await fetch("/api/deck/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tweetId: bookmarkKey, provider }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({ error: "Unknown error" }));
                throw new Error(err.error || "Deck generation failed");
            }

            const data = await response.json();
            return data.slides as DeckSlide[];
        });
    };

    return (
        <section className={styles.deckSection}>
            {deckStatus === "idle" && (
                <div className={styles.deckCta}>
                    <div className={styles.deckCtaIcon}>
                        <Sparkles size={24} />
                    </div>
                    <div className={styles.deckCtaText}>
                        <h3 className={styles.deckCtaTitle}>Visual Deck</h3>
                        <p className={styles.deckCtaDesc}>
                            Too long to re-read? Get key ideas as a visual deck in about 60 seconds.
                        </p>
                        <div style={{ marginTop: "16px", padding: "12px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", gap: "10px" }}>
                            {/* Visual style row */}
                            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                                <label style={{ fontSize: "12px", fontWeight: "600", color: "#374151", minWidth: "72px" }}>Visual Style:</label>
                                <select
                                    value={provider}
                                    onChange={(e) => setProvider(e.target.value as "openai-svg" | "openai-img" | "vertex-img")}
                                    style={{
                                        padding: "6px 10px",
                                        borderRadius: "6px",
                                        border: "1px solid #d1d5db",
                                        fontSize: "12px",
                                        cursor: "pointer",
                                        backgroundColor: "#ffffff",
                                        fontWeight: "500"
                                    }}
                                >
                                    <option value="openai-img">🎨 AI Slides — OpenAI (gpt-image-1)</option>
                                    <option value="vertex-img">🖼️ AI Slides — Google (Imagen 4)</option>
                                    <option value="openai-svg">✨ SVG Infographics (fast)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <button className={styles.deckCtaButton} onClick={handleGenerateDeck}>
                        <Sparkles size={16} />
                        Generate Deck
                    </button>
                </div>
            )}

            {deckStatus === "generating" && (
                <div className={styles.deckGenerating}>
                    <div className={styles.deckGenSpinner}>
                        <Loader2 size={24} className={styles.spinnerIcon} />
                    </div>
                    <p className={styles.deckGenText}>
                        Generating your visual deck. You can keep browsing and open it once ready.
                    </p>
                    <div className={styles.deckGenBar}>
                        <div className={styles.deckGenBarFill} />
                    </div>
                </div>
            )}

            {deckStatus === "ready" && deckSlides.length > 0 && (
                <div>
                    <DeckViewer slides={deckSlides} title={`Key Ideas from ${authorName || "Author"}`} />
                    <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                            <label style={{ fontSize: "12px", color: "#666", minWidth: "96px" }}>Regenerate with:</label>
                            <select
                                value={provider}
                                onChange={(e) => setProvider(e.target.value as "openai-svg" | "openai-img" | "vertex-img")}
                                style={{
                                    padding: "6px 10px",
                                    borderRadius: "6px",
                                    border: "1px solid #ddd",
                                    fontSize: "12px",
                                    cursor: "pointer",
                                    backgroundColor: "#ffffff"
                                }}
                            >
                                <option value="openai-img">🎨 AI Slides — OpenAI (gpt-image-1)</option>
                                <option value="vertex-img">🖼️ AI Slides — Google (Imagen 4)</option>
                                <option value="openai-svg">✨ SVG Infographics (fast)</option>
                            </select>
                        </div>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                            <button
                                onClick={handleGenerateDeck}
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "6px",
                                    border: "1px solid #ddd",
                                    background: "#f3f4f6",
                                    fontSize: "12px",
                                    cursor: "pointer",
                                    transition: "all 0.2s"
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = "#e5e7eb";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = "#f3f4f6";
                                }}
                            >
                                🔄 Regenerate
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deckStatus === "failed" && (
                <div className={styles.deckCta}>
                    <div className={styles.deckCtaIcon}>
                        <Sparkles size={24} />
                    </div>
                    <div className={styles.deckCtaText}>
                        <h3 className={styles.deckCtaTitle}>Visual Deck</h3>
                        <p className={styles.deckCtaDesc}>
                            Generation failed. Check your AI keys or try again.
                        </p>
                    </div>
                    <button className={styles.deckCtaButton} onClick={handleGenerateDeck}>
                        <Sparkles size={16} />
                        Retry
                    </button>
                </div>
            )}
        </section>
    );
}
