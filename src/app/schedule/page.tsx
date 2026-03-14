"use client";

import { useState, useEffect } from "react";
import { Mail, CheckCircle } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
    WEEKDAY_NAMES,
    DIGEST_HOURS,
    hourLabel,
    computeNextSendAt,
    formatNextSendLabel,
    type DigestFrequency,
} from "@/lib/email/scheduleUtils";
import styles from "./page.module.css";

type Frequency = DigestFrequency; // 'weekly' | 'monthly'

// Days 1-28 to avoid month-length edge cases (Feb etc.)
const MONTHLY_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

function ordinal(n: number): string {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function SchedulePage() {
    // ── Schedule state ────────────────────────────────────────────────────────
    const [enabled, setEnabled] = useState(false);
    const [frequency, setFrequency] = useState<Frequency>("weekly");
    const [day, setDay] = useState(1);          // Mon (1) for weekly; 1st for monthly
    const [hour, setHour] = useState(10);       // 10 AM UTC

    // ── UI state ──────────────────────────────────────────────────────────────
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [unsubscribed, setUnsubscribed] = useState(false);

    // Detect ?unsubscribed=1 query param from one-click unsubscribe link
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get("unsubscribed") === "1") {
            setUnsubscribed(true);
            setEnabled(false);
        }
    }, []);

    // Reset day when frequency changes to keep a valid default
    const handleFrequencyChange = (f: Frequency) => {
        setFrequency(f);
        setDay(f === "weekly" ? 1 : 1); // Mon / 1st
    };

    // ── Preview next send ─────────────────────────────────────────────────────
    const nextSendPreview = enabled
        ? formatNextSendLabel(computeNextSendAt(frequency, day, hour))
        : null;

    // ── Save ──────────────────────────────────────────────────────────────────
    const handleSave = async () => {
        setSaving(true);
        setSaved(false);
        setError(null);

        try {
            const res = await fetch("/api/user/digest", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ enabled, frequency, day, hour }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to save preferences");
            }

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout>
            <div className={styles.schedule}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Schedule</h1>
                </div>

                {/* Unsubscribe confirmation banner */}
                {unsubscribed && (
                    <div style={{
                        display: "flex", alignItems: "center", gap: "10px",
                        background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)",
                        borderRadius: "12px", padding: "14px 20px", marginBottom: "24px",
                        color: "#065f46", fontSize: "14px", fontWeight: 600,
                    }}>
                        <CheckCircle size={18} />
                        You&apos;ve been unsubscribed from digest emails.
                    </div>
                )}

                <div className={styles.card}>
                    {/* ── Enable toggle ── */}
                    <div className={styles.setting}>
                        <div className={styles.settingLabel}>
                            <h3 className={styles.settingTitle}>Enable Digest Notifications</h3>
                            <p className={styles.settingDescription}>Receive a curated summary of your bookmarks on your schedule</p>
                        </div>
                        <label className={styles.switch}>
                            <input
                                type="checkbox"
                                checked={enabled}
                                onChange={(e) => setEnabled(e.target.checked)}
                            />
                            <span className={styles.slider}></span>
                        </label>
                    </div>

                    {enabled && (
                        <>
                            <div className={styles.divider} />

                            {/* ── Frequency ── */}
                            <div className={styles.setting}>
                                <div className={styles.settingLabel}>
                                    <h3 className={styles.settingTitle}>Frequency</h3>
                                    <p className={styles.settingDescription}>How often would you like to receive your digest?</p>
                                </div>
                                <div className={styles.options}>
                                    <button
                                        onClick={() => handleFrequencyChange("weekly")}
                                        className={`${styles.option} ${frequency === "weekly" ? styles.optionActive : ""}`}
                                    >
                                        Weekly
                                    </button>
                                    <button
                                        onClick={() => handleFrequencyChange("monthly")}
                                        className={`${styles.option} ${frequency === "monthly" ? styles.optionActive : ""}`}
                                    >
                                        Monthly
                                    </button>
                                </div>
                            </div>

                            <div className={styles.divider} />

                            {/* ── Day selector ── */}
                            <div className={styles.setting}>
                                <div className={styles.settingLabel}>
                                    <h3 className={styles.settingTitle}>
                                        {frequency === "weekly" ? "Day of week" : "Day of month"}
                                    </h3>
                                    <p className={styles.settingDescription}>
                                        {frequency === "weekly"
                                            ? "Which day should your digest arrive?"
                                            : "Which day of the month? (max 28th)"}
                                    </p>
                                </div>

                                {frequency === "weekly" ? (
                                    // 7-button weekday picker (Sun=0 … Sat=6)
                                    <div className={styles.options}>
                                        {WEEKDAY_NAMES.map((name, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setDay(idx)}
                                                className={`${styles.option} ${day === idx ? styles.optionActive : ""}`}
                                            >
                                                {name}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    // Monthly day picker — dropdown to keep UI compact
                                    <select
                                        value={day}
                                        onChange={(e) => setDay(Number(e.target.value))}
                                        className={styles.timeInput}
                                    >
                                        {MONTHLY_DAYS.map((d) => (
                                            <option key={d} value={d}>{ordinal(d)}</option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className={styles.divider} />

                            {/* ── Time selector ── */}
                            <div className={styles.setting}>
                                <div className={styles.settingLabel}>
                                    <h3 className={styles.settingTitle}>Preferred Time (UTC)</h3>
                                    <p className={styles.settingDescription}>When should the email arrive? Times are in UTC.</p>
                                </div>
                                <select
                                    value={hour}
                                    onChange={(e) => setHour(Number(e.target.value))}
                                    className={styles.timeInput}
                                >
                                    {DIGEST_HOURS.map((h) => (
                                        <option key={h} value={h}>{hourLabel(h)}</option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.divider} />

                            {/* ── Preview ── */}
                            {nextSendPreview && (
                                <div className={styles.preview}>
                                    <div className={styles.previewIcon}>
                                        <Mail size={24} strokeWidth={2} />
                                    </div>
                                    <div className={styles.previewText}>
                                        <span className={styles.previewLabel}>Next digest: </span>
                                        <span className={styles.previewValue}>{nextSendPreview}</span>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* ── Error ── */}
                    {error && (
                        <p style={{ color: "#dc2626", fontSize: "13px", margin: "0 0 16px 0" }}>
                            ⚠ {error}
                        </p>
                    )}

                    {/* ── Save button ── */}
                    <button
                        className={styles.saveButton}
                        onClick={handleSave}
                        disabled={saving}
                        style={{ opacity: saving ? 0.7 : 1 }}
                    >
                        {saving ? "Saving…" : saved ? "✓ Saved!" : "Save Preferences"}
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
}
