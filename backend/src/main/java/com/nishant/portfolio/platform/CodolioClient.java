package com.nishant.portfolio.platform;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Codolio Platform Client
 * Note: Codolio is a proprietary platform aggregator and does not offer an open developer REST API for external consumers.
 * HTML scraping is explicitly prohibited.
 * This client defers safely to configured fallbacks or future webhook/aggregation endpoints.
 */
@Component
public class CodolioClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(CodolioClient.class);

    @Override
    public PlatformType getPlatform() {
        return PlatformType.CODOLIO;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Codolio username is not configured");
        }

        throw new UnsupportedOperationException("Codolio public developer API is unavailable. Deferring to cached/manual fallback.");
    }
}
