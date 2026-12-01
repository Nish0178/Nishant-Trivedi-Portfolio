package com.nishant.portfolio.platform;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
public class ProfileStatsService {

    private static final Logger log = LoggerFactory.getLogger(ProfileStatsService.class);

    private final PlatformAccountRepository accountRepository;
    private final PlatformStatsRepository statsRepository;
    private final SyncLogRepository syncLogRepository;
    private final Map<PlatformType, PlatformClient> clientMap = new EnumMap<>(PlatformType.class);

    @Value("${app.platform-sync.stale-threshold-hours:6}")
    private int staleThresholdHours = 6;

    public ProfileStatsService(
            PlatformAccountRepository accountRepository,
            PlatformStatsRepository statsRepository,
            SyncLogRepository syncLogRepository,
            List<PlatformClient> clients
    ) {
        this.accountRepository = accountRepository;
        this.statsRepository = statsRepository;
        this.syncLogRepository = syncLogRepository;
        for (PlatformClient client : clients) {
            this.clientMap.put(client.getPlatform(), client);
        }
    }

    /**
     * Unified Public Profile Statistics Endpoint
     * Returns cached snapshots from PostgreSQL with status indicators.
     */
    @Transactional(readOnly = true)
    public UnifiedProfileStatsResponse getUnifiedStats() {
        UnifiedProfileStatsResponse response = new UnifiedProfileStatsResponse();
        Instant latestSync = null;

        List<PlatformAccount> accounts = accountRepository.findAll();
        for (PlatformAccount account : accounts) {
            Optional<PlatformStats> statsOpt = statsRepository.findByAccount(account);
            PlatformStatsDto dto;

            if (statsOpt.isPresent()) {
                PlatformStats stats = statsOpt.get();
                // Check if data is stale
                if (stats.getStatus() == SyncStatus.SYNCED && stats.getLastSyncedAt() != null) {
                    Duration age = Duration.between(stats.getLastSyncedAt(), Instant.now());
                    if (age.toHours() >= staleThresholdHours) {
                        stats.setStatus(SyncStatus.STALE);
                    }
                }
                dto = PlatformStatsDto.fromEntity(stats);
                if (stats.getLastSyncedAt() != null) {
                    if (latestSync == null || stats.getLastSyncedAt().isAfter(latestSync)) {
                        latestSync = stats.getLastSyncedAt();
                    }
                }
            } else if (!account.isEnabled()) {
                dto = PlatformStatsDto.fromAccount(account, SyncStatus.DISABLED);
            } else if (account.getFallbackTotalSolved() != null || account.getFallbackRating() != null || account.getFallbackRepos() != null) {
                dto = PlatformStatsDto.fromAccount(account, SyncStatus.FALLBACK);
            } else {
                dto = PlatformStatsDto.fromAccount(account, SyncStatus.UNAVAILABLE);
            }

            response.setPlatform(account.getPlatform().getKey(), dto);
        }

        response.setLastUpdated(latestSync != null ? latestSync : Instant.now());
        return response;
    }

    /**
     * Scheduled synchronization runner.
     * Default: Runs every 30 minutes (1,800,000 ms), initial delay 60 seconds.
     */
    @Scheduled(
            fixedRateString = "${app.platform-sync.rate-ms:1800000}",
            initialDelayString = "${app.platform-sync.initial-delay-ms:60000}"
    )
    public void scheduledSync() {
        log.info("Starting scheduled developer statistics synchronization");
        try {
            syncAll(false);
        } catch (Exception e) {
            log.error("Scheduled developer statistics sync encountered error: {}", e.getMessage());
        }
    }

