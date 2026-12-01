"use client";

import React, { useState, useEffect } from "react";
import {
  getAdminPlatformAccounts,
  updateAdminPlatformAccount,
  triggerManualSync,
} from "@/lib/api/profileStats";
import { getStoredToken } from "@/lib/api/admin";
import { RefreshCw, Settings2, Check, X, ExternalLink, Clock } from "lucide-react";

interface PlatformAccountAdmin {
  id: number;
  platform: string;
  username?: string;
  profileUrl?: string;
  enabled: boolean;
  verified: boolean;
  fallbackTotalSolved?: number;
  fallbackRating?: number;
  fallbackRank?: string;
  fallbackBadges?: number;
  fallbackRepos?: number;
  fallbackStars?: number;
  status: string;
  lastSyncedAt?: string;
}

export default function DeveloperStatsTab({ token }: { token?: string }) {
  const [accounts, setAccounts] = useState<PlatformAccountAdmin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PlatformAccountAdmin>>({});

  const authToken = token || getStoredToken() || "";

  const loadAccounts = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAdminPlatformAccounts(authToken);
      setAccounts(data);
    } catch {
      setMessage({ type: "error", text: "Failed to load platform accounts from backend." });
    } finally {
      setIsLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    if (authToken) {
      loadAccounts();
    }
  }, [authToken, loadAccounts]);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setMessage(null);
    try {
      const res = await triggerManualSync(authToken);
      if (res.success) {
        setMessage({ type: "success", text: res.message });
        await loadAccounts();
      } else {
        setMessage({ type: "error", text: res.message });
      }
    } catch {
      setMessage({ type: "error", text: "Sync request failed." });
    } finally {
      setIsSyncing(false);
    }
  };

  const startEdit = (acc: PlatformAccountAdmin) => {
    setEditingPlatform(acc.platform);
    setEditForm({ ...acc });
  };

  const saveEdit = async (platform: string) => {
    try {
      await updateAdminPlatformAccount(authToken, platform, editForm);
      setMessage({ type: "success", text: `Updated ${platform} account settings.` });
      setEditingPlatform(null);
      await loadAccounts();
    } catch {
      setMessage({ type: "error", text: `Failed to update ${platform}.` });
    }
  };

  const getStatusClasses = (status?: string) => {
    switch (status) {
      case "SYNCED":
      case "LIVE":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "STALE":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "FALLBACK":
      case "DISABLED":
        return "bg-stone-500/10 text-stone-400 border border-stone-500/20";
      default:
        return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] backdrop-blur-md">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--color-accent)] block mb-1">
            {"// DEVELOPER ACTIVITY INTEGRATION"}
          </span>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Coding Profiles &amp; Cache Sync
          </h2>
          <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
            Enable or disable platforms, update usernames, manage snapshot fallbacks, and trigger authenticated sync.
          </p>
        </div>
        <button
          onClick={handleSyncNow}
          disabled={isSyncing}
          className="btn-primary text-xs font-mono uppercase tracking-wider py-2.5 px-5 disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "Synchronizing..." : "Sync Platforms"}</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-mono flex items-center justify-between ${
            message.type === "success"
              ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
              : "bg-rose-500/10 text-rose-300 border border-rose-500/20"
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-[var(--text-muted)] hover:text-white ml-4">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Accounts List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <div className="p-12 text-center text-xs font-mono text-[var(--color-accent)] animate-pulse">
            LOADING PLATFORM ACCOUNTS...
          </div>
        ) : (
          accounts.map((acc) => {
            const isEditing = editingPlatform === acc.platform;

            return (
              <div
                key={acc.platform}
                className="p-6 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] space-y-4 backdrop-blur-md"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-heading font-bold text-base uppercase tracking-wider text-[var(--text-primary)]">
                      {acc.platform}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${getStatusClasses(acc.status)}`}>
                      {acc.status === "FALLBACK" ? "SNAPSHOT" : acc.status}
                    </span>
                    <span className={`text-[11px] font-mono ${acc.enabled ? "text-emerald-400" : "text-[var(--text-muted)]"}`}>
                      {acc.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {acc.profileUrl && !isEditing && (
                      <a
                        href={acc.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-full border border-[var(--border-glass)] text-[var(--text-muted)] hover:text-white hover:border-[var(--color-accent)] transition-colors"
                        title="Open profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => saveEdit(acc.platform)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          onClick={() => setEditingPlatform(null)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-glass)] text-[var(--text-secondary)] hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEdit(acc)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] hover:border-[var(--color-accent)] text-[var(--text-secondary)] hover:text-white transition-all"
                      >
                        <Settings2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                        <span>Configure</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Edit Form or Read View */}
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[var(--border-glass)]">
                    <div>
                      <label className="block text-[11px] font-mono text-[var(--text-muted)] uppercase mb-1.5">
                        Username / Handle
                      </label>
                      <input
                        type="text"
                        value={editForm.username || ""}
                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-[var(--text-muted)] uppercase mb-1.5">
                        Profile URL
                      </label>
                      <input
                        type="text"
                        value={editForm.profileUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, profileUrl: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-[var(--text-muted)] uppercase mb-1.5">
                        Snapshot Solved Count
                      </label>
                      <input
                        type="number"
                        value={editForm.fallbackTotalSolved ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, fallbackTotalSolved: e.target.value ? parseInt(e.target.value) : undefined })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-[var(--text-muted)] uppercase mb-1.5">
                        Snapshot Rating
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={editForm.fallbackRating ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, fallbackRating: e.target.value ? parseFloat(e.target.value) : undefined })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-[var(--text-muted)] uppercase mb-1.5">
                        Snapshot Repos / Badges
                      </label>
                      <input
                        type="number"
                        value={editForm.fallbackRepos ?? editForm.fallbackBadges ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? parseInt(e.target.value) : undefined;
                          setEditForm({ ...editForm, fallbackRepos: val, fallbackBadges: val });
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-sm text-white focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div className="flex items-center gap-5 pt-5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={editForm.enabled ?? true}
                          onChange={(e) => setEditForm({ ...editForm, enabled: e.target.checked })}
                          className="rounded accent-[var(--color-accent)]"
                        />
                        <span>Enabled</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={editForm.verified ?? false}
                          onChange={(e) => setEditForm({ ...editForm, verified: e.target.checked })}
                          className="rounded accent-[var(--color-accent)]"
                        />
                        <span>Verified</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-glass)] text-xs font-mono text-[var(--text-muted)]">
                    <div>
                      <span>Handle: </span>
                      <strong className="text-[var(--text-primary)]">{acc.username || "—"}</strong>
                    </div>
                    <div>
                      <span>Snapshot Solved: </span>
                      <strong className="text-[var(--text-primary)]">
                        {acc.fallbackTotalSolved !== undefined && acc.fallbackTotalSolved !== null ? acc.fallbackTotalSolved : "—"}
                      </strong>
                    </div>
                    <div>
                      <span>Snapshot Rating: </span>
                      <strong className="text-[var(--text-primary)]">
                        {acc.fallbackRating !== undefined && acc.fallbackRating !== null ? acc.fallbackRating : "—"}
                      </strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[var(--color-accent)]" />
                      <span>Last Synced: </span>
                      <span className="text-[var(--text-secondary)]">
                        {acc.lastSyncedAt ? new Date(acc.lastSyncedAt).toLocaleString() : "Never"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
