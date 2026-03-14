"use client";

import { useEffect } from "react";
import { FileText, MessageSquare, MessageCircle, ArrowRight, Sun, Calendar, Mail, Sparkles } from "lucide-react";
import styles from "./landing.module.css";
import Image from "next/image";
import Link from "next/link";

export default function LandingView() {
    // Register service worker
    useEffect(() => {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("/sw.js").catch((error) => {
                console.log("Service Worker registration failed:", error);
            });
        }
    }, []);

    const handleCTAClick = () => {
        // Track analytics event
        if (typeof window !== "undefined") {
            const events = JSON.parse(localStorage.getItem("booksmark_events") || "[]");
            events.push({
                event: "landing_cta",
                timestamp: new Date().toISOString(),
            });
            localStorage.setItem("booksmark_events", JSON.stringify(events));
        }
    };

    return (
        <main className={styles.main}>
            {/* Navigation */}
            <nav className={styles.nav}>
                <div className={styles.navContainer}>
                    <div className={styles.logo}>
                        <Image
                            src="/logo-full.png"
                            alt="Booksmark"
                            width={166}
                            height={38}
                            priority
                        />
                    </div>
                    <Link href="/login" className={styles.navGetStarted} onClick={handleCTAClick}>
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <h1 className={styles.headline}>
                        A passive <span className={styles.headlineAccent}>second brain</span> <br />
                        for your X bookmarks
                    </h1>

                    <p className={styles.subheadline}>
                        A passive second brain that wakes up when you’re ready.
                        Booksmark turns your X bookmarks into summaries, insights, and clarity — without breaking your flow.
                    </p>

                    <div className={styles.ctaGroup}>
                        <Link
                            href="/login"
                            className={styles.ctaPrimary}
                            onClick={handleCTAClick}
                        >
                            Get Started
                        </Link>
                        <Link
                            href="#how-it-works"
                            className={styles.ctaSecondary}
                        >
                            See how it works
                        </Link>
                    </div>
                </div>

                {/* Hero Visual */}
                <div className={styles.heroVisual}>
                    <Image
                        src="/images/booksmark_hero_process.png"
                        alt="Booksmark intelligent processing flow"
                        width={1200}
                        height={600}
                        priority
                        className={styles.heroImage}
                    />
                    {/* Decorative glow */}
                    <div className={styles.heroGlow} aria-hidden="true" />
                </div>
            </section>

            {/* Split Narrative Section */}
            <section className={styles.section}>
                <div className={styles.container}>

                    {/* Header (Left Aligned) */}
                    <div className={styles.narrativeHeader}>
                        <h2 className={styles.narrativeTitle}>Your bookmarks deserve better than silence.</h2>
                        <p className={styles.narrativeSubtext}>You didn’t save these to forget them.</p>
                    </div>

                    <div className={styles.narrativeGrid}>

                        {/* Left Panel: Noise */}
                        <div className={styles.narrativePanel} data-type="noise">
                            <span className={styles.panelLabel}>Your bookmarks today</span>
                            <div className={styles.noiseVisual}>
                                <div className={styles.noiseStack}>
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className={styles.noiseCard} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Transition Text */}
                        <div className={styles.narrativeTransition}>
                            <p>Saving is instant.<br />Understanding needs space.</p>
                        </div>

                        {/* Right Panel: Clarity */}
                        <div className={styles.narrativePanel} data-type="clarity">
                            <span className={styles.panelLabel}>When you’re ready</span>
                            <div className={styles.clarityVisual}>
                                <div className={styles.clarityCard}>
                                    <div className={styles.clarityHeader}>
                                        <div className={styles.cAvatar} />
                                        <div className={styles.cMeta}>
                                            <div className={styles.cLine} style={{ width: '60%' }} />
                                            <div className={styles.cLine} style={{ width: '40%' }} />
                                        </div>
                                    </div>

                                    <div className={styles.cSummaryWrapper}>
                                        <div className={styles.cLabel}>AI Summary</div>
                                        <div className={styles.cSummary}>
                                            <div className={styles.cTextLine} />
                                            <div className={styles.cTextLine} />
                                            <div className={styles.cTextLine} style={{ width: '80%' }} />
                                        </div>
                                    </div>

                                    <div className={styles.cActions}>
                                        <div className={styles.cChip}>Chat</div>
                                        <div className={styles.cChip}>Search</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    <p className={styles.narrativeClosing}>A passive second brain that wakes up when you’re ready.</p>
                </div>
            </section>

            {/* Reframe Section */}
            <section className={styles.reframeSection}>
                <div className={styles.container}>
                    <h2 className={styles.reframeTitle}>The problem isn’t too much content.</h2>
                    <p className={styles.reframeBody}>It’s thinking at the wrong time.</p>

                    <div className={styles.reframeGrid}>
                        <div className={styles.reframeCard}>
                            <span className={styles.modeLabel}>Scrolling Mode</span>
                            <p>You want speed, dopamine, and discovery.</p>
                        </div>
                        <div className={styles.reframeDivider}>
                            <ArrowRight size={24} />
                        </div>
                        <div className={styles.reframeCard} data-mode="thinking">
                            <span className={styles.modeLabel}>Thinking Mode</span>
                            <p>You want clarity, depth, and insight.</p>
                        </div>
                    </div>

                    <p className={styles.reframeConclusion}>Booksmark separates capture from cognition.</p>
                </div>
            </section>


            {/* Comparison Section */}
            <section className={styles.section}>
                <div className={styles.container}>
                    <div className={styles.comparisonGrid}>
                        <div className={styles.comparisonCard} data-type="without">
                            <h3 className={styles.comparisonTitle}>Without Booksmark</h3>
                            <ul className={styles.comparisonList}>
                                <li className={styles.cItem}>Endless bookmarks</li>
                                <li className={styles.cItem}>No search</li>
                                <li className={styles.cItem}>No summaries</li>
                                <li className={styles.cItem}>No reminders</li>
                                <li className={styles.cItem}>Forgotten ideas</li>
                            </ul>
                        </div>

                        <div className={styles.comparisonCard} data-type="with">
                            <h3 className={styles.comparisonTitle}>With Booksmark</h3>
                            <ul className={styles.comparisonList}>
                                <li className={styles.cItem}>AI summaries by default</li>
                                <li className={styles.cItem}>Natural language search</li>
                                <li className={styles.cItem}>Auto-organized collections</li>
                                <li className={styles.cItem}>Calm digests at your time</li>
                                <li className={styles.cItem}>Chat when you want depth</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className={styles.section} id="how-it-works">
                <div className={styles.container}>
                    <div className={styles.howContent}>
                        <h2 className={styles.sectionTitle}>Bookmark → Wait → Digest → Understand</h2>
                        <div className={styles.loopVisual}>
                            <div className={styles.loopStep}>
                                <div className={styles.loopCircle}>B</div>
                                <span className={styles.loopLabel}>Bookmark</span>
                            </div>
                            <div className={styles.loopLine} />
                            <div className={styles.loopStep}>
                                <div className={styles.loopCircle}>W</div>
                                <span className={styles.loopLabel}>Wait</span>
                            </div>
                            <div className={styles.loopLine} />
                            <div className={styles.loopStep}>
                                <div className={styles.loopCircle}>D</div>
                                <span className={styles.loopLabel}>Digest</span>
                            </div>
                            <div className={styles.loopLine} />
                            <div className={styles.loopStep}>
                                <div className={styles.loopCircle} style={{ background: '#7C3AED', color: 'white' }}>U</div>
                                <span className={styles.loopLabel}>Understand</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className={styles.section} style={{ background: '#FAFAFA' }}>
                <div className={styles.container}>
                    <div className={styles.featureGrid}>
                        <div className={styles.featureCard}>
                            <div className={styles.fIcon}><FileText size={24} /></div>
                            <h3>AI Summaries</h3>
                            <p>See only what matters. Switch to original when needed.</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.fIcon}><MessageCircle size={24} /></div>
                            <h3>Chat with Bookmarks</h3>
                            <p>Ask questions. Extract insights. One bookmark at a time.</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.fIcon}><MessageSquare size={24} /></div>
                            <h3>Natural Language Search</h3>
                            <p>“That thread about pricing psychology…”</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.fIcon}><Sparkles size={24} /></div>
                            <h3>Auto Collections</h3>
                            <p>Your bookmarks organize themselves.</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.fIcon}><Calendar size={24} /></div>
                            <h3>Digest on Your Schedule</h3>
                            <p>Daily, weekly, or custom — no noise.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className={styles.footer}>
                <div className={styles.footerContent}>
                    <p>© 2026 Booksmark</p>
                    <p>Built for intentional understanding</p>
                </div>
            </footer>
        </main>
    );
}
