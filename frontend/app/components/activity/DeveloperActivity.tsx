"use client";

import React, { useEffect, useState } from "react";
import {
  getProfileStats,
  UnifiedProfileStats,
  FALLBACK_PROFILE_STATS,
} from "@/lib/api/profileStats";
import {
  Code,
  Github,
  Terminal,
  ExternalLink,
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
} from "lucide-react";

export default function DeveloperActivity() {
  const [stats, setStats] = useState<UnifiedProfileStats>(FALLBACK_PROFILE_STATS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    getProfileStats()
      .then((data) => {
        if (isMounted && data) {
          setStats(data);
        }
      })
      .catch((err) => {
        console.warn("Using cached profile telemetry:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const gh = stats.github || FALLBACK_PROFILE_STATS.github!;
  const lc = stats.leetcode || FALLBACK_PROFILE_STATS.leetcode!;
  const hr = stats.hackerrank || FALLBACK_PROFILE_STATS.hackerrank;
  const cc = stats.codechef || FALLBACK_PROFILE_STATS.codechef;

  const renderStatusBadge = (status?: string, isFallback?: boolean) => {
    if (isFallback || status === "FALLBACK") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-stone-500/10 text-stone-400 border border-stone-500/20">
          <Clock className="w-2.5 h-2.5 text-stone-400" />
          SNAPSHOT
        </span>
      );
    }

    switch (status) {
      case "SYNCED":
      case "LIVE":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            SYNCHRONIZED
          </span>
        );
      case "STALE":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-2.5 h-2.5 text-amber-500" />
            LAST SYNCED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-stone-500/10 text-stone-400 border border-stone-500/20">
            SNAPSHOT
          </span>
        );
    }
  };

  return (
    <section id="activity" aria-labelledby="dev-activity-title" className="py-20 relative">
      <div className="parallax-watermark" aria-hidden="true">
        RIGOR
      </div>

      <div className="section-container">
        {/* Section Header */}
        <div className="section-header">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <span className="section-tagline">{"// TELEMETRY & ACTIVITY"}</span>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <Activity className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Spring Boot Integration Layer</span>
            </div>
          </div>
          <h2 id="dev-activity-title" className="section-title">
            Coding Activity &amp; Rigor
          </h2>
        </div>

        {/* Primary Hierarchy Grid: LeetCode & GitHub */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-6">
          {/* Primary Pillar 1: LeetCode */}
          <article className="lg:col-span-7 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] p-6 sm:p-8 flex flex-col justify-between backdrop-blur-md transition-all hover:border-[var(--color-accent)]">
            <div>
              <header className="flex items-center justify-between pb-4 border-b border-[var(--border-glass)] mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Code className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    LeetCode Rigor
                  </h3>
                </div>
                {renderStatusBadge(lc.status, false)}
              </header>

              <div className="mb-6">
                <div className="font-heading font-extrabold text-5xl sm:text-7xl tracking-tighter text-[var(--text-primary)] leading-none">
                  {lc.totalSolved !== undefined ? lc.totalSolved : "400"}
                  <span className="text-[var(--color-accent)]">+</span>
                </div>
                <p className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mt-2">
                  Problems Solved · Core Java &amp; Data Structures
                </p>
              </div>

              {/* Difficulty Breakdown Grid */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-emerald-400 uppercase font-semibold block">
                    Easy
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    {lc.easy ?? 150}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-amber-400 uppercase font-semibold block">
                    Medium
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    {lc.medium ?? 200}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-rose-400 uppercase font-semibold block">
                    Hard
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    {lc.hard ?? 50}
                  </span>
                </div>
              </div>

              {/* Contest Rating & Global Rank */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-muted)] pb-2">
                {lc.rating && (
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      Contest Rating: <strong className="text-[var(--text-primary)]">{Math.round(lc.rating)}</strong>
                    </span>
                  </div>
                )}
                {lc.rank && (
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    <span>
                      Global Rank: <strong className="text-[var(--text-primary)]">~{lc.rank}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            <footer className="pt-4 border-t border-[var(--border-glass)] mt-4 flex items-center justify-between flex-wrap gap-2">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Handle: <strong className="text-[var(--text-primary)]">{lc.username || "Nishant_trivedi01111"}</strong>
              </span>
              <a
                href={lc.profileUrl || "https://leetcode.com/u/Nishant_trivedi01111/"}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-link text-xs"
              >
                <span>Verify LeetCode</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              </a>
            </footer>
          </article>

          {/* Primary Pillar 2: GitHub */}
          <article className="lg:col-span-5 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] p-6 sm:p-8 flex flex-col justify-between backdrop-blur-md transition-all hover:border-[var(--color-accent)]">
            <div>
              <header className="flex items-center justify-between pb-4 border-b border-[var(--border-glass)] mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                    <Github className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    GitHub Activity
                  </h3>
                </div>
                {renderStatusBadge(gh.status, false)}
              </header>

              <div className="mb-6">
                <div className="font-heading font-extrabold text-5xl sm:text-7xl tracking-tighter text-[var(--text-primary)] leading-none">
                  {gh.repositories !== undefined ? gh.repositories : "18"}
                </div>
                <p className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mt-2">
                  Public Repositories · Systems, Full-Stack &amp; AI
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase font-semibold block">
                    Stargazers Earned
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    {gh.stars ?? 5}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase font-semibold block">
                    Followers
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    {gh.followers ?? 42}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Active development across Spring Boot backend services, Next.js applications, and Android systems.
              </p>
            </div>

            <footer className="pt-4 border-t border-[var(--border-glass)] mt-4 flex items-center justify-between flex-wrap gap-2">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Handle: <strong className="text-[var(--text-primary)]">@{gh.username || "Nish0178"}</strong>
              </span>
              <a
                href={gh.profileUrl || "https://github.com/Nish0178"}
                target="_blank"
                rel="noopener noreferrer"
                className="proj-link text-xs"
              >
                <span>Explore GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              </a>
            </footer>
          </article>
        </div>

        {/* Secondary Track: HackerRank & CodeChef Milestone Cards (Explicitly Labeled Snapshot / Fallback) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hr && (
            <div className="p-5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-heading font-bold text-sm text-[var(--text-primary)]">
                      HackerRank Verified Skills
                    </h4>
                    {renderStatusBadge(hr.status, false)}
                  </div>
                  <p className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
                    {hr.badges || 5} Skill Badges · {hr.stars || 20} Stars Earned
                  </p>
                </div>
              </div>
              <a
                href={hr.profileUrl || "https://www.hackerrank.com/profile/trivedinishant81"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View HackerRank Profile"
                className="social-btn"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          {cc && (
            <div className="p-5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-card)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-stone-500/10 text-stone-400">
                  <Code className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-heading font-bold text-sm text-[var(--text-primary)]">
                      CodeChef Milestone
                    </h4>
                    {/* Explicitly labeled Snapshot */}
                    {renderStatusBadge("FALLBACK", true)}
                  </div>
                  <p className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
                    {cc.totalSolved || 500}+ Problems Solved (Milestone Snapshot)
                  </p>
                </div>
              </div>
              <a
                href={cc.profileUrl || "https://www.codechef.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View CodeChef Profile"
                className="social-btn"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
