"use client";

import React, { useState, useEffect } from "react";
import {
  getAdminPlatformAccounts,
  updateAdminPlatformAccount,
  triggerManualSync,
} from "@/lib/api/profileStats";
import { getStoredToken } from "@/lib/api/admin";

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

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
            Developer Activity &amp; Coding Stats
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Configure external developer platform accounts, baseline fallback metrics, and trigger on-demand sync.
          </p>
        </div>
        <button
          onClick={handleSyncNow}
          disabled={isSyncing}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50 transition-colors shadow-sm"
        >
          {isSyncing ? "Synchronizing..." : "Sync Platforms Now"}
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-sm font-mono ${
            message.type === "success"
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Accounts List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <div className="p-12 text-center text-sm font-mono text-neutral-400">
            Loading platform accounts...
          </div>
        ) : (
          accounts.map((acc) => {
            const isEditing = editingPlatform === acc.platform;

            return (
              <div
                key={acc.platform}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-base uppercase font-mono text-neutral-900 dark:text-white">
                      {acc.platform}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold ${
                        acc.status === "SYNCED" || acc.status === "LIVE"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : acc.status === "STALE"
                          ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                          : acc.status === "FALLBACK"
                          ? "bg-stone-500/10 text-stone-600 border border-stone-500/20"
                          : "bg-red-500/10 text-red-600 border border-red-500/20"
                      }`}
                    >
                      {acc.status}
                    </span>
                    {acc.enabled ? (
                      <span className="text-[11px] font-mono text-emerald-600">Enabled</span>
                    ) : (
                      <span className="text-[11px] font-mono text-neutral-400">Disabled</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => saveEdit(acc.platform)}
                          className="px-3 py-1 rounded-lg text-xs font-mono font-semibold bg-emerald-600 text-white"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingPlatform(null)}
                          className="px-3 py-1 rounded-lg text-xs font-mono bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEdit(acc)}
                        className="px-3 py-1 rounded-lg text-xs font-mono bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200"
                      >
                        Configure
                      </button>
                    )}
                  </div>
                </div>

                {/* Edit Form or Read View */}
                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <div>
                      <label className="block text-xs font-mono text-neutral-500 mb-1">Username / Handle</label>
                      <input
                        type="text"
                        value={editForm.username || ""}
                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neutral-500 mb-1">Profile URL</label>
                      <input
                        type="text"
                        value={editForm.profileUrl || ""}
                        onChange={(e) => setEditForm({ ...editForm, profileUrl: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neutral-500 mb-1">Fallback Solved Count</label>
                      <input
                        type="number"
                        value={editForm.fallbackTotalSolved ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, fallbackTotalSolved: e.target.value ? parseInt(e.target.value) : undefined })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neutral-500 mb-1">Fallback Rating</label>
                      <input
                        type="number"
                        step="0.1"
                        value={editForm.fallbackRating ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, fallbackRating: e.target.value ? parseFloat(e.target.value) : undefined })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-neutral-500 mb-1">Fallback Repos / Badges</label>
                      <input
                        type="number"
                        value={editForm.fallbackRepos ?? editForm.fallbackBadges ?? ""}
                        onChange={(e) => {
                          const val = e.target.value ? parseInt(e.target.value) : undefined;
                          setEditForm({ ...editForm, fallbackRepos: val, fallbackBadges: val });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-4 pt-5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                        <input
                          type="checkbox"
                          checked={editForm.enabled ?? true}
                          onChange={(e) => setEditForm({ ...editForm, enabled: e.target.checked })}
                          className="rounded"
                        />
                        <span>Enabled</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                        <input
                          type="checkbox"
                          checked={editForm.verified ?? false}
                          onChange={(e) => setEditForm({ ...editForm, verified: e.target.checked })}
                          className="rounded"
                        />
                        <span>Verified</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono text-neutral-500">
                    <div>
                      <span>Handle: </span>
                      <strong className="text-neutral-900 dark:text-neutral-200">{acc.username || "—"}</strong>
                    </div>
                    <div>
                      <span>Fallback Solved: </span>
                      <strong className="text-neutral-900 dark:text-neutral-200">
                        {acc.fallbackTotalSolved !== undefined && acc.fallbackTotalSolved !== null ? acc.fallbackTotalSolved : "—"}
                      </strong>
                    </div>
                    <div>
                      <span>Fallback Rating: </span>
                      <strong className="text-neutral-900 dark:text-neutral-200">
                        {acc.fallbackRating !== undefined && acc.fallbackRating !== null ? acc.fallbackRating : "—"}
                      </strong>
                    </div>
                    <div>
                      <span>Last Synced: </span>
                      <span className="text-neutral-400">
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