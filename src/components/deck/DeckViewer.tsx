"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  X,
  MoreHorizontal,
  Download,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Lightbulb,
  Target,
  Link2,
  Rocket,
} from "lucide-react";
import styles from "./DeckViewer.module.css";
import { DeckSlide } from "@/lib/deckUtils";

interface DeckViewerProps {
  slides: DeckSlide[];
  title?: string;
}

/* ─── Slide accent gradients ─── */
const SLIDE_GRADIENTS: Record<string, string> = {
  title: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  core: "linear-gradient(135deg, #2d1b69 0%, #1a1a2e 100%)",
  insight: "linear-gradient(135deg, #0a2647 0%, #144272 100%)",
  connection: "linear-gradient(135deg, #1a1a2e 0%, #2d3436 100%)",
  action: "linear-gradient(135deg, #1e0533 0%, #3c1053 100%)",
};

const SLIDE_ICONS: Record<string, React.ReactNode> = {
  title: <Sparkles size={18} />,
  core: <Target size={18} />,
  insight: <Lightbulb size={18} />,
  connection: <Link2 size={18} />,
  action: <Rocket size={18} />,
};

/* ─── Main Export ─── */
export default function DeckViewer({ slides, title = "Visual Deck" }: DeckViewerProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [playMode, setPlayMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Play mode auto-advance
  useEffect(() => {
    if (playMode) {
      playTimerRef.current = setInterval(() => {
        setActiveSlide((prev) => {
          if (prev >= slides.length - 1) {
            setPlayMode(false);
            return prev;
          }
          return prev + 1;
        });
      }, 4000);
    }
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [playMode, slides.length]);

  // Keyboard nav for modal/play
  useEffect(() => {
    if (!modalOpen && !playMode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setActiveSlide((p) => Math.max(0, p - 1));
      if (e.key === "ArrowRight") setActiveSlide((p) => Math.min(slides.length - 1, p + 1));
      if (e.key === "Escape") {
        if (playMode) setPlayMode(false);
        else setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalOpen, playMode, slides.length]);

  const openModal = (index?: number) => {
    if (index !== undefined) setActiveSlide(index);
    setModalOpen(true);
  };

  const startPlay = () => {
    setPlayMode(true);
    setActiveSlide(0);
  };

  const slide = slides[activeSlide];

  /* ─── Slide Card Renderer (shared between modal & play) ─── */
  const renderSlideContent = (s: DeckSlide, large = false) => {
    const typeLabel =
      s.type === "title" ? "Overview"
      : s.type === "core" ? "Core Idea"
      : s.type === "insight" ? "Key Insight"
      : s.type === "connection" ? "Connections"
      : "Take Action";

    // ── Full-slide AI image (NotebookLM style) — large view only ──
    // The entire slide is a single Imagen-generated image: cream bg, navy text,
    // orange accent, flat illustration. Just render as <img>, no text overlay.
    if (large && s.imageUrl) {
      return (
        <div className={styles.slideFullImageWrap}>
          <img
            src={s.imageUrl}
            alt={s.title}
            className={styles.slideFullImage}
          />
        </div>
      );
    }

    // ── Split layout: text left / SVG infographic right (large view only) ──
    if (large && s.svgContent) {
      return (
        <div
          className={`${styles.slideLarge} ${styles.slideSplitLayout}`}
          style={{ background: SLIDE_GRADIENTS[s.type] || SLIDE_GRADIENTS.title }}
        >
          {/* Left: text panel */}
          <div className={styles.slideTextPanel}>
            <div className={styles.slideTypeBar}>
              <span className={styles.slideTypeIcon}>{SLIDE_ICONS[s.type]}</span>
              <span className={styles.slideTypeLabel}>{typeLabel}</span>
            </div>
            <h3 className={styles.slideTitleLarge}>{s.title}</h3>
            {s.quote && <blockquote className={styles.slideQuote}>{s.quote}</blockquote>}
            <p className={styles.slideBody}>{s.content}</p>
            {s.meta && <div className={styles.slideMeta}>{s.meta}</div>}
          </div>

          {/* Right: SVG infographic panel */}
          <div className={styles.slideSvgPanel}>
            <div
              className={styles.svgWrapper}
              dangerouslySetInnerHTML={{ __html: s.svgContent }}
            />
          </div>
        </div>
      );
    }

    // ── Default rendering: gradient bg (small tiles + large without SVG) ──
    return (
      <div
        className={`${large ? styles.slideLarge : styles.slidePreview}${s.imageUrl ? ` ${styles.slideHasImage}` : ""}`}
        style={
          s.imageUrl
            ? {
                backgroundImage: `url(${s.imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : { background: SLIDE_GRADIENTS[s.type] || SLIDE_GRADIENTS.title }
        }
      >
        {/* Legacy bottom vignette for slides that still have imageUrl */}
        {s.imageUrl && <div className={styles.slideImageOverlay} />}

        <div className={styles.slideTextContent}>
          <div className={styles.slideTypeBar}>
            <span className={styles.slideTypeIcon}>{SLIDE_ICONS[s.type]}</span>
            <span className={styles.slideTypeLabel}>{typeLabel}</span>
          </div>
          <h3 className={large ? styles.slideTitleLarge : styles.slideTitleSmall}>{s.title}</h3>
          {large && s.quote && (
            <blockquote className={styles.slideQuote}>{s.quote}</blockquote>
          )}
          {large && <p className={styles.slideBody}>{s.content}</p>}
          {large && s.meta && <div className={styles.slideMeta}>{s.meta}</div>}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* ═══════════ LAYER 1: Inline Tile Strip ═══════════ */}
      <div className={styles.tileStrip}>
        {/* Header */}
        <div className={styles.tileHeader}>
          <div className={styles.tileHeaderLeft}>
            <Sparkles size={16} className={styles.tileHeaderIcon} />
            <span className={styles.tileTitle}>{title}</span>
            <span className={styles.tileMeta}>{slides.length} slides</span>
          </div>
          <div className={styles.tileControls}>
            <button className={styles.controlBtn} onClick={startPlay} aria-label="Play slideshow">
              <Play size={16} />
            </button>
            <button className={styles.controlBtn} onClick={() => openModal()} aria-label="Expand">
              <Maximize2 size={16} />
            </button>
            <div className={styles.menuWrapper}>
              <button className={styles.controlBtn} onClick={() => setMenuOpen(!menuOpen)} aria-label="More options">
                <MoreHorizontal size={16} />
              </button>
              {menuOpen && (
                <>
                  <div className={styles.menuBackdrop} onClick={() => setMenuOpen(false)} />
                  <div className={styles.menu}>
                    <button className={styles.menuItem} onClick={() => setMenuOpen(false)}>
                      <Download size={14} /> Download as PDF
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Horizontal tile scroll */}
        <div className={styles.tilesScroll}>
          {slides.map((s, i) => (
            <button
              key={i}
              className={`${styles.tile} ${i === activeSlide ? styles.tileActive : ""}`}
              onClick={() => openModal(i)}
            >
              {renderSlideContent(s)}
            </button>
          ))}
        </div>

        {/* Feedback */}
        <div className={styles.feedback}>
          <button className={styles.feedbackBtn}>
            <ThumbsUp size={14} /> Good content
          </button>
          <button className={styles.feedbackBtn}>
            <ThumbsDown size={14} /> Bad content
          </button>
        </div>
      </div>

      {/* ═══════════ LAYER 2: Expanded Modal ═══════════ */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            {/* Modal top bar */}
            <div className={styles.modalTopBar}>
              <div className={styles.modalTopBarLeft}>
                <span className={styles.modalTitle}>{title}</span>
                <span className={styles.modalSubtitle}>
                  {activeSlide + 1} of {slides.length}
                </span>
              </div>
              <div className={styles.modalTopBarRight}>
                <button className={styles.modalControl} onClick={startPlay} aria-label="Play">
                  <Play size={16} />
                </button>
                <button className={styles.modalControl} onClick={() => setMenuOpen(!menuOpen)} aria-label="More">
                  <MoreHorizontal size={16} />
                </button>
                <button className={styles.modalControl} onClick={() => setModalOpen(false)} aria-label="Close">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Modal body */}
            <div className={styles.modalBody}>
              {/* Main slide area */}
              <div className={styles.modalSlideArea}>
                <button
                  className={styles.modalArrow}
                  onClick={() => setActiveSlide((p) => Math.max(0, p - 1))}
                  disabled={activeSlide === 0}
                >
                  <ChevronLeft size={24} />
                </button>

                <div className={styles.modalSlideContainer}>
                  {renderSlideContent(slide, true)}
                </div>

                <button
                  className={styles.modalArrow}
                  onClick={() => setActiveSlide((p) => Math.min(slides.length - 1, p + 1))}
                  disabled={activeSlide === slides.length - 1}
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              {/* Thumbnail sidebar */}
              <div className={styles.thumbSidebar}>
                {slides.map((s, i) => (
                  <button
                    key={i}
                    className={`${styles.thumb} ${i === activeSlide ? styles.thumbActive : ""}`}
                    onClick={() => setActiveSlide(i)}
                  >
                    <div className={styles.thumbNumber}>{i + 1}</div>
                    {renderSlideContent(s)}
                  </button>
                ))}
              </div>
            </div>

            {/* Modal feedback */}
            <div className={styles.modalFooter}>
              <button className={styles.feedbackBtn}>
                <ThumbsUp size={14} /> Good content
              </button>
              <button className={styles.feedbackBtn}>
                <ThumbsDown size={14} /> Bad content
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ LAYER 3: Play Mode ═══════════ */}
      {playMode && (
        <div className={styles.playOverlay}>
          <div className={styles.playControls}>
            <button className={styles.playControlBtn} onClick={() => setPlayMode(false)}>
              <Pause size={20} />
            </button>
            <span className={styles.playCounter}>
              {activeSlide + 1} / {slides.length}
            </span>
            <button className={styles.playControlBtn} onClick={() => setPlayMode(false)}>
              <X size={20} />
            </button>
          </div>

          <div className={styles.playSlide}>
            {renderSlideContent(slide, true)}
          </div>

          {/* Progress dots */}
          <div className={styles.playDots}>
            {slides.map((_, i) => (
              <div
                key={i}
                className={`${styles.playDot} ${i === activeSlide ? styles.playDotActive : ""} ${i < activeSlide ? styles.playDotDone : ""}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
