package com.nishant.portfolio.platform;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class UnifiedProfileStatsResponse {
    private Instant lastUpdated;
    private PlatformStatsDto github;
    private PlatformStatsDto leetcode;
    private PlatformStatsDto hackerrank;
    private PlatformStatsDto codechef;
    private PlatformStatsDto geeksforgeeks;
    private PlatformStatsDto codolio;
    private Map<String, PlatformStatsDto> platforms = new HashMap<>();

    public UnifiedProfileStatsResponse() {}

    public void setPlatform(String key, PlatformStatsDto dto) {
        if (dto == null) return;
        platforms.put(key, dto);
        switch (key.toLowerCase()) {
            case "github" -> this.github = dto;
            case "leetcode" -> this.leetcode = dto;
            case "hackerrank" -> this.hackerrank = dto;
            case "codechef" -> this.codechef = dto;
            case "geeksforgeeks" -> this.geeksforgeeks = dto;
            case "codolio" -> this.codolio = dto;
        }
    }

    public Instant getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(Instant lastUpdated) { this.lastUpdated = lastUpdated; }

    public PlatformStatsDto getGithub() { return github; }
    public void setGithub(PlatformStatsDto github) { this.github = github; }

    public PlatformStatsDto getLeetcode() { return leetcode; }
    public void setLeetcode(PlatformStatsDto leetcode) { this.leetcode = leetcode; }

    public PlatformStatsDto getHackerrank() { return hackerrank; }
    public void setHackerrank(PlatformStatsDto hackerrank) { this.hackerrank = hackerrank; }

    public PlatformStatsDto getCodechef() { return codechef; }
    public void setCodechef(PlatformStatsDto codechef) { this.codechef = codechef; }

    public PlatformStatsDto getGeeksforgeeks() { return geeksforgeeks; }
    public void setGeeksforgeeks(PlatformStatsDto geeksforgeeks) { this.geeksforgeeks = geeksforgeeks; }

    public PlatformStatsDto getCodolio() { return codolio; }
    public void setCodolio(PlatformStatsDto codolio) { this.codolio = codolio; }

    public Map<String, PlatformStatsDto> getPlatforms() { return platforms; }
    public void setPlatforms(Map<String, PlatformStatsDto> platforms) { this.platforms = platforms; }
}
