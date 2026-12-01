package com.nishant.portfolio.platform;

public class PlatformAccountAdminDto {
    private Long id;
    private String platform;
    private String username;
    private String profileUrl;
    private boolean enabled;
    private boolean verified;
    private Integer fallbackTotalSolved;
    private Double fallbackRating;
    private String fallbackRank;
    private Integer fallbackBadges;
    private Integer fallbackRepos;
    private Integer fallbackStars;
    private String status;
    private String lastSyncedAt;

    public PlatformAccountAdminDto() {}

    public static PlatformAccountAdminDto fromEntity(PlatformAccount account, PlatformStats stats) {
        if (account == null) return null;
        PlatformAccountAdminDto dto = new PlatformAccountAdminDto();
        dto.setId(account.getId());
        dto.setPlatform(account.getPlatform().getKey());
        dto.setUsername(account.getUsername());
        dto.setProfileUrl(account.getProfileUrl());
        dto.setEnabled(account.isEnabled());
        dto.setVerified(account.isVerified());
        dto.setFallbackTotalSolved(account.getFallbackTotalSolved());
        dto.setFallbackRating(account.getFallbackRating());
        dto.setFallbackRank(account.getFallbackRank());
        dto.setFallbackBadges(account.getFallbackBadges());
        dto.setFallbackRepos(account.getFallbackRepos());
        dto.setFallbackStars(account.getFallbackStars());
        if (stats != null) {
            dto.setStatus(stats.getStatus().name());
            if (stats.getLastSyncedAt() != null) {
                dto.setLastSyncedAt(stats.getLastSyncedAt().toString());
            }
        } else {
            dto.setStatus(SyncStatus.UNAVAILABLE.name());
        }
        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getProfileUrl() { return profileUrl; }
    public void setProfileUrl(String profileUrl) { this.profileUrl = profileUrl; }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    public Integer getFallbackTotalSolved() { return fallbackTotalSolved; }
    public void setFallbackTotalSolved(Integer fallbackTotalSolved) { this.fallbackTotalSolved = fallbackTotalSolved; }

    public Double getFallbackRating() { return fallbackRating; }
    public void setFallbackRating(Double fallbackRating) { this.fallbackRating = fallbackRating; }

    public String getFallbackRank() { return fallbackRank; }
    public void setFallbackRank(String fallbackRank) { this.fallbackRank = fallbackRank; }

    public Integer getFallbackBadges() { return fallbackBadges; }
    public void setFallbackBadges(Integer fallbackBadges) { this.fallbackBadges = fallbackBadges; }

    public Integer getFallbackRepos() { return fallbackRepos; }
    public void setFallbackRepos(Integer fallbackRepos) { this.fallbackRepos = fallbackRepos; }

    public Integer getFallbackStars() { return fallbackStars; }
    public void setFallbackStars(Integer fallbackStars) { this.fallbackStars = fallbackStars; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getLastSyncedAt() { return lastSyncedAt; }
    public void setLastSyncedAt(String lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }
}
