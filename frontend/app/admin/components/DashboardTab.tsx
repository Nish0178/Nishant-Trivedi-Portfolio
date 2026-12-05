"use client";

import React from "react";
import { DashboardStats } from "@/lib/api/admin";
import {
  FolderGit2,
  Mail,
  Briefcase,
  Wrench,
  User,
  Image as ImageIcon,
  Activity,
  Award,
  FileText,
  RefreshCw,
  ArrowUpRight,
  Database,
  ShieldCheck,
  GitBranch,
} from "lucide-react";
import { AnimatedCounter } from "../../components/motion/MotionPrimitives";

interface DashboardTabProps {
  stats: DashboardStats | null;
  loading: boolean;
  onRefresh: () => void;
  onNavigateTab: (tab: string) => void;
}

export default function DashboardTab({
  stats,
  loading,
  onRefresh,
  onNavigateTab,
}: DashboardTabProps) {
  const isBackendOnline = stats?.backendStatus === "UP";

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-glass)]">
        <div>
          <div className="text-[11px] font-mono text-[var(--color-accent)] uppercase tracking-widest mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
            <span>{"// PORTFOLIO STUDIO OVERVIEW"}</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Nishant Portfolio Studio
          </h2>
          <p className="text-xs font-mono text-[var(--text-muted)] mt-2 max-w-2xl leading-relaxed">
            Real-time overview of PostgreSQL persistence, curated CMS content, GitHub sync, and visitor inquiries.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="px-4 py-2.5 rounded-full bg-[rgba(255,255,255,0.04)] hover:bg-[var(--color-accent-subtle)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] text-xs font-mono text-[var(--text-primary)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          aria-label="Refresh telemetry metrics"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[var(--color-accent)] ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "SYNCING..." : "REFRESH OVERVIEW"}</span>
        </button>
      </div>

      {/* Editorial Status Summary Grid */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          Studio Status Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Portfolio Status */}
          <div
            onClick={() => onNavigateTab("settings")}
            className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] transition-all cursor-pointer group backdrop-blur-md"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
              <span>PORTFOLIO</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-accent)] opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="font-heading text-3xl font-extrabold text-[var(--text-primary)] flex items-center gap-2.5">
              <span>{isBackendOnline ? "LIVE" : "OFFLINE"}</span>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isBackendOnline ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                }`}
              />
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
              {stats?.lastContentUpdate
                ? `Updated ${new Date(stats.lastContentUpdate).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : "Awaiting telemetry"}
            </div>
          </div>

          {/* Projects & Experience */}
          <div
            onClick={() => onNavigateTab("projects")}
            className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] hover:-translate-y-0.5 transition-all cursor-pointer group backdrop-blur-md"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
              <span>CONTENT</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-accent)] opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="font-heading text-3xl font-extrabold text-[var(--text-primary)]">
              {stats !== null ? <AnimatedCounter value={stats.totalProjects} duration={750} /> : "—"}
              <span className="text-sm font-mono font-medium text-[var(--text-muted)] ml-2 uppercase">
                Projects
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
              {stats !== null ? `${stats.visibleProjects} published · ${stats.experiencesCount} experiences` : "—"}
            </div>
          </div>

          {/* Skills & Achievements */}
          <div
            onClick={() => onNavigateTab("skills")}
            className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] hover:-translate-y-0.5 transition-all cursor-pointer group backdrop-blur-md"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
              <span>STACK &amp; HONORS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-accent)] opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="font-heading text-3xl font-extrabold text-[var(--text-primary)]">
              {stats !== null ? <AnimatedCounter value={stats.skillsCount} duration={750} /> : "—"}
              <span className="text-sm font-mono font-medium text-[var(--text-muted)] ml-2 uppercase">
                Skills
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
              {stats !== null ? `${stats.achievementsCount} verified achievements` : "—"}
            </div>
          </div>

          {/* Unread Messages */}
          <div
            onClick={() => onNavigateTab("messages")}
            className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] hover:-translate-y-0.5 transition-all cursor-pointer group backdrop-blur-md"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-3">
              <span>MESSAGES</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-accent)] opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="font-heading text-3xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <span>
                {stats !== null ? <AnimatedCounter value={stats.unreadMessages} duration={750} /> : "—"}
              </span>
              <span className="text-sm font-mono font-medium text-[var(--text-muted)] uppercase">New</span>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
              {stats !== null && stats.unreadMessages > 0
                ? "Awaiting review in inbox"
                : "Inbox fully reviewed"}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Studio Modules */}
      <section aria-labelledby="quick-actions-heading">
        <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[var(--border-glass)] pb-3">
            <h3 id="quick-actions-heading" className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
              {"// STUDIO WORKSPACES"}
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">DIRECT NAVIGATION</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { id: "projects", label: "Projects", desc: "Showcase & sync", icon: FolderGit2 },
              { id: "certificates", label: "Certificates", desc: "Images & lightbox", icon: Award },
              { id: "resume", label: "Resume PDF", desc: "Upload & /resume", icon: FileText },
              { id: "messages", label: "Messages", desc: "Contact inbox", icon: Mail },
              { id: "profile", label: "Profile CMS", desc: "Bio & links", icon: User },
              { id: "experience", label: "Experience", desc: "Career timeline", icon: Briefcase },
              { id: "skills", label: "Skills", desc: "Tech matrix", icon: Wrench },
              { id: "stats", label: "Coding Stats", desc: "Platform sync", icon: Activity },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigateTab(item.id)}
                  className="p-4 rounded-xl bg-[rgba(255,255,255,0.025)] hover:bg-[var(--color-accent-subtle)] border border-[var(--border-glass)] hover:border-[var(--color-accent)] text-left transition-all group cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[var(--color-accent)] mb-2" />
                  <div className="text-xs font-heading font-bold text-[var(--text-primary)] group-hover:text-white transition-colors">
                    {item.label}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two Columns: System Telemetry & Infrastructure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section aria-labelledby="activity-heading" className="lg:col-span-2">
          <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] h-full flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-glass)] pb-3 mb-4">
                <h3 id="activity-heading" className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  {"// SYSTEM TELEMETRY"}
                </h3>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">DATABASE GROUNDED</span>
              </div>

              <div className="space-y-3">
                {stats?.lastContentUpdate && (
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                    <Database className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div className="text-xs font-mono">
                      <div className="text-[var(--text-primary)] font-medium">PostgreSQL CMS Active</div>
                      <div className="text-[var(--text-muted)] text-[11px] mt-0.5">
                        Snapshot checked at {new Date(stats.lastContentUpdate).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                  <GitBranch className="w-4 h-4 text-[var(--color-accent)] mt-0.5 shrink-0" />
                  <div className="text-xs font-mono">
                    <div className="text-[var(--text-primary)] font-medium">Idempotent Repository Sync</div>
                    <div className="text-[var(--text-muted)] text-[11px] mt-0.5">
                      Curated descriptions and features remain protected during GitHub synchronization.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                  <ImageIcon className="w-4 h-4 text-[var(--text-secondary)] mt-0.5 shrink-0" />
                  <div className="text-xs font-mono">
                    <div className="text-[var(--text-primary)] font-medium">Developer Activity Cache</div>
                    <div className="text-[var(--text-muted)] text-[11px] mt-0.5">
                      Manage platform handles, manual sync triggers, and baseline snapshots under Coding Stats.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-3 border-t border-[var(--border-glass)]">
              All metrics displayed above are queried directly from PostgreSQL.
            </div>
          </div>
        </section>

        <section aria-labelledby="status-heading">
          <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] h-full flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-glass)] pb-3 mb-4">
                <h3 id="status-heading" className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  {"// INFRASTRUCTURE"}
                </h3>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">SPRING BOOT 3</span>
              </div>

              <ul className="space-y-3 font-mono text-xs">
                <li className="flex items-center justify-between p-3.5 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                  <span className="text-[var(--text-muted)]">Backend API</span>
                  <span className={`inline-flex items-center gap-1.5 ${isBackendOnline ? "text-emerald-400" : "text-amber-400"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isBackendOnline ? "bg-emerald-400" : "bg-amber-400"}`} />
                    <span>{isBackendOnline ? "UP" : "Offline"}</span>
                  </span>
                </li>

                <li className="flex items-center justify-between p-3.5 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                  <span className="text-[var(--text-muted)]">Database</span>
                  <span className={`inline-flex items-center gap-1.5 ${stats !== null ? "text-emerald-400" : "text-[var(--text-muted)]"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${stats !== null ? "bg-emerald-400" : "bg-zinc-500"}`} />
                    <span>{stats !== null ? "PostgreSQL" : "Unavailable"}</span>
                  </span>
                </li>

                <li className="flex items-center justify-between p-3.5 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[var(--border-glass)]">
                  <span className="text-[var(--text-muted)]">Auth Gate</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>JWT · 3-Lockout</span>
                  </span>
                </li>
              </ul>
            </div>

            <div className="text-[11px] font-mono text-[var(--text-muted)] pt-3 border-t border-[var(--border-glass)]">
              Nishant Portfolio Studio · Authenticated Session
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
