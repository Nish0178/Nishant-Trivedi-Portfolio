package com.nishant.portfolio.platform;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * GeeksforGeeks Platform Client
 * Note: GeeksforGeeks does not provide an official open REST API for personal developer statistics.
 * In accordance with project rules, fragile scraping against anti-bot guards is prohibited.
 * This client yields to configured fallbacks.
 */
@Component
public class GeeksForGeeksClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(GeeksForGeeksClient.class);

    @Override
    public PlatformType getPlatform() {
        return PlatformType.GEEKSFORGEEKS;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("GeeksforGeeks username is not configured");
        }

        // Direct public API is not provided by GFG.
        throw new UnsupportedOperationException("GeeksforGeeks public developer API is unavailable. Deferring to cached/manual fallback.");
    }
}
