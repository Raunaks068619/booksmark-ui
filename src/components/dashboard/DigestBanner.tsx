"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./DigestBanner.module.css";

export default function DigestBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
        // Check if previously dismissed
        const dismissed = localStorage.getItem("digest_banner_dismissed");
        if (!dismissed) {
            setIsVisible(true);
        }
    }, []);

    const handleDismiss = () => {
        setIsVisible(false);
        localStorage.setItem("digest_banner_dismissed", "true");
    };

    if (!hasMounted || !isVisible) return null;

    return (
        <div className={styles.banner}>
            <div className={styles.content}>
                <p className={styles.text}>
                    We will notify you with a summary digest of your weekly bookmarks at
                    <span className={styles.highlight}> 12pm every Saturday</span>
                </p>
                <div className={styles.actions}>
                    <Link href="/schedule" className={styles.editButton}>
                        Edit
                    </Link>
                    <button onClick={handleDismiss} className={styles.okButton}>
                        Ok, Works
                    </button>
                </div>
            </div>
        </div>
    );
}
