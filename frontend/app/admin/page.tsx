"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { EASING } from "../lib/motion";
import {
  AdminUser,
  DashboardStats,
  verifyAdminSession,
  logoutAdmin,
  fetchDashboardStats,
} from "@/lib/api/admin";

import DashboardTab from "./components/DashboardTab";
import ProfileTab from "./components/ProfileTab";
import ProjectsTab from "./components/ProjectsTab";
import SkillsTab from "./components/SkillsTab";
import ExperienceTab from "./components/ExperienceTab";
import AchievementsTab from "./components/AchievementsTab";
import CertificatesTab from "./components/CertificatesTab";
import ResumeTab from "./components/ResumeTab";
import MessagesTab from "./components/MessagesTab";
import MediaTab from "./components/MediaTab";
import SettingsTab from "./components/SettingsTab";
import DeveloperStatsTab from "./components/DeveloperStatsTab";
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Briefcase,
  Wrench,
  Trophy,
  Award,
  FileText,
  Mail,
  Image as ImageIcon,
  Activity,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  badgeKey?: "messages";
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "Profile CMS", icon: User },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "resume", label: "Resume PDF", icon: FileText },
  { id: "messages", label: "Messages", badgeKey: "messages", icon: Mail },
  { id: "stats", label: "Developer Stats", icon: Activity },
  { id: "media", label: "Media Assets", icon: ImageIcon },
  { id: "settings", label: "Site Settings", icon: Settings },
];

const SECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: "Dashboard", subtitle: "System Telemetry & Activity Overview" },
  profile: { title: "Profile CMS", subtitle: "Bio, Positioning, Resume & Canonical Links" },
  projects: { title: "Projects Management", subtitle: "Curated Showcase & Idempotent GitHub Sync" },
  experience: { title: "Career Experience", subtitle: "Timeline Roles & Engineering Contributions" },
  skills: { title: "Technical Skills", subtitle: "Categorized Engineering Matrix" },
  achievements: { title: "Achievements & Honors", subtitle: "Hackathons & Milestones" },
  certificates: { title: "Certificates & Credentials", subtitle: "Certificate Images, Verification URLs & Public Lightbox" },
  resume: { title: "Resume PDF Manager", subtitle: "PostgreSQL PDF Upload & Inline /resume Viewer" },
  messages: { title: "Transmissions Inbox", subtitle: "Contact Messages & PostgreSQL Persistence" },
  stats: { title: "Developer Activity", subtitle: "Platform Sync, Caching & Baseline Fallbacks" },
  media: { title: "Media Asset Manager", subtitle: "Portraits, Posters & Visual Assets" },
  settings: { title: "Site Settings", subtitle: "Global Metadata, Status & Availability" },
};

