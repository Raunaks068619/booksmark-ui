"use client";

import { MessageCircle, Sparkles } from "lucide-react";
import styles from "./SummaryBanner.module.css";
import { useDashboard } from "@/contexts/DashboardContext";

export default function SummaryBanner() {
    const { setAiSidebarOpen } = useDashboard();

    return (
        <div className={styles.banner}>
            <div className={styles.content}>
                <div className={styles.title}>
                    <Sparkles size={18} />
                    <span>Quick snapshot</span>
                </div>
                <p className={styles.text}>
                    In the last week, you've focused heavily on <span className={styles.highlight}>productivity frameworks</span> and <span className={styles.highlight}>AI tools</span>, saving 5 threads about RAG and 3 about timeboxing. You seem interested in optimizing your developer workflow.
                </p>
            </div>

            <button
                className={styles.chatButton}
                onClick={() => setAiSidebarOpen(true)}
            >
                <MessageCircle size={18} />
                <span>Chat to know more</span>
            </button>
        </div>
    );
}
