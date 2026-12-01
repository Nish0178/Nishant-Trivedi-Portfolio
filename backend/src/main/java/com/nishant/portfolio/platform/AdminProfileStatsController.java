package com.nishant.portfolio.platform;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/profile-stats")
public class AdminProfileStatsController {

    private final ProfileStatsService profileStatsService;

    public AdminProfileStatsController(ProfileStatsService profileStatsService) {
        this.profileStatsService = profileStatsService;
    }

    @GetMapping("/accounts")
    public ResponseEntity<List<PlatformAccountAdminDto>> getAccounts() {
        return ResponseEntity.ok(profileStatsService.getAdminAccounts());
    }

    @PutMapping("/accounts/{platform}")
    public ResponseEntity<PlatformAccountAdminDto> updateAccount(
            @PathVariable String platform,
            @RequestBody PlatformAccountAdminDto dto
    ) {
        PlatformType pt = PlatformType.fromKey(platform);
        if (pt == null) {
            throw new IllegalArgumentException("Unknown platform: " + platform);
        }
        return ResponseEntity.ok(profileStatsService.updateAccount(pt, dto));
    }

    @PostMapping("/sync")
    public ResponseEntity<Map<String, Object>> syncAll() {
        return ResponseEntity.ok(profileStatsService.syncAll(true));
    }

    @PostMapping("/sync/{platform}")
    public ResponseEntity<Map<String, Object>> syncPlatform(@PathVariable String platform) {
        PlatformType pt = PlatformType.fromKey(platform);
        if (pt == null) {
            throw new IllegalArgumentException("Unknown platform: " + platform);
        }
        boolean success = profileStatsService.syncPlatform(pt);
        return ResponseEntity.ok(Map.of(
                "platform", pt.getKey(),
                "success", success
        ));
    }

    @GetMapping("/logs")
    public ResponseEntity<List<SyncLog>> getRecentLogs() {
        return ResponseEntity.ok(profileStatsService.getRecentLogs());
    }
}
