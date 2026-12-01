package com.nishant.portfolio.platform;

public enum PlatformType {
    GITHUB("github", "GitHub"),
    LEETCODE("leetcode", "LeetCode"),
    HACKERRANK("hackerrank", "HackerRank"),
    CODECHEF("codechef", "CodeChef"),
    GEEKSFORGEEKS("geeksforgeeks", "GeeksforGeeks"),
    CODOLIO("codolio", "Codolio");

    private final String key;
    private final String displayName;

    PlatformType(String key, String displayName) {
        this.key = key;
        this.displayName = displayName;
    }

    public String getKey() {
        return key;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static PlatformType fromKey(String key) {
        if (key == null) return null;
        for (PlatformType pt : values()) {
            if (pt.key.equalsIgnoreCase(key.trim()) || pt.name().equalsIgnoreCase(key.trim())) {
                return pt;
            }
        }
        return null;
    }
}
