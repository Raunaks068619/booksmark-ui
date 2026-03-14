"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Flame,
  Snowflake,
  Clock,
  Library,
  Zap,
  CheckCircle2,
  BrainCircuit,
  CornerDownRight,
  TrendingUp,
  BookMarked,
  Compass,
  Ghost,
  Heart,
} from "lucide-react";
import styles from "./TodaysDigest.module.css";
import { useDashboard } from "@/contexts/DashboardContext";

export type DigestState =
  | "GHOST_LIBRARY"
  | "FIRST_DIGEST"
  | "SPARSE_RETURNER"
  | "REGULAR_VISITOR"
  | "LAPSED_USER"
  | "GHOST_SAVER"
  | "DEEP_RETURNER";

interface TodaysDigestProps {
  initialState?: DigestState;
}

export default function TodaysDigest({ initialState = "REGULAR_VISITOR" }: TodaysDigestProps) {
  const { setAiSidebarOpen } = useDashboard();
  const [activeState, setActiveState] = useState<DigestState>(initialState);
  const [isMarkedRead, setIsMarkedRead] = useState(false);

  const handleChat = () => setAiSidebarOpen(true);

  /* ═══════ State 1: Ghost Library ═══════
     Mood: Empty, encouraging, hopeful — soft warm gradient
  */
  const renderGhostLibrary = () => (
    <div className={`${styles.card} ${styles.ghostLibrary}`}>
      <div className={styles.cardGlow} />
      <div className={styles.topLabel}>
        <Ghost size={14} /> Getting Started
      </div>
      <h2 className={styles.heading}>Your library is waiting</h2>
      <p className={styles.desc}>
        Save 3 bookmarks to unlock your first personalized digest. Every great library starts with a single save.
      </p>

      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: "33%" }} />
      </div>
      <div className={styles.progressLabel}>
        <span>1 of 3 saved</span>
        <span>2 more to go</span>
      </div>

      <button className={`${styles.ctaBtn} ${styles.ctaWarm}`}>
        <BookMarked size={14} /> Explore popular collections
      </button>
    </div>
  );

  /* ═══════ State 2: First Digest ═══════
     Mood: Celebration, discovery — vibrant purple/pink gradient
  */
  const renderFirstDigest = () => (
    <div className={`${styles.card} ${styles.firstDigest}`}>
      <div className={styles.cardGlow} />
      <div className={styles.topLabel}>
        <Sparkles size={14} /> Your First Digest
      </div>
      <h2 className={styles.heading}>You&apos;re building something beautiful ✨</h2>
      <p className={styles.desc}>
        4 saves in 2 days — we&apos;re already seeing a pattern in your interests.
      </p>

      <div className={styles.patternCard}>
        <div className={styles.patternIcon}>
          <BrainCircuit size={22} />
        </div>
        <div className={styles.patternBody}>
          <div className={styles.patternTitle}>Pattern Unlocked</div>
          <div className={styles.patternText}>
            Your saves lean towards <em>productivity frameworks</em> and <em>mental models</em> — you&apos;re building a toolkit for execution.
          </div>
        </div>
      </div>

      <button className={`${styles.ctaBtn} ${styles.ctaPurple}`} onClick={handleChat}>
        <Sparkles size={14} /> Chat with your library
      </button>
    </div>
  );

  /* ═══════ State 3: Sparse Returner ═══════
     Mood: Gentle, rediscovery — cool blue tones
  */
  const renderSparseReturner = () => (
    <div className={`${styles.card} ${styles.sparseReturner}`}>
      <div className={styles.cardGlow} />
      <div className={styles.topLabel}>
        <Compass size={14} /> Rediscovery
      </div>
      <h2 className={styles.heading}>You saved something curious 5 days ago</h2>
      <p className={styles.desc}>
        Before diving into new content, revisit the seed you planted.
      </p>

      <div className={styles.quoteCard}>
        <div className={styles.quoteAccent} />
        <div className={styles.quoteInner}>
          <div className={styles.quoteText}>
            &ldquo;The gap between knowing and doing is bigger than the gap between ignorance and knowledge. Execution beats expertise.&rdquo;
          </div>
          <div className={styles.quoteMeta}>
            <span>Paul Graham</span>
            <span>·</span>
            <span>2 min read</span>
          </div>
        </div>
      </div>

      <div className={styles.nudge}>
        <TrendingUp size={13} />
        Save 1 more this week to unlock your full weekly analysis.
      </div>
    </div>
  );

  /* ═══════ State 4: Regular Visitor ═══════
     Mood: Active, productive — clean white with warm streak accent
  */
  const renderRegularVisitor = () => (
    <div className={`${styles.card} ${styles.regularVisitor}`}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <div className={styles.topLabel}>
            <Sparkles size={14} /> Today&apos;s Digest
          </div>
          <h2 className={styles.heading}>Welcome back</h2>
          <p className={styles.desc} style={{ marginBottom: 0 }}>
            3 highlights from your recent saves.
          </p>
        </div>
        <div className={styles.badgeColumn}>
          <div className={`${styles.badge} ${styles.badgeAmber}`}>
            <Flame size={13} fill="currentColor" /> 4 Day Streak
          </div>
          <div className={styles.badgeSub}>
            <Snowflake size={11} /> 1 freeze left
          </div>
        </div>
      </div>

      <div className={styles.digestList}>
        {[
          { title: "Small habits compound", desc: "20 pages/day = 240 books in a decade. Consistency beats intensity." },
          { title: "Execution > Expertise", desc: "Ship fast, learn from feedback — doing beats knowing." },
          { title: "Direct outreach works", desc: "Your first 10 customers should be people you can email directly." },
        ].map((item, i) => (
          <div key={i} className={styles.digestRow} onClick={handleChat}>
            <div className={styles.digestBullet}><CornerDownRight size={16} /></div>
            <div className={styles.digestRowBody}>
              <div className={styles.digestRowTitle}>{item.title}</div>
              <div className={styles.digestRowDesc}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  /* ═══════ State 5: Lapsed User ═══════
     Mood: Warm welcome, nostalgia — amber/warm gradient
  */
  const renderLapsedUser = () => (
    <div className={`${styles.card} ${styles.lapsedUser}`}>
      <div className={styles.cardGlow} />
      <div className={styles.topLabel}>
        <Heart size={14} /> Welcome Back
      </div>
      <h2 className={styles.heading}>Your library waited for you.</h2>
      <p className={styles.desc}>
        Your second brain kept thinking while you were away. Here&apos;s a gem that connects to your last saves.
      </p>

      <div className={styles.gemGrid}>
        <div className={styles.gemBox}>
          <div className={styles.gemTag}><Clock size={11} /> Saved 45 days ago</div>
          <div className={styles.gemBody}>
            &ldquo;Don&apos;t build for everyone. Build for a specific person with a specific problem.&rdquo; — Pieter Levels
          </div>
        </div>
        <div className={`${styles.gemBox} ${styles.gemBoxHighlight}`}>
          <div className={styles.gemTag}><TrendingUp size={11} /> The Connection</div>
          <div className={styles.gemBody}>
            This connects to your saves about early customers. <strong>Niche focus</strong> makes outreach 10x more effective.
          </div>
        </div>
      </div>

      <button className={`${styles.ctaBtn} ${styles.ctaPurple}`} onClick={handleChat}>
        <Sparkles size={14} /> Explore this connection
      </button>
    </div>
  );

  /* ═══════ State 6: Ghost Saver ═══════
     Mood: Energetic, urgent — bold with pops of blue
  */
  const renderGhostSaver = () => (
    <div className={`${styles.card} ${styles.ghostSaver}`}>
      <div className={styles.cardGlow} />
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <div className={styles.topLabel}>
            <Zap size={14} /> Quick Mode
          </div>
          <h2 className={styles.heading}>You&apos;re a great curator.</h2>
          <p className={styles.desc} style={{ marginBottom: 0 }}>
            147 unread = 147 minutes of knowledge. Start with 3 today.
          </p>
        </div>
        <div className={`${styles.badge} ${styles.badgeRed}`}>
          8% Read
        </div>
      </div>

      <div className={styles.quickGrid}>
        {[
          "Teaching solidifies understanding",
          "Protect focus from distractions",
          "Schedules reveal true priorities",
        ].map((title, i) => (
          <div key={i} className={styles.quickItem}>
            <div className={styles.quickItemTime}><Clock size={11} /> 60 sec</div>
            <div className={styles.quickItemTitle}>{title}</div>
          </div>
        ))}
      </div>

      {!isMarkedRead ? (
        <button className={`${styles.ctaBtn} ${styles.ctaGhost}`} onClick={() => setIsMarkedRead(true)}>
          <CheckCircle2 size={14} /> Mark older items as read (guilt-free)
        </button>
      ) : (
        <div className={styles.successMsg}>
          <CheckCircle2 size={14} /> 144 items marked as read. Clean slate!
        </div>
      )}
    </div>
  );

  /* ═══════ State 7: Deep Returner ═══════
     Mood: Deep, intellectual, premium — dark navy/indigo
  */
  const renderDeepReturner = () => (
    <div className={`${styles.card} ${styles.deepReturner}`}>
      <div className={styles.cardGlow} />
      <div className={styles.topLabel}>
        <BrainCircuit size={14} /> Full Library Review
      </div>
      <h2 className={styles.heading}>Your second brain missed you.</h2>
      <p className={styles.desc}>
        It&apos;s been a month. We synthesized your entire library into a core thesis.
      </p>

      <div className={styles.thesisCard}>
        <div className={styles.thesisIcon}>
          <Sparkles size={22} />
        </div>
        <div className={styles.thesisBody}>
          &ldquo;Your ultimate goal isn&apos;t just productivity — it&apos;s building leverage. You collect mental models on focus and tactical execution to maximize the impact of your rare deep work hours.&rdquo;
        </div>
        <div className={styles.thesisFooter}>
          <span>Synthesized from 42 bookmarks</span>
          <button className={styles.reviewBtn} onClick={handleChat}>
            Review Full Analysis
          </button>
        </div>
      </div>
    </div>
  );

  const renderCurrentState = () => {
    switch (activeState) {
      case "GHOST_LIBRARY": return renderGhostLibrary();
      case "FIRST_DIGEST": return renderFirstDigest();
      case "SPARSE_RETURNER": return renderSparseReturner();
      case "REGULAR_VISITOR": return renderRegularVisitor();
      case "LAPSED_USER": return renderLapsedUser();
      case "GHOST_SAVER": return renderGhostSaver();
      case "DEEP_RETURNER": return renderDeepReturner();
      default: return renderRegularVisitor();
    }
  };

  return (
    <div className={styles.digestContainer}>
      {/* Debug Panel */}
      <div className={styles.debugPanel}>
        <span className={styles.debugLabel}>State</span>
        <select
          className={styles.debugSelect}
          value={activeState}
          onChange={(e) => {
            setActiveState(e.target.value as DigestState);
            setIsMarkedRead(false);
          }}
        >
          <option value="GHOST_LIBRARY">01 · Ghost Library — 0-2 saves, brand new user</option>
          <option value="FIRST_DIGEST">02 · First Digest — 3-9 saves, within first 3 days</option>
          <option value="SPARSE_RETURNER">03 · Sparse Returner — 1-5 saves, 3+ days since last visit</option>
          <option value="REGULAR_VISITOR">04 · Regular Visitor — 10-50 saves, visited within 7 days</option>
          <option value="LAPSED_USER">05 · Lapsed User — any saves, 7-30 days since last visit</option>
          <option value="GHOST_SAVER">06 · Ghost Saver — 50+ saves, &lt;10% read rate</option>
          <option value="DEEP_RETURNER">07 · Deep Returner — any saves, 30+ days since last visit</option>
        </select>
      </div>

      {renderCurrentState()}
    </div>
  );
}