export default function AdminPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    const data = await fetchDashboardStats();
    if (data) {
      setStats(data);
    }
    setStatsLoading(false);
  }, []);

  // Strict Authentication Check
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const user = await verifyAdminSession();
        if (!user) {
          if (isMounted) router.replace("/admin/login");
          return;
        }
        if (isMounted) {
          setAdminUser(user);
          loadStats();
        }
      } catch {
        if (isMounted) router.replace("/admin/login");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [router, loadStats]);

  // Sync saved portfolio theme accent in Studio
  useEffect(() => {
    const saved = localStorage.getItem("portfolio_theme_accent");
    if (saved) {
      document.documentElement.setAttribute("data-theme-accent", saved);
    }
  }, []);

  // Keyboard accessibility: ESC closes mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen]);

  const handleLogout = () => {
    logoutAdmin();
    router.push("/admin/login");
  };

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileDrawerOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-dark)] flex items-center justify-center text-white">
        <div className="flex items-center space-x-3 text-xs font-mono text-[var(--color-accent)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
          <span>INITIALIZING STUDIO SESSION...</span>
        </div>
      </div>
    );
  }

  if (!adminUser) return null;

  const currentSection = SECTION_TITLES[activeTab] || { title: "Admin Studio", subtitle: "Control Workspace" };

  return (
    <div className="studio-theme min-h-screen bg-[var(--bg-dark)] text-[var(--text-primary)] flex overflow-x-hidden font-sans relative">
      {/* Studio Atmospheric Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="pinterest-dot-grid opacity-40" />
        <div className="ambient-blob blob-accent-1 opacity-25" />
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP SIDEBAR */}
      {/* ========================================================================= */}
      <aside
        aria-label="Admin Studio Navigation Sidebar"
        className="hidden md:flex flex-col w-64 border-r border-[var(--border-glass)] bg-[rgba(14,15,22,0.85)] backdrop-blur-xl h-screen sticky top-0 shrink-0 select-none z-30"
      >
        {/* Identity Area */}
        <div className="p-5 border-b border-[var(--border-glass)]">
          <Link href="/admin" className="block group">
            <div className="font-heading text-lg font-bold tracking-tight text-[var(--text-primary)]">
              Nishant<span className="text-[var(--color-accent)]">.</span> Studio
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] tracking-wider mt-0.5">
              PORTFOLIO CMS &amp; TELEMETRY
            </div>
          </Link>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>STUDIO CONNECTED · v2.5</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav aria-label="Main Navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] px-3 py-1.5">
            {"// STUDIO MODULES"}
          </div>

          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const unreadCount = item.badgeKey === "messages" && stats ? stats.unreadMessages : 0;
            const IconComponent = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono transition-colors text-left cursor-pointer group ${
                  isActive
                    ? "text-white font-medium"
                    : "text-[var(--text-secondary)] hover:text-white hover:bg-[rgba(255,255,255,0.05)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "studioNavActivePill"}
                    className="absolute inset-0 rounded-xl bg-[var(--color-accent)] shadow-md shadow-[var(--color-accent-glow)] -z-10"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
                <div className="flex items-center gap-2.5 truncate relative z-10">
                  <IconComponent
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-white" : "text-[var(--text-muted)] group-hover:text-white"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {unreadCount > 0 ? (
                  <span className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] shrink-0 font-mono font-bold ${
                    isActive ? "bg-white text-zinc-950" : "bg-[var(--color-accent)] text-white"
                  }`}>
                    {unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Identity / Session Footer with Logout */}
        <div className="p-4 border-t border-[var(--border-glass)] bg-[rgba(10,10,14,0.9)] space-y-3">
          <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
            <span className="text-[var(--text-secondary)]">ACTIVE:</span> {adminUser.email}
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-mono text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
            aria-label="Logout from Admin Studio"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>SIGN OUT</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MOBILE DRAWER */}
      {/* ========================================================================= */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
          className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-[var(--bg-dark)] border-r border-[var(--border-glass)] flex flex-col h-full overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-[var(--border-glass)] flex items-center justify-between">
              <div>
                <div className="font-heading text-base font-bold text-[var(--text-primary)]">
                  Nishant<span className="text-[var(--color-accent)]">.</span> Studio
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">PORTFOLIO CMS</div>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-white cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Nav Items */}
            <nav className="flex-1 p-3 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const unreadCount = item.badgeKey === "messages" && stats ? stats.unreadMessages : 0;
                const IconComponent = item.icon;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono transition-all text-left cursor-pointer ${
                      isActive
                        ? "bg-[var(--color-accent)] text-white font-medium"
                        : "text-[var(--text-secondary)] hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>

                    {unreadCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-white text-zinc-950 font-bold text-[10px]">
                        {unreadCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[var(--border-glass)]">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 text-xs font-mono"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>SIGN OUT</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN STUDIO VIEWPORT */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10">
        {/* Studio Top Navigation Bar */}
        <header className="sticky top-0 z-20 border-b border-[var(--border-glass)] bg-[rgba(3,3,5,0.85)] backdrop-blur-xl px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:text-white border border-[var(--border-glass)] cursor-pointer"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <h1 className="font-heading text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate leading-tight">
                {currentSection.title}
              </h1>
              <p className="text-xs font-mono text-[var(--text-muted)] truncate hidden sm:block">
                {currentSection.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-xs font-mono text-[var(--text-secondary)] hover:text-white hover:border-[var(--color-accent)] transition-all"
            >
              <span>Visit Live Portfolio</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            </Link>
          </div>
        </header>

        {/* Content Tabs Container */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          <motion.div
            key={activeTab}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASING.cinematic }}
          >
            {activeTab === "dashboard" && <DashboardTab stats={stats} loading={statsLoading} onRefresh={loadStats} onNavigateTab={handleSelectTab} />}
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "projects" && <ProjectsTab />}
            {activeTab === "experience" && <ExperienceTab />}
            {activeTab === "skills" && <SkillsTab />}
            {activeTab === "achievements" && <AchievementsTab />}
            {activeTab === "certificates" && <CertificatesTab />}
            {activeTab === "resume" && <ResumeTab />}
            {activeTab === "messages" && <MessagesTab onMessagesChange={loadStats} />}
            {activeTab === "stats" && <DeveloperStatsTab />}
            {activeTab === "media" && <MediaTab />}
            {activeTab === "settings" && <SettingsTab />}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
