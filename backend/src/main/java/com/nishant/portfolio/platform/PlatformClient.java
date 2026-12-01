package com.nishant.portfolio.platform;

public interface PlatformClient {
    PlatformType getPlatform();
    NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception;
}
