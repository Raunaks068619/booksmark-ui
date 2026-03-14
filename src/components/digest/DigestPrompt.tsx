"use client";

import { useState } from "react";
import { Mail, Sun, Calendar } from "lucide-react";
import styles from "./DigestPrompt.module.css";

interface DigestPromptProps {
    onClose: () => void;
}

export default function DigestPrompt({ onClose }: DigestPromptProps) {
    const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
    const [saving, setSaving] = useState(false);

    const handleEnable = async () => {
        setSaving(true);

        try {
            const response = await fetch("/api/digest", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    enabled: true,
                    frequency,
                    time: "09:00",
                    days: frequency === "daily"
                        ? ["mon", "tue", "wed", "thu", "fri"]
                        : ["mon"],
                }),
            });

            if (response.ok) {
                // Track analytics
                if (typeof window !== "undefined") {
                    const events = JSON.parse(localStorage.getItem("booksmark_events") || "[]");
                    events.push({
                        event: "digest_enabled",
                        timestamp: new Date().toISOString(),
                        frequency,
                    });
                    localStorage.setItem("booksmark_events", JSON.stringify(events));
                }
                onClose();
            }
        } catch (error) {
            console.error("Failed to enable digest:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.icon}>
                    <Mail size={48} strokeWidth={1.5} />
                </div>

                <h2 className={styles.title}>
                    Want these ideas back at the right time?
                </h2>

                <p className={styles.description}>
                    Get a calm digest of your bookmarks with AI summaries,
                    delivered when you're ready to think.
                </p>

                <div className={styles.options}>
                    <button
                        onClick={() => setFrequency("daily")}
                        className={`${styles.option} ${frequency === "daily" ? styles.optionActive : ""}`}
                    >
                        <span className={styles.optionIcon}>
                            <Sun size={20} strokeWidth={2} />
                        </span>
                        <span className={styles.optionLabel}>Daily</span>
                        <span className={styles.optionDetail}>Weekdays · 9am</span>
                    </button>

                    <button
                        onClick={() => setFrequency("weekly")}
                        className={`${styles.option} ${frequency === "weekly" ? styles.optionActive : ""}`}
                    >
                        <span className={styles.optionIcon}>
                            <Calendar size={20} strokeWidth={2} />
                        </span>
                        <span className={styles.optionLabel}>Weekly</span>
                        <span className={styles.optionDetail}>Monday · 9am</span>
                    </button>
                </div>

                <div className={styles.actions}>
                    <button
                        onClick={handleEnable}
                        disabled={saving}
                        className={styles.enableButton}
                    >
                        {saving ? "Enabling…" : "Enable digest"}
                    </button>

                    <button onClick={onClose} className={styles.skipButton}>
                        Maybe later
                    </button>
                </div>
            </div>
        </div>
    );
}
