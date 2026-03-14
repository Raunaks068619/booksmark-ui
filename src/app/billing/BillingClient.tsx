"use client";

import { useState } from "react";
import styles from "./page.module.css";
import { Check, Star, Zap } from "lucide-react";

interface BillingClientProps {
  bookmarkCount: number;
}

export default function BillingClient({ bookmarkCount }: BillingClientProps) {
  const [isYearly, setIsYearly] = useState(false);
  const bookmarkLimit = 200;
  const progressPercentage = Math.min((bookmarkCount / bookmarkLimit) * 100, 100);

  return (
    <div className={styles.billing}>
      <div className={styles.header}>
        <h1 className={styles.title}>Billing &amp; Plans</h1>
        <p className={styles.subtitle}>Manage your subscription and billing details.</p>
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Current Usage</h2>
          <div className={styles.card}>
            <div className={styles.usageHeader}>
              <span className={styles.planName}>Free Plan</span>
              <span className={styles.planBadge}>Active</span>
            </div>
            <p className={styles.usageDescription}>
              You are currently on the free plan which includes {bookmarkLimit} bookmarks per month.
            </p>
            <div className={styles.usageProgress}>
              <div className={styles.progressHeader}>
                <span>{bookmarkCount} bookmarks</span>
                <span>{bookmarkLimit} limit</span>
              </div>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.plansHeader}>
            <h2 className={styles.sectionTitle}>Upgrade Plan</h2>
            <div className={styles.billingToggle}>
              <span className={!isYearly ? styles.activeToggleText : styles.inactiveToggleText}>Monthly</span>
              <button
                className={styles.toggleTrack}
                onClick={() => setIsYearly(!isYearly)}
                type="button"
              >
                <div className={`${styles.toggleThumb} ${isYearly ? styles.toggleYearly : ""}`} />
              </button>
              <span className={isYearly ? styles.activeToggleText : styles.inactiveToggleText}>
                Yearly <span className={styles.discountBadge}>Save 20%</span>
              </span>
            </div>
          </div>

          <div className={styles.plansGrid}>
            <div className={styles.planCard}>
              <div className={styles.planIconWrapper}>
                <Zap className={styles.planIcon} size={24} />
              </div>
              <h3 className={styles.planTitle}>Starter</h3>
              <div className={styles.planPrice}>
                <span className={styles.priceAmount}>${isYearly ? "4" : "5"}</span>
                <span className={styles.pricePeriod}>/mo</span>
              </div>
              <p className={styles.planDescription}>
                For personal organizing and standard bookmarking needs.
              </p>
              <button className={`${styles.upgradeButton} ${styles.upgradeButtonSecondary}`} type="button">
                Upgrade to Starter
              </button>

              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>1,000 bookmarks/mo</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Basic AI chat</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Standard support</span>
                </li>
              </ul>
            </div>

            <div className={`${styles.planCard} ${styles.planCardHighlighted}`}>
              <div className={styles.popularBadge}>Most Popular</div>
              <div className={styles.planIconWrapper}>
                <Star className={styles.planIcon} size={24} />
              </div>
              <h3 className={styles.planTitle}>Pro</h3>
              <div className={styles.planPrice}>
                <span className={styles.priceAmount}>${isYearly ? "8" : "10"}</span>
                <span className={styles.pricePeriod}>/mo</span>
              </div>
              <p className={styles.planDescription}>
                Perfect for power users who want unlimited bookmarks and features.
              </p>
              <button className={styles.upgradeButton} type="button">
                Upgrade to Pro
              </button>

              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Unlimited bookmarks</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Advanced AI chat</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Priority support</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.featureCheck} size={16} />
                  <span>Custom digests</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
