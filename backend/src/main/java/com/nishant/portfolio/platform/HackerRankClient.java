package com.nishant.portfolio.platform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class HackerRankClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(HackerRankClient.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public HackerRankClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        this.restTemplate = new RestTemplate(factory);
        this.objectMapper = new ObjectMapper();
    }

    public HackerRankClient(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public PlatformType getPlatform() {
        return PlatformType.HACKERRANK;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("HackerRank username is not configured");
        }

        String url = "https://www.hackerrank.com/rest/hackers/" + username.trim() + "/badges";

        HttpHeaders headers = new HttpHeaders();
        headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
        headers.set("Accept", "application/json");

        HttpEntity<Void> entity = new HttpEntity<>(headers);
        ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        JsonNode models = root.path("models");

        int badgeCount = 0;
        int totalStars = 0;

        if (models.isArray()) {
            badgeCount = models.size();
            for (JsonNode badge : models) {
                totalStars += badge.path("stars").asInt(0);
            }
        }

        String profileUrl = (account.getProfileUrl() != null && !account.getProfileUrl().isBlank())
                ? account.getProfileUrl()
                : "https://www.hackerrank.com/profile/" + username;

        return new NormalizedPlatformData(PlatformType.HACKERRANK)
                .username(username)
                .profileUrl(profileUrl)
                .badges(badgeCount)
                .stars(totalStars)
                .httpStatus(response.getStatusCode().value())
                .rawData(response.getBody());
    }
}
