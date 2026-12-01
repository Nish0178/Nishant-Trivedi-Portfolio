package com.nishant.portfolio.platform;

public class NormalizedPlatformData {
    private PlatformType platform;
    private String username;
    private String profileUrl;
    private Integer totalSolved;
    private Integer easySolved;
    private Integer mediumSolved;
    private Integer hardSolved;
    private Double rating;
    private String globalRank;
    private Integer badges;
    private Integer followers;
    private Integer publicRepos;
    private Integer stars;
    private String rawData;
    private Integer httpStatus = 200;

    public NormalizedPlatformData(PlatformType platform) {
        this.platform = platform;
    }

    // Builder-like chain
    public NormalizedPlatformData username(String username) { this.username = username; return this; }
    public NormalizedPlatformData profileUrl(String profileUrl) { this.profileUrl = profileUrl; return this; }
    public NormalizedPlatformData totalSolved(Integer totalSolved) { this.totalSolved = totalSolved; return this; }
    public NormalizedPlatformData easySolved(Integer easySolved) { this.easySolved = easySolved; return this; }
    public NormalizedPlatformData mediumSolved(Integer mediumSolved) { this.mediumSolved = mediumSolved; return this; }
    public NormalizedPlatformData hardSolved(Integer hardSolved) { this.hardSolved = hardSolved; return this; }
    public NormalizedPlatformData rating(Double rating) { this.rating = rating; return this; }
    public NormalizedPlatformData globalRank(String globalRank) { this.globalRank = globalRank; return this; }
    public NormalizedPlatformData badges(Integer badges) { this.badges = badges; return this; }
    public NormalizedPlatformData followers(Integer followers) { this.followers = followers; return this; }
    public NormalizedPlatformData publicRepos(Integer publicRepos) { this.publicRepos = publicRepos; return this; }
    public NormalizedPlatformData stars(Integer stars) { this.stars = stars; return this; }
    public NormalizedPlatformData rawData(String rawData) { this.rawData = rawData; return this; }
    public NormalizedPlatformData httpStatus(Integer httpStatus) { this.httpStatus = httpStatus; return this; }

    // Getters
    public PlatformType getPlatform() { return platform; }
    public String getUsername() { return username; }
    public String getProfileUrl() { return profileUrl; }
    public Integer getTotalSolved() { return totalSolved; }
    public Integer getEasySolved() { return easySolved; }
    public Integer getMediumSolved() { return mediumSolved; }
    public Integer getHardSolved() { return hardSolved; }
    public Double getRating() { return rating; }
    public String getGlobalRank() { return globalRank; }
    public Integer getBadges() { return badges; }
    public Integer getFollowers() { return followers; }
    public Integer getPublicRepos() { return publicRepos; }
    public Integer getStars() { return stars; }
    public String getRawData() { return rawData; }
    public Integer getHttpStatus() { return httpStatus; }
}
