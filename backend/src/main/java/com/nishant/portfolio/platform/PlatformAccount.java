package com.nishant.portfolio.platform;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "platform_accounts")
public class PlatformAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true, length = 50)
    private PlatformType platform;

    @Column(length = 100)
    private String username;

    @Column(name = "profile_url", length = 255)
    private String profileUrl;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(nullable = false)
    private boolean verified = false;

    @Column(name = "fallback_total_solved")
    private Integer fallbackTotalSolved;

    @Column(name = "fallback_rating")
    private Double fallbackRating;

    @Column(name = "fallback_rank", length = 50)
    private String fallbackRank;

    @Column(name = "fallback_badges")
    private Integer fallbackBadges;

    @Column(name = "fallback_repos")
    private Integer fallbackRepos;

    @Column(name = "fallback_stars")
    private Integer fallbackStars;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public PlatformAccount() {}

    public PlatformAccount(PlatformType platform, String username, String profileUrl) {
        this.platform = platform;
        this.username = username;
        this.profileUrl = profileUrl;
        this.enabled = true;
        this.verified = true;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
        if (updatedAt == null) updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PlatformType getPlatform() { return platform; }
    public void setPlatform(PlatformType platform) { this.platform = platform; }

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

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
