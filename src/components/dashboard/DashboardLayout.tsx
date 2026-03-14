"use client";

import { useState, useEffect, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  LayoutGrid,
  Calendar,
  Settings,
  CreditCard,
  LogOut,
  MessageCircle,
  Folder,
  Search,
  Bell,
  Menu,
  X
} from "lucide-react";
import styles from "./DashboardLayout.module.css";
import { DashboardProvider, useDashboard } from "@/contexts/DashboardContext";
import CoachMarks from "./CoachMarks";
import DigestBanner from "./DigestBanner";
import ToastContainer from "./ToastContainer";
import UnifiedAssistantPanel from "./UnifiedAssistantPanel";


interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardContent({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { aiSidebarOpen, setAiSidebarOpen } = useDashboard();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!isShortcut) return;

      event.preventDefault();
      setAiSidebarOpen(true);
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [setAiSidebarOpen]);

  const navItems = [
    { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
    { href: "/collections", label: "Collections", icon: Folder, id: "nav-collections" },
    { href: "/explore", label: "Explore", icon: LayoutGrid },
    { href: "/schedule", label: "Schedule", icon: Calendar, id: "nav-schedule" },
  ];

  return (
    <div className={styles.container}>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarHeader}>
          <Image
            src="/logo-full-white.png"
            alt="Booksmark"
            width={140}
            height={32}
            className={styles.sidebarLogoImage}
            priority
          />
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                id={item.id}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <IconComponent
                  className={styles.navIcon}
                  size={20}
                  strokeWidth={2}
                  fill={isActive ? "currentColor" : "none"}
                />
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          {/* Plan Card */}
          <div className={styles.planCard}>
            <div className={styles.planHeader}>
              <span className={styles.planTitle}>Free Plan</span>
              <span className={styles.planBadge}>✦ Free</span>
            </div>
            <p className={styles.planSubtitle}>Monthly bookmark limit</p>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: '0%' }}></div>
            </div>
            <p className={styles.planDays}>0 of 200 bookmarks</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`${styles.main} ${aiSidebarOpen ? styles.mainWithAI : ""}`}>
        {/* Top Header */}
        <header className={styles.topHeader}>
          <div className={styles.headerLeft}>
            <button
              className={styles.hamburger}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className={styles.mobileLogo}>
              {mounted && (
                <Image
                  src="/icons/icon-192.png"
                  alt="Booksmark"
                  width={35}
                  height={35}
                  priority
                />
              )}
            </div>
          </div>

          <div className={styles.searchContainer} id="search-bar">
            <Search className={styles.searchIcon} size={20} />
            <input
              type="text"
              placeholder="Search..."
              className={styles.searchInput}
            />
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.iconButton}
              onClick={() => alert("Notifications")}
            >
              <Bell size={20} />
            </button>

            <div className={styles.profileWrapper}>
              <button
                className={styles.profileButton}
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div className={styles.profileCircle}>D</div>
              </button>

              {profileOpen && (
                <>
                  <div
                    className={styles.dropdownOverlay}
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className={styles.profileDropdown}>
                    <div className={styles.dropdownHeader}>
                      <p className={styles.dropdownName}>Demo User</p>
                      <p className={styles.dropdownEmail}>demo@booksmark.ai</p>
                    </div>
                    <div className={styles.dropdownDivider} />
                    <Link
                      href="/billing"
                      className={styles.dropdownItem}
                      onClick={() => setProfileOpen(false)}
                    >
                      <CreditCard size={16} />
                      <span>Billing</span>
                    </Link>
                    <Link
                      href="/settings"
                      className={styles.dropdownItem}
                      onClick={() => setProfileOpen(false)}
                    >
                      <Settings size={16} />
                      <span>Settings</span>
                    </Link>
                    <button
                      className={styles.dropdownItem}
                      onClick={async () => {
                        setProfileOpen(false);
                        try {
                          await fetch('/api/auth/logout', { method: 'POST' });
                          router.refresh();
                          router.push('/login');
                        } catch (error) {
                          router.push('/login');
                        }
                      }}
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Workspace - Contains Content and AI Sidebar side by side */}
        <div className={styles.workspace}>
          {/* Content */}
          <div className={styles.content}>
            <DigestBanner />
            {children}
          </div>

          {/* AI Sidebar Overlay (Mobile) */}
          {aiSidebarOpen && (
            <div
              className={styles.aiOverlay}
              onClick={() => setAiSidebarOpen(false)}
            />
          )}

          {/* AI Assistant Sidebar (Right) */}
          <div className={`${styles.aiSidebar} ${aiSidebarOpen ? styles.aiSidebarOpen : ""}`}>
            <div className={styles.aiHeader}>
              <h3 className={styles.aiTitle}>Brainy</h3>
              <button
                onClick={() => setAiSidebarOpen(false)}
                className={styles.aiClose}
                aria-label="Close Brainy"
              >
                ✕
              </button>
            </div>

            <UnifiedAssistantPanel pathname={pathname} open={aiSidebarOpen} />
          </div>
        </div>

        {/* Bottom Fade Gradient */}
        <div
          className={`${styles.bottomFade} ${aiSidebarOpen ? styles.floatingChatHidden : ""}`}
        />

        {/* Floating AI Chat Input */}
        <div
          className={`${styles.floatingChatContainer} ${aiSidebarOpen ? styles.floatingChatHidden : ""}`}
          onClick={() => setAiSidebarOpen(true)}
        >
          <div className={styles.floatingChatIcon}>
            <MessageCircle size={18} strokeWidth={2} />
          </div>
          <span className={styles.floatingChatPlaceholder}>Ask anything...</span>
          <div className={styles.floatingChatShortcut}>
            <kbd>⌘</kbd><kbd>K</kbd>
          </div>
        </div>
        <CoachMarks />
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <DashboardProvider>
      <DashboardContent>{children}</DashboardContent>
      <ToastContainer />
    </DashboardProvider>
  );
}
