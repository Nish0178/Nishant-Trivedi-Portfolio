package com.nishant.portfolio.platform;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class PlatformStatsDto {
    private String platform;
    private String username;
    private String profileUrl;
    private String status;
    private Instant lastSyncedAt;
    private Integer totalSolved;
    private Integer easy;
    private Integer medium;
    private Integer hard;
    private Double rating;
    private String rank;
    private Integer badges;
    private Integer followers;
    private Integer repositories;
    private Integer stars;

    public PlatformStatsDto() {}

    public static PlatformStatsDto fromEntity(PlatformStats stats) {
        if (stats == null) return null;
        PlatformStatsDto dto = new PlatformStatsDto();
        PlatformAccount account = stats.getAccount();
        if (account != null) {
            dto.setPlatform(account.getPlatform().getKey());
            dto.setUsername(account.getUsername());
            dto.setProfileUrl(account.getProfileUrl());
        }
        dto.setStatus(stats.getStatus().name());
        dto.setLastSyncedAt(stats.getLastSyncedAt());
        dto.setTotalSolved(stats.getTotalSolved());
        dto.setEasy(stats.getEasySolved());
        dto.setMedium(stats.getMediumSolved());
        dto.setHard(stats.getHardSolved());
        dto.setRating(stats.getRating());
        dto.setRank(stats.getGlobalRank());
        dto.setBadges(stats.getBadges());
        dto.setFollowers(stats.getFollowers());
        dto.setRepositories(stats.getPublicRepos());
        dto.setStars(stats.getStars());
        return dto;
    }

    public static PlatformStatsDto fromAccount(PlatformAccount account, SyncStatus status) {
        if (account == null) return null;
        PlatformStatsDto dto = new PlatformStatsDto();
        dto.setPlatform(account.getPlatform().getKey());
        dto.setUsername(account.getUsername());
        dto.setProfileUrl(account.getProfileUrl());
        dto.setStatus(status.name());
        dto.setTotalSolved(account.getFallbackTotalSolved());
        dto.setRating(account.getFallbackRating());
        dto.setRank(account.getFallbackRank());
        dto.setBadges(account.getFallbackBadges());
        dto.setRepositories(account.getFallbackRepos());
        dto.setStars(account.getFallbackStars());
        return dto;
    }

    // Getters and Setters
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getProfileUrl() { return profileUrl; }
    public void setProfileUrl(String profileUrl) { this.profileUrl = profileUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getLastSyncedAt() { return lastSyncedAt; }
    public void setLastSyncedAt(Instant lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }

    public Integer getTotalSolved() { return totalSolved; }
    public void setTotalSolved(Integer totalSolved) { this.totalSolved = totalSolved; }

    public Integer getEasy() { return easy; }
    public void setEasy(Integer easy) { this.easy = easy; }

    public Integer getMedium() { return medium; }
    public void setMedium(Integer medium) { this.medium = medium; }

    public Integer getHard() { return hard; }
    public void setHard(Integer hard) { this.hard = hard; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }

    public String getRank() { return rank; }
    public void setRank(String rank) { this.rank = rank; }

    public Integer getBadges() { return badges; }
    public void setBadges(Integer badges) { this.badges = badges; }

    public Integer getFollowers() { return followers; }
    public void setFollowers(Integer followers) { this.followers = followers; }

    public Integer getRepositories() { return repositories; }
    public void setRepositories(Integer repositories) { this.repositories = repositories; }

    public Integer getStars() { return stars; }
    public void setStars(Integer stars) { this.stars = stars; }
}
