"use client";

import React, { useEffect, useState } from "react";
import {
  getProfileStats,
  UnifiedProfileStats,
  FALLBACK_PROFILE_STATS,
  PlatformStatsDto,
} from "@/lib/api/profileStats";
import {
  Code,
  Github,
  Terminal,
  ExternalLink,
  Activity,
  Clock,
  Sparkles,
  Trophy,
  Award,
} from "lucide-react";
import { AnimatedCounter, RevealOnScroll } from "../motion/MotionPrimitives";

function formatSyncTime(iso?: string): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return null;
  }
}

const SNAPSHOT_ONLY_PLATFORMS = new Set(["codechef", "geeksforgeeks", "codolio"]);

export default function DeveloperActivity() {
  const [stats, setStats] = useState<UnifiedProfileStats>(FALLBACK_PROFILE_STATS);

  useEffect(() => {
    let isMounted = true;
    getProfileStats()
      .then((data) => {
        if (isMounted && data) {
          setStats(data);
        }
      })
      .catch(() => {
        // Fallback baseline remains active
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const gh = stats.github || FALLBACK_PROFILE_STATS.github!;
  const lc = stats.leetcode || FALLBACK_PROFILE_STATS.leetcode!;

  const secondaryPlatforms: Array<{
    key: string;
    label: string;
    dto: PlatformStatsDto;
    summary: string;
    defaultUrl: string;
    icon: React.ReactNode;
  }> = [];

  const hr = stats.hackerrank || stats.platforms?.hackerrank || FALLBACK_PROFILE_STATS.hackerrank;
  if (hr && hr.status !== "DISABLED") {
    secondaryPlatforms.push({
      key: "hackerrank",
      label: "HackerRank",
      dto: hr,
      summary:
        hr.badges !== undefined || hr.stars !== undefined
          ? `${hr.badges ?? 0} Skill Badges · ${hr.stars ?? 0} Stars`
          : "Verified Skills Profile",
      defaultUrl: "https://www.hackerrank.com/profile/trivedinishant81",
      icon: <Terminal className="w-4 h-4 text-emerald-400" />,
    });
  }

  const cc = stats.codechef || stats.platforms?.codechef || FALLBACK_PROFILE_STATS.codechef;
  if (cc && cc.status !== "DISABLED") {
    secondaryPlatforms.push({
      key: "codechef",
      label: "CodeChef",
      dto: cc,
      summary:
        cc.totalSolved !== undefined
          ? `${cc.totalSolved}+ Problems Solved`
          : cc.rating !== undefined
          ? `Rating: ${Math.round(cc.rating)}`
          : "Competitive Profile",
      defaultUrl: "https://www.codechef.com/",
      icon: <Code className="w-4 h-4 text-amber-400" />,
    });
  }

  const gfg = stats.geeksforgeeks || stats.platforms?.geeksforgeeks;
  if (gfg && gfg.status !== "DISABLED" && gfg.status !== "UNAVAILABLE") {
    secondaryPlatforms.push({
      key: "geeksforgeeks",
      label: "GeeksforGeeks",
      dto: gfg,
      summary:
        gfg.totalSolved !== undefined ? `${gfg.totalSolved}+ Problems Solved` : "DSA & Practice Profile",
      defaultUrl: "https://www.geeksforgeeks.org/",
      icon: <Award className="w-4 h-4 text-emerald-400" />,
    });
  }

  const codolio = stats.codolio || stats.platforms?.codolio;
  if (codolio && codolio.status !== "DISABLED" && codolio.status !== "UNAVAILABLE") {
    secondaryPlatforms.push({
      key: "codolio",
      label: "Codolio",
      dto: codolio,
      summary:
        codolio.totalSolved !== undefined ? `${codolio.totalSolved}+ Tracked Problems` : "Unified Coding Profile",
      defaultUrl: "https://codolio.com/",
      icon: <Activity className="w-4 h-4 text-[var(--color-accent)]" />,
    });
  }

  const renderStatusBadge = (platformKey: string, status?: string, lastSyncedAt?: string) => {
    const isSnapshotOnly = SNAPSHOT_ONLY_PLATFORMS.has(platformKey.toLowerCase());
    const syncedTime = formatSyncTime(lastSyncedAt);

    if (isSnapshotOnly || status === "FALLBACK" || !status) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-stone-500/10 text-stone-400 border border-stone-500/20">
          <Clock className="w-2.5 h-2.5 text-stone-400" />
          {syncedTime ? `Last synced · ${syncedTime}` : "Snapshot"}
        </span>
      );
    }

    if (status === "SYNCED" || status === "LIVE") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {syncedTime ? `Synced · ${syncedTime}` : "Synced"}
        </span>
      );
    }

    if (status === "STALE") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-2.5 h-2.5 text-amber-500" />
          {syncedTime ? `Last synced · ${syncedTime}` : "Last synced"}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase bg-stone-500/10 text-stone-400 border border-stone-500/20">
        Snapshot
      </span>
    );
  };

  return (
    <section id="activity" aria-labelledby="dev-activity-title" className="activity-section py-20 relative">
      <div className="parallax-watermark" aria-hidden="true">
        ACTIVITY
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <span className="section-tagline">{"// DEVELOPER TELEMETRY"}</span>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <Activity className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Spring Boot Normalized Cache · PostgreSQL</span>
            </div>
          </div>
          <h2 id="dev-activity-title" className="section-title">
            Coding Activity &amp; Rigor
          </h2>
        </RevealOnScroll>

        {/* Primary Hierarchy Grid: LeetCode & GitHub */}
        <RevealOnScroll delay={0.08} className="activity-grid grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-6">
          {/* Primary Pillar 1: LeetCode */}
          <article className="activity-card lg:col-span-7 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] p-6 sm:p-8 flex flex-col justify-between backdrop-blur-md transition-all duration-300 hover:border-[var(--border-glass-glow)] hover:bg-[var(--bg-card-hover)]">
            <div>
              <header className="flex items-center justify-between pb-4 border-b border-[var(--border-glass)] mb-6 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Code className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    LeetCode
                  </h3>
                </div>
                {renderStatusBadge("leetcode", lc.status, lc.lastSyncedAt)}
              </header>

              <div className="mb-5">
                <div className="font-heading font-extrabold text-5xl sm:text-7xl tracking-tighter text-[var(--text-primary)] leading-none">
                  <AnimatedCounter value={lc.totalSolved !== undefined ? lc.totalSolved : 400} />
                  <span className="text-[var(--color-accent)]">+</span>
                </div>
                <p className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mt-2">
                  Problems Solved · Core Java &amp; Data Structures
                </p>
              </div>

              {(lc.easy !== undefined || lc.medium !== undefined || lc.hard !== undefined) && (() => {
                const easyVal = lc.easy ?? 0;
                const medVal = lc.medium ?? 0;
                const hardVal = lc.hard ?? 0;
                const denom = Math.max(1, easyVal + medVal + hardVal);
                return (
                  <div className="space-y-3 mb-6">
                    <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden flex gap-0.5">
                      <div className="h-full bg-emerald-400/80 transition-all duration-700" style={{ width: `${(easyVal / denom) * 100}%` }} />
                      <div className="h-full bg-amber-400/80 transition-all duration-700" style={{ width: `${(medVal / denom) * 100}%` }} />
                      <div className="h-full bg-rose-400/80 transition-all duration-700" style={{ width: `${(hardVal / denom) * 100}%` }} />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="activity-substat p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                        <span className="font-mono text-[10px] text-emerald-400 uppercase font-semibold block">
                          Easy
                        </span>
                        <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                          {lc.easy ?? "—"}
                        </span>
                      </div>
                      <div className="activity-substat p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                        <span className="font-mono text-[10px] text-amber-400 uppercase font-semibold block">
                          Medium
                        </span>
                        <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                          {lc.medium ?? "—"}
                        </span>
                      </div>
                      <div className="activity-substat p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                        <span className="font-mono text-[10px] text-rose-400 uppercase font-semibold block">
                          Hard
                        </span>
                        <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                          {lc.hard ?? "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-muted)] pb-2">
                {lc.rating !== undefined && (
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

            <footer className="activity-card-footer pt-4 border-t border-[var(--border-glass)] mt-4 flex items-center justify-between flex-wrap gap-2">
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
          <article className="activity-card lg:col-span-5 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] p-6 sm:p-8 flex flex-col justify-between backdrop-blur-md transition-all duration-300 hover:border-[var(--border-glass-glow)] hover:bg-[var(--bg-card-hover)]">
            <div>
              <header className="flex items-center justify-between pb-4 border-b border-[var(--border-glass)] mb-6 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                    <Github className="w-4 h-4" />
                  </div>
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    GitHub
                  </h3>
                </div>
                {renderStatusBadge("github", gh.status, gh.lastSyncedAt)}
              </header>

              <div className="mb-6">
                <div className="font-heading font-extrabold text-5xl sm:text-7xl tracking-tighter text-[var(--text-primary)] leading-none">
                  <AnimatedCounter value={gh.repositories !== undefined ? gh.repositories : 18} />
                </div>
                <p className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mt-2">
                  Public Repositories
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="activity-substat p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase font-semibold block">
                    Stars
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    <AnimatedCounter value={gh.stars ?? 0} />
                  </span>
                </div>
                <div className="activity-substat p-3.5 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.02)]">
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase font-semibold block">
                    Followers
                  </span>
                  <span className="font-heading font-bold text-xl text-[var(--text-primary)]">
                    <AnimatedCounter value={gh.followers ?? 0} />
                  </span>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Synchronized via official GitHub REST API through Spring Boot backend cache.
              </p>
            </div>

            <footer className="activity-card-footer pt-4 border-t border-[var(--border-glass)] mt-4 flex items-center justify-between flex-wrap gap-2">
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
        </RevealOnScroll>

        {/* Secondary Platforms Grid */}
        {secondaryPlatforms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secondaryPlatforms.map((item) => (
              <div
                key={item.key}
                className="activity-secondary-card p-5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-card)] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-lg bg-[rgba(255,255,255,0.04)] shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-heading font-bold text-sm text-[var(--text-primary)]">
                        {item.label}
                      </h4>
                      {renderStatusBadge(item.key, item.dto.status, item.dto.lastSyncedAt)}
                    </div>
                    <p className="font-mono text-xs text-[var(--text-muted)] mt-1 truncate">
                      {item.summary}
                    </p>
                  </div>
                </div>
                <a
                  href={item.dto.profileUrl || item.defaultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${item.label} Profile`}
                  className="social-btn shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
