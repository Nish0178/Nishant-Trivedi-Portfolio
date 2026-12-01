package com.nishant.portfolio.platform;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileStatsController {

    private final ProfileStatsService profileStatsService;

    public ProfileStatsController(ProfileStatsService profileStatsService) {
        this.profileStatsService = profileStatsService;
    }

    @GetMapping("/stats")
    public ResponseEntity<UnifiedProfileStatsResponse> getProfileStats() {
        return ResponseEntity.ok(profileStatsService.getUnifiedStats());
    }
}