    /**
     * Synchronize all enabled platforms.
     */
    public synchronized Map<String, Object> syncAll(boolean force) {
        log.info("Starting developer statistics synchronization (force={})", force);
        List<PlatformAccount> accounts = accountRepository.findAll();
        Map<String, String> results = new LinkedHashMap<>();

        int successCount = 0;
        int failureCount = 0;

        for (PlatformAccount account : accounts) {
            if (!account.isEnabled()) {
                results.put(account.getPlatform().getKey(), "SKIPPED_DISABLED");
                continue;
            }

            try {
                boolean success = syncPlatformAccount(account);
                if (success) {
                    successCount++;
                    results.put(account.getPlatform().getKey(), "SUCCESS");
                } else {
                    failureCount++;
                    results.put(account.getPlatform().getKey(), "FALLBACK_APPLIED");
                }
            } catch (Exception e) {
                failureCount++;
                results.put(account.getPlatform().getKey(), "ERROR: " + e.getMessage());
            }
        }

        log.info("Synchronization completed: {} successful, {} fallback/failed", successCount, failureCount);
        return Map.of(
                "success", true,
                "syncedAt", Instant.now().toString(),
                "successCount", successCount,
                "failureCount", failureCount,
                "platforms", results
        );
    }

    /**
     * Synchronize a specific platform by type.
     */
    public synchronized boolean syncPlatform(PlatformType platform) {
        Optional<PlatformAccount> accountOpt = accountRepository.findByPlatform(platform);
        if (accountOpt.isEmpty()) {
            throw new IllegalArgumentException("Platform account not found: " + platform);
        }
        return syncPlatformAccount(accountOpt.get());
    }

    /**
     * Isolated platform synchronization with fallback and audit logging.
     */
    @Transactional
    public boolean syncPlatformAccount(PlatformAccount account) {
        Instant startTime = Instant.now();
        PlatformType platform = account.getPlatform();
        PlatformClient client = clientMap.get(platform);

        SyncLog syncLog = new SyncLog(platform.name(), startTime, "IN_PROGRESS");

        if (client == null) {
            syncLog.setCompletedAt(Instant.now());
            syncLog.setStatus("UNSUPPORTED");
            syncLog.setErrorMessage("No platform client adapter registered for " + platform);
            syncLogRepository.save(syncLog);
            applyFallbackOrStale(account, "No client adapter registered");
            return false;
        }

        try {
            NormalizedPlatformData data = client.fetchStats(account);
            saveSuccessfulStats(account, data);

            syncLog.setCompletedAt(Instant.now());
            syncLog.setStatus("SUCCESS");
            syncLog.setHttpStatus(data.getHttpStatus());
            syncLog.setRecordsUpdated(1);
            syncLogRepository.save(syncLog);
            return true;

        } catch (Exception e) {
            log.warn("Synchronization failed for platform {}: {}", platform, e.getMessage());

            syncLog.setCompletedAt(Instant.now());
            syncLog.setStatus("FAILURE");
            syncLog.setErrorMessage(e.getMessage());
            syncLogRepository.save(syncLog);

            applyFallbackOrStale(account, e.getMessage());
            return false;
        }
    }

    private void saveSuccessfulStats(PlatformAccount account, NormalizedPlatformData data) {
        PlatformStats stats = statsRepository.findByAccount(account)
                .orElseGet(() -> new PlatformStats(account));

        if (data.getTotalSolved() != null) stats.setTotalSolved(data.getTotalSolved());
        if (data.getEasySolved() != null) stats.setEasySolved(data.getEasySolved());
        if (data.getMediumSolved() != null) stats.setMediumSolved(data.getMediumSolved());
        if (data.getHardSolved() != null) stats.setHardSolved(data.getHardSolved());
        if (data.getRating() != null) stats.setRating(data.getRating());
        if (data.getGlobalRank() != null) stats.setGlobalRank(data.getGlobalRank());
        if (data.getBadges() != null) stats.setBadges(data.getBadges());
        if (data.getFollowers() != null) stats.setFollowers(data.getFollowers());
        if (data.getPublicRepos() != null) stats.setPublicRepos(data.getPublicRepos());
        if (data.getStars() != null) stats.setStars(data.getStars());

        stats.setStatus(SyncStatus.SYNCED);
        stats.setLastSyncedAt(Instant.now());
        stats.setErrorMessage(null);
        if (data.getRawData() != null) stats.setRawData(data.getRawData());

        statsRepository.save(stats);
    }

