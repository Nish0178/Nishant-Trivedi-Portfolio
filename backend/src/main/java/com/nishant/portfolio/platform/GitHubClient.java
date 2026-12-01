package com.nishant.portfolio.platform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class GitHubClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(GitHubClient.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${GITHUB_API_TOKEN:}")
    private String githubApiToken;

    public GitHubClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        this.restTemplate = new RestTemplate(factory);
        this.objectMapper = new ObjectMapper();
    }

    public GitHubClient(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public PlatformType getPlatform() {
        return PlatformType.GITHUB;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("GitHub username is not configured");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.set("User-Agent", "Nishant-Trivedi-Portfolio");
        headers.set("Accept", "application/vnd.github.v3+json");
        if (githubApiToken != null && !githubApiToken.isBlank()) {
            headers.set("Authorization", "Bearer " + githubApiToken.trim());
        }

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        // 1. Fetch user profile
        String userUrl = "https://api.github.com/users/" + username.trim();
        ResponseEntity<String> userResp = restTemplate.exchange(userUrl, HttpMethod.GET, entity, String.class);
        JsonNode userNode = objectMapper.readTree(userResp.getBody());

        int publicRepos = userNode.path("public_repos").asInt(0);
        int followers = userNode.path("followers").asInt(0);
        String htmlUrl = userNode.path("html_url").asText("https://github.com/" + username);

        // 2. Fetch repositories to calculate aggregate stars
        int totalStars = 0;
        try {
            String reposUrl = "https://api.github.com/users/" + username.trim() + "/repos?per_page=100&type=owner";
            ResponseEntity<String> reposResp = restTemplate.exchange(reposUrl, HttpMethod.GET, entity, String.class);
            JsonNode reposNode = objectMapper.readTree(reposResp.getBody());
            if (reposNode.isArray()) {
                for (JsonNode repo : reposNode) {
                    if (!repo.path("fork").asBoolean(false)) {
                        totalStars += repo.path("stargazers_count").asInt(0);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Could not calculate stars for GitHub user {}: {}", username, e.getMessage());
        }

        return new NormalizedPlatformData(PlatformType.GITHUB)
                .username(username)
                .profileUrl(htmlUrl)
                .publicRepos(publicRepos)
                .followers(followers)
                .stars(totalStars)
                .httpStatus(userResp.getStatusCode().value())
                .rawData(userResp.getBody());
    }
}
