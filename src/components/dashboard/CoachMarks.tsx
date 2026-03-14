"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./CoachMarks.module.css";

interface Step {
    id: string;
    targetId: string;
    title: string;
    content: string;
}

const TOUR_STEPS: Step[] = [
    {
        id: "step1",
        targetId: "view-toggle",
        title: "Switch Your View",
        content: "Toggle between AI-generated summaries and the original content of your bookmarks.",
    },
    {
        id: "step2",
        targetId: "search-bar",
        title: "Natural Language Search",
        content: "Search for anything using natural language. For example, 'productivity threads' or 'design tips'.",
    },
    {
        id: "step3",
        targetId: "nav-collections",
        title: "Your Collections",
        content: "Browse your bookmarks organized by themes and topics in custom collections.",
    },
    {
        id: "step4",
        targetId: "nav-schedule",
        title: "Digest Schedule",
        content: "Configure when and how often you'd like to receive your personalized bookmark digests.",
    },
];

export default function CoachMarks() {
    const pathname = usePathname();
    const [currentStepIndex, setCurrentStepIndex] = useState(-1);
    const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Only show coach marks if coming from onboarding flow (indicated by show_tour flag)
        if (pathname === "/bookmarks") {
            const shouldShowTour = localStorage.getItem("show_tour");

            if (shouldShowTour === "true") {
                // Consume the flag so it doesn't show again on simple navigation back to bookmarks
                localStorage.removeItem("show_tour");

                // Start tour after a short delay to ensure elements are rendered
                const timer = setTimeout(() => {
                    setCurrentStepIndex(0);
                }, 1500);
                return () => clearTimeout(timer);
            }
        }
    }, [pathname]);

    useEffect(() => {
        if (currentStepIndex >= 0 && currentStepIndex < TOUR_STEPS.length) {
            const step = TOUR_STEPS[currentStepIndex];
            const element = document.getElementById(step.targetId);

            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const updateCoords = () => {
                    const rect = element.getBoundingClientRect();
                    setCoords({
                        top: rect.top + window.scrollY,
                        left: rect.left + window.scrollX,
                        width: rect.width,
                        height: rect.height,
                    });
                };

                updateCoords();
                window.addEventListener('resize', updateCoords);
                return () => window.removeEventListener('resize', updateCoords);
            } else {
                // If element not found, skip to next or end
                handleNext();
            }
        } else if (currentStepIndex >= TOUR_STEPS.length) {
            setCoords(null);
        }
    }, [currentStepIndex]);

    const handleNext = () => {
        if (currentStepIndex < TOUR_STEPS.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handlePrevious = () => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(prev => prev - 1);
        }
    };

    const handleSkip = () => {
        handleComplete();
    };

    const handleComplete = () => {
        setCurrentStepIndex(-1);
        setCoords(null);
        localStorage.setItem("coach_marks_completed", "true");
    };

    if (currentStepIndex === -1 || !coords) return null;

    const currentStep = TOUR_STEPS[currentStepIndex];

    return (
        <div className={styles.overlay}>
            {/* Spotlight Effect */}
            <div
                className={styles.spotlight}
                style={{
                    top: coords.top - 8,
                    left: coords.left - 8,
                    width: coords.width + 16,
                    height: coords.height + 16,
                }}
            />

            {/* Tooltip */}
            <div
                ref={tooltipRef}
                className={styles.tooltip}
                style={{
                    top: coords.top + coords.height + 20,
                    left: Math.min(window.innerWidth - 320, Math.max(20, coords.left + coords.width / 2 - 150)),
                }}
            >
                <div className={styles.header}>
                    <span className={styles.stepIndicator}>Step {currentStepIndex + 1} of {TOUR_STEPS.length}</span>
                    <button className={styles.skipBtn} onClick={handleSkip}>Skip tour</button>
                </div>
                <h3 className={styles.title}>{currentStep.title}</h3>
                <p className={styles.content}>{currentStep.content}</p>
                <div className={styles.footer}>
                    {currentStepIndex > 0 && (
                        <button className={styles.prevBtn} onClick={handlePrevious}>
                            Previous
                        </button>
                    )}
                    <button className={styles.nextBtn} onClick={handleNext}>
                        {currentStepIndex === TOUR_STEPS.length - 1 ? "Finish" : "Next"}
                    </button>
                </div>
                <div className={styles.arrow} style={{ left: '50%', transform: 'translateX(-50%)' }} />
            </div>
        </div>
    );
}
