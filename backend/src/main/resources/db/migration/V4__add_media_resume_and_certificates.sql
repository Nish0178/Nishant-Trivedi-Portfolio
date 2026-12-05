-- Flyway Migration V4: Persistent Media Storage (Resume PDF & Certificate Images) and Certificates Table

CREATE TABLE IF NOT EXISTS stored_media (
    id BIGSERIAL PRIMARY KEY,
    media_key VARCHAR(120) NOT NULL UNIQUE,
    filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(120) NOT NULL,
    file_size BIGINT NOT NULL,
    content BYTEA NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS certificates (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    issuer VARCHAR(150) NOT NULL,
    domain VARCHAR(100),
    issue_date VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Verified',
    credential_url VARCHAR(500),
    image_url VARCHAR(500),
    media_key VARCHAR(120),
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stored_media_key ON stored_media(media_key);
CREATE INDEX IF NOT EXISTS idx_certificates_visible_sort ON certificates(is_visible, sort_order);
