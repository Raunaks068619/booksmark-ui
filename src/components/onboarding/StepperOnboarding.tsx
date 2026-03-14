"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Twitter, Search, Sparkles, Brain, Zap, Wand2, Lock, Bot } from "lucide-react";
import Image from "next/image";
import styles from "./stepper.module.css";
import { MOCK_SEARCH_SUGGESTIONS, type InsightCard } from "@/lib/constants";

type Step = 1 | 2 | 3;

interface StepperOnboardingProps {
    initialStep?: Step;
    userProfile?: {
        name?: string;
        avatarUrl?: string;
    };
}

export default function StepperOnboarding({ initialStep = 1, userProfile }: StepperOnboardingProps) {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<Step>(initialStep);
    const [isAnimating, setIsAnimating] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Step 2 states
    const [isLoading, setIsLoading] = useState(false);
    const [loadingStatus, setLoadingStatus] = useState("");
    const [insights, setInsights] = useState<InsightCard[]>([]);
    const [bookmarkCount, setBookmarkCount] = useState(0);
    const [authorCount, setAuthorCount] = useState(0);

    // Fetch bookmarks when entering step 2
    useEffect(() => {
        if (currentStep === 2 && insights.length === 0 && !isLoading) {
            fetchBookmarks();
        }
    }, [currentStep]);

    const fetchBookmarks = async () => {
        setIsLoading(true);
        setLoadingStatus("Fetching your bookmarks...");

        try {
            const response = await fetch("/api/bookmarks/sync", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Failed to sync bookmarks");
            }

            setLoadingStatus("Generating AI summaries...");

            const data = await response.json();

            // Transform bookmarks to insight cards
            const insightCards: InsightCard[] = data.bookmarks.slice(0, 3).map((b: any) => ({
                authorName: b.author_name || "Unknown",
                authorHandle: b.author_username || "unknown",
                authorAvatarUrl: b.author_avatar_url,
                content: b.content,
                summary: b.summary || b.content,
            }));

            console.log({ insightCards });


            setInsights(insightCards);
            setBookmarkCount(data.bookmarks.length);

            // Count unique authors
            const uniqueAuthors = new Set(data.bookmarks.map((b: any) => b.author_id));
            setAuthorCount(uniqueAuthors.size);
        } catch (error) {
            console.error("Error fetching bookmarks:", error);
            setLoadingStatus("Error loading bookmarks. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleNext = async () => {
        if (isAnimating) return;

        if (currentStep === 3) {
            // Mark onboarding as complete before going to bookmarks
            try {
                await fetch("/api/onboarding/complete", { method: "POST" });
            } catch (error) {
                console.error("Failed to mark onboarding complete:", error);
            }
            router.push("/bookmarks");
            return;
        }

        setIsAnimating(true);
        setTimeout(() => {
            setCurrentStep((prev) => (prev + 1) as Step);
            setIsAnimating(false);
        }, 300);
    };


    const handlePrevious = () => {
        if (isAnimating || currentStep === 1) return;

        setIsAnimating(true);
        setTimeout(() => {
            setCurrentStep((prev) => (prev - 1) as Step);
            setIsAnimating(false);
        }, 300);
    };

    const handleConnect = () => {
        // Redirect to X OAuth
        window.location.href = "/api/auth/x/login";
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <header className={styles.header}>
                <div className={styles.logo}>
                    <Image src="/icons/icon-192.png" alt="Booksmark" width={32} height={32} />
                    <span className={styles.logoText}>Booksmark</span>
                </div>

                {/* Step Indicator */}
                <div className={styles.steps}>
                    {([1, 2, 3] as Step[]).map((step) => (
                        <div
                            key={step}
                            className={`${styles.step} ${currentStep >= step ? styles.stepActive : ""} ${currentStep === step ? styles.stepCurrent : ""}`}
                        >
                            {step}
                        </div>
                    ))}
                </div>

                {/* Profile Icon */}
                <div className={styles.profile}>
                    {userProfile?.avatarUrl ? (
                        <img
                            src={userProfile.avatarUrl.replace('_normal', '_400x400')}
                            alt={userProfile.name || "User"}
                            className={styles.profileImage}
                        />
                    ) : (
                        <div className={styles.profileIcon}>
                            {userProfile?.name?.[0] || "U"}
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className={`${styles.main} ${isAnimating ? styles.animating : ""}`}>
                {/* Step 1: Connect X */}
                {currentStep === 1 && (
                    <div className={styles.stepContent}>
                        <div className={styles.stepIcon}>
                            <svg viewBox="0 0 24 24" width="51" height="51" fill="#FFFFFF">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                        </div>
                        <h1 className={styles.title}>Connect Your X Account</h1>
                        <p className={styles.subtitle}>
                            Sync your bookmarks and let our AI transform them into actionable wisdom
                        </p>

                        <div className={styles.features}>
                            <div className={styles.feature}>
                                <span className={styles.featureIcon}>
                                    <Lock size={20} strokeWidth={2} />
                                </span>
                                <span>Read-only access</span>
                            </div>
                            <div className={styles.feature}>
                                <span className={styles.featureIcon}>
                                    <Zap size={20} strokeWidth={2} />
                                </span>
                                <span>Instant AI summaries</span>
                            </div>
                            <div className={styles.feature}>
                                <span className={styles.featureIcon}>
                                    <Bot size={20} strokeWidth={2} />
                                </span>
                                <span>Smart categorization</span>
                            </div>
                        </div>

                        <button onClick={handleConnect} className={styles.primaryButton}>
                            Connect X Account
                        </button>
                    </div>
                )}

                {/* Step 2: AI Summary */}
                {currentStep === 2 && (
                    <div className={styles.stepContent}>
                        {isLoading ? (
                            // Loading State
                            <div className={styles.loadingState}>
                                <div className={styles.aiIcon}>
                                    <Sparkles size={48} strokeWidth={1.5} className="animate-pulse-slow" />
                                </div>
                                <h1 className={styles.title}>Analyzing Your Bookmarks</h1>
                                <p className={styles.subtitle}>{loadingStatus}</p>
                                <div className="spinner" style={{ width: 40, height: 40, margin: "24px auto" }} />
                            </div>
                        ) : (
                            // Results State
                            <>
                                <div className={styles.aiHeader}>
                                    <div className={styles.aiIcon}>
                                        <Sparkles size={48} strokeWidth={1.5} />
                                    </div>
                                    <h1 className={styles.title}>Your Insights, Decoded</h1>
                                    <p className={styles.subtitle}>
                                        Our AI analyzed {bookmarkCount} of your bookmarks. Here's what we found:
                                    </p>
                                </div>

                                <div className={styles.insightCards}>
                                    {insights.map((insight, i) => (
                                        <div key={i} className={styles.insightCard}>
                                            <div className={styles.insightGlow} />
                                            <div className={styles.insightAuthor}>
                                                {insight.authorAvatarUrl ? (
                                                    <img
                                                        src={insight.authorAvatarUrl.replace('_normal', '_400x400')}
                                                        alt={insight.authorName}
                                                        className={styles.insightAvatarImage}
                                                    />
                                                ) : (
                                                    <span className={styles.insightAvatar}>{insight.authorName[0]}</span>
                                                )}
                                                <span className={styles.insightName}>{insight.authorName}</span>
                                            </div>
                                            <div className={styles.insightContent}>
                                                <p className={styles.insightText}>{insight.summary}</p>
                                                <div className={styles.aiBadge}>
                                                    <Wand2 size={12} className={styles.aiBadgeIcon} />
                                                    <span>AI Generated</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={styles.aiStats}>
                                    <div className={styles.stat}>
                                        <div className={styles.statNumber}>{bookmarkCount}</div>
                                        <div className={styles.statLabel}>Bookmarks</div>
                                    </div>
                                    <div className={styles.stat}>
                                        <div className={styles.statNumber}>{authorCount}</div>
                                        <div className={styles.statLabel}>Authors</div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Step 3: Natural Language Search */}
                {currentStep === 3 && (
                    <div className={styles.stepContent}>
                        <div className={styles.searchHeader}>
                            <div className={styles.searchIcon}>
                                <Search size={48} strokeWidth={1.5} />
                            </div>
                            <h1 className={styles.title}>Search Like You Think</h1>
                            <p className={styles.subtitle}>
                                Ask anything in natural language—we'll find the answer in your bookmarks
                            </p>
                        </div>

                        <div className={styles.searchDemo}>
                            <input
                                type="text"
                                placeholder="Try: How to start a SaaS business?"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={styles.searchInput}
                            />

                            {!searchQuery && (
                                <div className={styles.suggestions}>
                                    <div className={styles.suggestionsLabel}>Popular searches:</div>
                                    {MOCK_SEARCH_SUGGESTIONS.slice(0, 3).map((suggestion, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSearchQuery(suggestion)}
                                            className={styles.suggestion}
                                        >
                                            {suggestion}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {searchQuery && (
                                <div className={styles.searchResults}>
                                    <div className={styles.resultsHeader}>Found {insights.length || 3} relevant bookmarks</div>
                                    {insights.slice(0, 3).map((insight, i) => (
                                        <div key={i} className={styles.resultCard}>
                                            <div className={styles.resultAuthor}>@{insight.authorHandle}</div>
                                            <div className={styles.resultContent}>{insight.summary}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Bottom Navigation - Only show for steps 2 and 3 */}
            {currentStep !== 1 && !isLoading && (
                <footer className={styles.footer}>
                    <button
                        onClick={handlePrevious}
                        disabled={isAnimating}
                        className={styles.backButton}
                    >
                        ← Previous
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={isAnimating}
                        className={styles.nextButton}
                    >
                        {currentStep === 3 ? "Finish →" : "Next →"}
                    </button>
                </footer>
            )}
        </div>
    );
}
