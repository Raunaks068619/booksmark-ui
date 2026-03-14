"use client";

import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from "react";
import { DeckSlide } from "@/lib/deckUtils";

export interface Toast {
    id: string;
    message: string;
    type: "success" | "info";
    action?: { label: string; href: string };
    durationMs?: number;
}

export interface DeckJob {
    bookmarkId: string;
    bookmarkAuthor: string;
    status: "generating" | "ready" | "failed";
    slides: DeckSlide[];
    error?: string;
}

interface DashboardContextType {
    aiSidebarOpen: boolean;
    setAiSidebarOpen: (open: boolean) => void;
    toggleAiSidebar: () => void;
    deckJobs: Record<string, DeckJob>;
    startDeckGeneration: (bookmarkId: string, authorName: string, generateFn: () => Promise<DeckSlide[]>) => void;
    /** Pre-populate a deck as ready — used when loading an existing deck from the DB on mount */
    setDeckReady: (bookmarkId: string, authorName: string, slides: DeckSlide[]) => void;
    getDeckJob: (bookmarkId: string) => DeckJob | undefined;
    toasts: Toast[];
    addToast: (toast: Omit<Toast, "id">) => void;
    removeToast: (id: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: ReactNode }) {
    const [aiSidebarOpen, setAiSidebarOpen] = useState(false);
    const [deckJobs, setDeckJobs] = useState<Record<string, DeckJob>>({});
    const [toasts, setToasts] = useState<Toast[]>([]);
    const toastIdRef = useRef(0);

    const toggleAiSidebar = () => setAiSidebarOpen((prev) => !prev);

    const addToast = useCallback((toast: Omit<Toast, "id">) => {
        const id = `toast-${++toastIdRef.current}`;
        const newToast: Toast = { ...toast, id };
        setToasts((prev) => [...prev, newToast]);

        const duration = toast.durationMs || 6000;
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const startDeckGeneration = useCallback(
        (bookmarkId: string, authorName: string, generateFn: () => Promise<DeckSlide[]>) => {
            setDeckJobs((prev) => ({
                ...prev,
                [bookmarkId]: { bookmarkId, bookmarkAuthor: authorName, status: "generating", slides: [] },
            }));

            generateFn()
                .then((slides) => {
                    setDeckJobs((prev) => ({
                        ...prev,
                        [bookmarkId]: { ...prev[bookmarkId], status: "ready", slides },
                    }));

                    addToast({
                        message: `Deck for ${authorName} is ready!`,
                        type: "success",
                        action: { label: "View Deck", href: `/bookmarks/${bookmarkId}` },
                        durationMs: 8000,
                    });
                })
                .catch((err: unknown) => {
                    const message = err instanceof Error ? err.message : "Deck generation failed";
                    console.error("[DashboardContext] Deck generation error:", err);
                    setDeckJobs((prev) => ({
                        ...prev,
                        [bookmarkId]: { ...prev[bookmarkId], status: "failed", error: message },
                    }));
                    addToast({
                        message: `Couldn't generate deck: ${message}`,
                        type: "info",
                        durationMs: 6000,
                    });
                });
        },
        [addToast]
    );

    const setDeckReady = useCallback(
        (bookmarkId: string, authorName: string, slides: DeckSlide[]) => {
            setDeckJobs((prev) => ({
                ...prev,
                [bookmarkId]: { bookmarkId, bookmarkAuthor: authorName, status: "ready", slides },
            }));
        },
        []
    );

    const getDeckJob = useCallback(
        (bookmarkId: string) => deckJobs[bookmarkId],
        [deckJobs]
    );

    return (
        <DashboardContext.Provider
            value={{
                aiSidebarOpen,
                setAiSidebarOpen,
                toggleAiSidebar,
                deckJobs,
                startDeckGeneration,
                setDeckReady,
                getDeckJob,
                toasts,
                addToast,
                removeToast,
            }}
        >
            {children}
        </DashboardContext.Provider>
    );
}

export function useDashboard() {
    const context = useContext(DashboardContext);
    if (context === undefined) {
        throw new Error("useDashboard must be used within a DashboardProvider");
    }
    return context;
}
