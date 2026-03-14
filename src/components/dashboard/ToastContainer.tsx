"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, X, Sparkles } from "lucide-react";
import { useDashboard, Toast as ToastType } from "@/contexts/DashboardContext";
import styles from "./ToastContainer.module.css";

function ToastItem({ toast }: { toast: ToastType }) {
  const { removeToast } = useDashboard();

  return (
    <div className={`${styles.toast} ${styles[toast.type]}`}>
      <div className={styles.icon}>
        {toast.type === "success" ? <CheckCircle2 size={18} /> : <Sparkles size={18} />}
      </div>
      <div className={styles.body}>
        <span className={styles.message}>{toast.message}</span>
        {toast.action && (
          <Link href={toast.action.href} className={styles.action} onClick={() => removeToast(toast.id)}>
            {toast.action.label} →
          </Link>
        )}
      </div>
      <button className={styles.close} onClick={() => removeToast(toast.id)} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useDashboard();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
