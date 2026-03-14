"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import styles from "./page.module.css";
import { LogOut, RefreshCw, Twitter, Bell } from "lucide-react";

interface SettingsClientProps {
    user: {
        name: string;
        email: string;
        image: string;
    };
    xAccount: {
        username: string;
        lastSyncAt: string | null;
    } | null;
    digestEnabled: boolean;
    digestFrequency: string;
    bookmarkCount: number;
}

export default function SettingsClient({
    user,
    xAccount,
    digestEnabled,
    digestFrequency,
    bookmarkCount,
}: SettingsClientProps) {
    const router = useRouter();
    const [isSyncing, setIsSyncing] = useState(false);

    const handleSignOut = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.refresh();
            router.push('/login');
        } catch (error) {
            router.push('/login');
        }
    };

    const handleConnectX = () => {
        router.push("/onboarding");
    };

    const handleSync = async () => {
        if (isSyncing) return;
        setIsSyncing(true);
        try {
            const res = await fetch('/api/bookmarks/sync', { method: 'POST' });
            if (res.ok) {
                router.refresh();
            } else {
                console.error('Sync failed:', await res.text());
            }
        } catch (error) {
            console.error('Sync error:', error);
        } finally {
            setIsSyncing(false);
        }
    };

    const formatLastSync = (dateString: string | null) => {
        if (!dateString) return "Never";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    return (
        <DashboardLayout>
            <div className={styles.settings}>
                {/* Header */}
                <div className={styles.header}>
                    <h1 className={styles.title}>Settings</h1>
                </div>

                <div className={styles.content}>
                    {/* Profile Section */}
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>Profile</h2>
                        <div className={styles.profileCard}>
                            <div className={styles.profileAvatar}>
                                {user.image ? (
                                    <Image src={user.image} alt="" width={48} height={48} />
                                ) : (
                                    <span>{user.name.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <div className={styles.profileInfo}>
                                <span className={styles.profileName}>{user.name}</span>
                                <span className={styles.profileEmail}>{user.email}</span>
                            </div>
                        </div>
                    </section>

                    {/* X Account Section */}
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            <Twitter size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                            X Account
                        </h2>
                        {xAccount ? (
                            <div className={styles.card}>
                                <div className={styles.cardRow}>
                                    <span className={styles.cardLabel}>Connected as</span>
                                    <span className={styles.cardValue}>@{xAccount.username}</span>
                                </div>
                                <div className={styles.cardRow}>
                                    <span className={styles.cardLabel}>Last synced</span>
                                    <span className={styles.cardValue}>{formatLastSync(xAccount.lastSyncAt)}</span>
                                </div>
                                <div className={styles.cardRow}>
                                    <span className={styles.cardLabel}>Bookmarks</span>
                                    <span className={styles.cardValue}>{bookmarkCount}</span>
                                </div>
                                <button onClick={handleSync} className={styles.syncButton} disabled={isSyncing}>
                                    <RefreshCw size={16} className={isSyncing ? styles.spin : ""} />
                                    <span>{isSyncing ? "Syncing..." : "Sync now"}</span>
                                </button>
                            </div>
                        ) : (
                            <div className={styles.card}>
                                <p className={styles.cardDescription}>
                                    Connect your X account to sync bookmarks automatically.
                                </p>
                                <button onClick={handleConnectX} className={styles.connectButton}>
                                    Connect X account
                                </button>
                            </div>
                        )}
                    </section>

                    {/* Digest Section */}
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            <Bell size={14} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                            Digest
                        </h2>
                        <div className={styles.card}>
                            <div className={styles.cardRow}>
                                <span className={styles.cardLabel}>Status</span>
                                <span className={`${styles.cardValue} ${digestEnabled ? styles.statusActive : ""}`}>
                                    {digestEnabled ? "Enabled" : "Disabled"}
                                </span>
                            </div>
                            {digestEnabled && (
                                <div className={styles.cardRow}>
                                    <span className={styles.cardLabel}>Frequency</span>
                                    <span className={styles.cardValue}>
                                        {digestFrequency.charAt(0).toUpperCase() + digestFrequency.slice(1)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Account Actions */}
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>Account</h2>
                        <button onClick={handleSignOut} className={styles.signOutButton}>
                            <LogOut size={16} />
                            <span>Sign out</span>
                        </button>
                    </section>

                    {/* App Info */}
                    <div className={styles.appInfo}>
                        <p>Booksmark v1.0.0</p>
                        <p>Save ideas, understand later.</p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
