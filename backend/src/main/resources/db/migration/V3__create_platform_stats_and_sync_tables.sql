-- Flyway Migration V3: Platform Accounts, Statistics Cache, and Sync Logs
CREATE TABLE IF NOT EXISTS platform_accounts (
    id BIGSERIAL PRIMARY KEY,
    platform VARCHAR(50) NOT NULL UNIQUE,
    username VARCHAR(100),
    profile_url VARCHAR(255),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    fallback_total_solved INTEGER,
    fallback_rating DOUBLE PRECISION,
    fallback_rank VARCHAR(50),
    fallback_badges INTEGER,
    fallback_repos INTEGER,
    fallback_stars INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS platform_stats (
    id BIGSERIAL PRIMARY KEY,
    platform_account_id BIGINT NOT NULL REFERENCES platform_accounts(id) ON DELETE CASCADE,
    total_solved INTEGER,
    easy_solved INTEGER,
    medium_solved INTEGER,
    hard_solved INTEGER,
    rating DOUBLE PRECISION,
    global_rank VARCHAR(50),
    badges INTEGER,
    followers INTEGER,
    public_repos INTEGER,
    stars INTEGER,
    status VARCHAR(30) NOT NULL DEFAULT 'UNAVAILABLE',
    last_synced_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    raw_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_platform_stats_account UNIQUE (platform_account_id)
);

CREATE TABLE IF NOT EXISTS sync_logs (
    id BIGSERIAL PRIMARY KEY,
    platform VARCHAR(50) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(30) NOT NULL,
    http_status INTEGER,
    records_updated INTEGER NOT NULL DEFAULT 0,
    error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_platform_accounts_platform ON platform_accounts(platform);
CREATE INDEX IF NOT EXISTS idx_sync_logs_platform ON sync_logs(platform);
CREATE INDEX IF NOT EXISTS idx_sync_logs_started_at ON sync_logs(started_at DESC);
