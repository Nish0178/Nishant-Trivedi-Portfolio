package com.nishant.portfolio.platform;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class ProfileStatsServiceTest {

    private PlatformAccountRepository accountRepository;
    private PlatformStatsRepository statsRepository;
    private SyncLogRepository syncLogRepository;
    private PlatformClient gitHubClient;
    private PlatformClient leetCodeClient;
    private ProfileStatsService service;

    @BeforeEach
    void setUp() {
        accountRepository = Mockito.mock(PlatformAccountRepository.class);
        statsRepository = Mockito.mock(PlatformStatsRepository.class);
        syncLogRepository = Mockito.mock(SyncLogRepository.class);

        gitHubClient = Mockito.mock(PlatformClient.class);
        when(gitHubClient.getPlatform()).thenReturn(PlatformType.GITHUB);

        leetCodeClient = Mockito.mock(PlatformClient.class);
        when(leetCodeClient.getPlatform()).thenReturn(PlatformType.LEETCODE);

        List<PlatformClient> clients = List.of(gitHubClient, leetCodeClient);
        service = new ProfileStatsService(accountRepository, statsRepository, syncLogRepository, clients);
    }

    @Test
    void testUnifiedStatsReturnsCachedSnapshot() {
        PlatformAccount ghAccount = new PlatformAccount(PlatformType.GITHUB, "Nish0178", "https://github.com/Nish0178");
        PlatformStats ghStats = new PlatformStats(ghAccount);
        ghStats.setPublicRepos(18);
        ghStats.setFollowers(42);
        ghStats.setStars(12);
        ghStats.setStatus(SyncStatus.SYNCED);
        ghStats.setLastSyncedAt(Instant.now());

        when(accountRepository.findAll()).thenReturn(List.of(ghAccount));
        when(statsRepository.findByAccount(ghAccount)).thenReturn(Optional.of(ghStats));

        UnifiedProfileStatsResponse response = service.getUnifiedStats();

        assertNotNull(response);
        assertNotNull(response.getGithub());
        assertEquals("Nish0178", response.getGithub().getUsername());
        assertEquals(18, response.getGithub().getRepositories());
        assertEquals("SYNCED", response.getGithub().getStatus());
    }

    @Test
    void testCachedFallbackWhenApiFailsRetainsPreviousValidSnapshot() throws Exception {
        PlatformAccount lcAccount = new PlatformAccount(PlatformType.LEETCODE, "Nishant_trivedi01111", "https://leetcode.com/u/Nishant_trivedi01111/");
        PlatformStats previousSnapshot = new PlatformStats(lcAccount);
        previousSnapshot.setTotalSolved(410);
        previousSnapshot.setRating(1415.0);
        previousSnapshot.setStatus(SyncStatus.SYNCED);
        previousSnapshot.setLastSyncedAt(Instant.now().minus(1, ChronoUnit.HOURS));

        when(statsRepository.findByAccount(lcAccount)).thenReturn(Optional.of(previousSnapshot));
        when(leetCodeClient.fetchStats(lcAccount)).thenThrow(new RuntimeException("Cloudflare challenge / network timeout"));

        boolean result = service.syncPlatformAccount(lcAccount);

        assertFalse(result); // sync attempt failed
        // Verify previous snapshot was RETAINED and marked STALE (not wiped to zero/null!)
        assertEquals(410, previousSnapshot.getTotalSolved());
        assertEquals(1415.0, previousSnapshot.getRating());
        assertEquals(SyncStatus.STALE, previousSnapshot.getStatus());
        verify(statsRepository).save(previousSnapshot);
        verify(syncLogRepository).save(any(SyncLog.class));
    }

    @Test
    void testConfiguredFallbackAppliedWhenNoPreviousSnapshotExists() throws Exception {
        PlatformAccount ccAccount = new PlatformAccount(PlatformType.CODECHEF, "Nish0178", "https://www.codechef.com/");
        ccAccount.setFallbackTotalSolved(500);

        when(statsRepository.findByAccount(ccAccount)).thenReturn(Optional.empty());

        // Platform has no registered client in this test setup
        boolean result = service.syncPlatformAccount(ccAccount);

        assertFalse(result);
        verify(statsRepository).save(argThat(stats ->
                stats.getTotalSolved() == 500 && stats.getStatus() == SyncStatus.FALLBACK
        ));
    }

    @Test
    void testErrorIsolationOnePlatformFailingDoesNotAffectOthers() throws Exception {
        PlatformAccount ghAccount = new PlatformAccount(PlatformType.GITHUB, "Nish0178", "https://github.com/Nish0178");
        PlatformAccount lcAccount = new PlatformAccount(PlatformType.LEETCODE, "Nishant_trivedi01111", "https://leetcode.com/u/Nishant_trivedi01111/");

        when(accountRepository.findAll()).thenReturn(List.of(ghAccount, lcAccount));

        // GitHub succeeds
        NormalizedPlatformData ghData = new NormalizedPlatformData(PlatformType.GITHUB)
                .username("Nish0178")
                .publicRepos(18)
                .stars(5);
        when(gitHubClient.fetchStats(ghAccount)).thenReturn(ghData);

        // LeetCode fails
        when(leetCodeClient.fetchStats(lcAccount)).thenThrow(new RuntimeException("API Down"));

        Map<String, Object> summary = service.syncAll(true);

        assertNotNull(summary);
        assertEquals(1, summary.get("successCount"));
        assertEquals(1, summary.get("failureCount"));

        @SuppressWarnings("unchecked")
        Map<String, String> platforms = (Map<String, String>) summary.get("platforms");
        assertEquals("SUCCESS", platforms.get("github"));
        assertTrue(platforms.get("leetcode").contains("FALLBACK") || platforms.get("leetcode").contains("ERROR"));
    }

    @Test
    void testDisabledAccountIsSkippedDuringSync() {
        PlatformAccount disabledAccount = new PlatformAccount(PlatformType.GEEKSFORGEEKS, null, "https://www.geeksforgeeks.org/");
        disabledAccount.setEnabled(false);

        when(accountRepository.findAll()).thenReturn(List.of(disabledAccount));

        Map<String, Object> summary = service.syncAll(true);

        @SuppressWarnings("unchecked")
        Map<String, String> platforms = (Map<String, String>) summary.get("platforms");
        assertEquals("SKIPPED_DISABLED", platforms.get("geeksforgeeks"));
    }
}