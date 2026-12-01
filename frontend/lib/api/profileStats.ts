/**
 * Developer Profile Stats API Client
 * Single integration contract with Spring Boot backend (/api/profile/stats).
 * Handles persistent cache reading, freshness statuses, and graceful client fallback.
 */

export type SyncStatusType =
  | "LIVE"
  | "SYNCED"
  | "STALE"
  | "FALLBACK"
  | "DISABLED"
  | "ERROR"
  | "UNAVAILABLE";

export interface PlatformStatsDto {
  platform: string;
  username?: string;
  profileUrl?: string;
  status: SyncStatusType;
  lastSyncedAt?: string;
  totalSolved?: number;
  easy?: number;
  medium?: number;
  hard?: number;
  rating?: number;
  rank?: string;
  badges?: number;
  followers?: number;
  repositories?: number;
  stars?: number;
}

export interface UnifiedProfileStats {
  lastUpdated: string;
  github?: PlatformStatsDto;
  leetcode?: PlatformStatsDto;
  hackerrank?: PlatformStatsDto;
  codechef?: PlatformStatsDto;
  geeksforgeeks?: PlatformStatsDto;
  codolio?: PlatformStatsDto;
  platforms?: Record<string, PlatformStatsDto>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Verified fallback baseline when backend is offline or compiling
export const FALLBACK_PROFILE_STATS: UnifiedProfileStats = {
  lastUpdated: new Date().toISOString(),
  github: {
    platform: "github",
    username: "Nish0178",
    profileUrl: "https://github.com/Nish0178",
    status: "FALLBACK",
    repositories: 18,
    followers: 42,
    stars: 5,
  },
  leetcode: {
    platform: "leetcode",
    username: "Nishant_trivedi01111",
    profileUrl: "https://leetcode.com/u/Nishant_trivedi01111/",
    status: "FALLBACK",
    totalSolved: 400,
    easy: 150,
    medium: 200,
    hard: 50,
    rating: 1415,
    rank: "283,969",
  },
  hackerrank: {
    platform: "hackerrank",
    username: "trivedinishant81",
    profileUrl: "https://www.hackerrank.com/profile/trivedinishant81",
    status: "FALLBACK",
    badges: 5,
    stars: 20,
  },
  codechef: {
    platform: "codechef",
    profileUrl: "https://www.codechef.com/",
    status: "FALLBACK",
    totalSolved: 500,
  },
};

/**
 * Fetch unified developer profile statistics.
 * Client never crashes; returns verified fallback if network drops.
 */
export async function getProfileStats(): Promise<UnifiedProfileStats> {
  try {
    const isBrowser = typeof window !== "undefined";
    const endpoint = isBrowser ? "/api/profile/stats" : `${API_BASE_URL}/api/profile/stats`;
    const res = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 300 }, // Cache on server/CDN for 5 minutes
    });

    if (!res.ok) {
      console.warn(`[ProfileStatsAPI] Backend responded with status: ${res.status}. Falling back to baseline.`);
      return FALLBACK_PROFILE_STATS;
    }

    const data: UnifiedProfileStats = await res.json();
    return data;
  } catch (err) {
    console.warn("[ProfileStatsAPI] Connection to backend failed. Using resilient fallback baseline.", err);
    return FALLBACK_PROFILE_STATS;
  }
}

/**
 * Admin: Trigger manual synchronization.
 */
export async function triggerManualSync(token: string): Promise<{ success: boolean; message: string }> {
  try {
    const isBrowser = typeof window !== "undefined";
    const endpoint = isBrowser ? "/api/admin/profile-stats/sync" : `${API_BASE_URL}/api/admin/profile-stats/sync`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      throw new Error(`Sync failed with HTTP ${res.status}`);
    }

    const result = await res.json();
    return { success: true, message: `Synchronized ${result.successCount || 0} platforms successfully.` };
  } catch (err) {
    return { success: false, message: (err as Error).message || "Sync failed" };
  }
}

/**
 * Admin: Get all platform accounts.
 */
export async function getAdminPlatformAccounts(token: string) {
  const isBrowser = typeof window !== "undefined";
  const endpoint = isBrowser ? "/api/admin/profile-stats/accounts" : `${API_BASE_URL}/api/admin/profile-stats/accounts`;
  const res = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error("Failed to load platform accounts");
  return res.json();
}

/**
 * Admin: Update platform account configuration.
 */
export async function updateAdminPlatformAccount(token: string, platform: string, payload: any) {
  const isBrowser = typeof window !== "undefined";
  const endpoint = isBrowser ? `/api/admin/profile-stats/accounts/${platform}` : `${API_BASE_URL}/api/admin/profile-stats/accounts/${platform}`;
  const res = await fetch(endpoint, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update platform account ${platform}`);
  return res.json();
}