    private void applyFallbackOrStale(PlatformAccount account, String errorMsg) {
        Optional<PlatformStats> existingOpt = statsRepository.findByAccount(account);

        if (existingOpt.isPresent()) {
            // RETAIN previous valid snapshot! Mark status STALE
            PlatformStats stats = existingOpt.get();
            stats.setStatus(SyncStatus.STALE);
            stats.setErrorMessage(errorMsg);
            statsRepository.save(stats);
            log.info("Retained cached snapshot for platform {} (marked STALE)", account.getPlatform());
        } else {
            // No previous snapshot exists -> Apply configured fallback values if available
            PlatformStats stats = new PlatformStats(account);
            if (account.getFallbackTotalSolved() != null || account.getFallbackRating() != null || account.getFallbackRepos() != null) {
                stats.setTotalSolved(account.getFallbackTotalSolved());
                stats.setRating(account.getFallbackRating());
                stats.setGlobalRank(account.getFallbackRank());
                stats.setBadges(account.getFallbackBadges());
                stats.setPublicRepos(account.getFallbackRepos());
                stats.setStars(account.getFallbackStars());
                stats.setStatus(SyncStatus.FALLBACK);
            } else {
                stats.setStatus(SyncStatus.UNAVAILABLE);
            }
            stats.setErrorMessage(errorMsg);
            stats.setLastSyncedAt(Instant.now());
            statsRepository.save(stats);
            log.info("Applied configured fallback for platform {} (marked {})", account.getPlatform(), stats.getStatus());
        }
    }

    /**
     * Admin: Retrieve all platform accounts with current status.
     */
    @Transactional(readOnly = true)
    public List<PlatformAccountAdminDto> getAdminAccounts() {
        List<PlatformAccount> accounts = accountRepository.findAll();
        List<PlatformAccountAdminDto> dtoList = new ArrayList<>();
        for (PlatformAccount account : accounts) {
            PlatformStats stats = statsRepository.findByAccount(account).orElse(null);
            dtoList.add(PlatformAccountAdminDto.fromEntity(account, stats));
        }
        return dtoList;
    }

    /**
     * Admin: Update platform account configuration.
     */
    @Transactional
    public PlatformAccountAdminDto updateAccount(PlatformType platform, PlatformAccountAdminDto dto) {
        PlatformAccount account = accountRepository.findByPlatform(platform)
                .orElseGet(() -> {
                    PlatformAccount created = new PlatformAccount();
                    created.setPlatform(platform);
                    return created;
                });

        if (dto.getUsername() != null) account.setUsername(dto.getUsername().trim());
        if (dto.getProfileUrl() != null) account.setProfileUrl(dto.getProfileUrl().trim());
        account.setEnabled(dto.isEnabled());
        account.setVerified(dto.isVerified());
        account.setFallbackTotalSolved(dto.getFallbackTotalSolved());
        account.setFallbackRating(dto.getFallbackRating());
        account.setFallbackRank(dto.getFallbackRank());
        account.setFallbackBadges(dto.getFallbackBadges());
        account.setFallbackRepos(dto.getFallbackRepos());
        account.setFallbackStars(dto.getFallbackStars());

        PlatformAccount saved = accountRepository.save(account);
        PlatformStats stats = statsRepository.findByAccount(saved).orElse(null);
        return PlatformAccountAdminDto.fromEntity(saved, stats);
    }

    /**
     * Admin: Retrieve recent sync logs.
     */
    @Transactional(readOnly = true)
    public List<SyncLog> getRecentLogs() {
        return syncLogRepository.findTop20ByOrderByStartedAtDesc();
    }
}
