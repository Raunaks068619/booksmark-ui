"use client";

import { useState } from "react";
import { RefreshCcw, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import styles from "./SyncSettings.module.css";

export default function SyncSettings() {
    const [limit, setLimit] = useState(10);
    const [isSyncing, setIsSyncing] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });
    const router = useRouter();

    const handleSync = async () => {
        setIsSyncing(true);
        setStatus({ type: null, message: '' });

        try {
            const response = await fetch("/api/bookmarks/sync", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ limit }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to sync bookmarks");
            }

            setStatus({
                type: 'success',
                message: `Successfully synced ${data.count} recent bookmarks.`
            });

            router.refresh();
        } catch (error: any) {
            console.error("Sync failed:", error);
            setStatus({
                type: 'error',
                message: error.message || "An unknown error occurred."
            });
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.iconWrapper}>
                    <RefreshCcw size={20} />
                </div>
                <h3 className={styles.title}>Data & Sync</h3>
            </div>

            <p className={styles.description}>
                Manually fetch your latest bookmarks from X. You can specify how many recent posts you want to import to your brain.
            </p>

            <div className={styles.form}>
                <div className={styles.inputGroup}>
                    <label className={styles.label}>
                        Recent posts to fetch
                    </label>
                    <input
                        type="number"
                        min="1"
                        max="100"
                        value={limit}
                        onChange={(e) => setLimit(parseInt(e.target.value) || 1)}
                        className={styles.input}
                    />
                </div>

                <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className={styles.button}
                >
                    {isSyncing ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>Syncing...</span>
                        </>
                    ) : (
                        <>
                            <RefreshCcw size={18} />
                            <span>Resync Now</span>
                        </>
                    )}
                </button>
            </div>

            {status.type && (
                <div className={`${styles.statusMessage} ${status.type === 'success' ? styles.success : styles.error}`}>
                    {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <span>{status.message}</span>
                </div>
            )}
        </div>
    );
}
