package com.nishant.portfolio.platform;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * CodeChef Platform Client
 * Note: CodeChef does not provide an official, unauthenticated public REST API for personal developer statistics.
 * In accordance with project security rules, brittle HTML scraping is not performed.
 * This client gracefully yields to configured fallbacks / aggregation sources.
 */
@Component
public class CodeChefClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(CodeChefClient.class);

    @Override
    public PlatformType getPlatform() {
        return PlatformType.CODECHEF;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("CodeChef username is not configured");
        }

        // Direct public API is not supported by CodeChef without OAuth partner registration.
        // Signal unsupported so ProfileStatsService applies safe fallback snapshot.
        throw new UnsupportedOperationException("CodeChef official public API requires OAuth app approval. Deferring to cached/manual fallback.");
    }
}
