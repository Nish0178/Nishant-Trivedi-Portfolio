package com.nishant.portfolio.platform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class LeetCodeClient implements PlatformClient {

    private static final Logger log = LoggerFactory.getLogger(LeetCodeClient.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private static final String LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql/";

    private static final String GRAPHQL_QUERY =
            "query getUserProfile($username: String!) { " +
            "  matchedUser(username: $username) { " +
            "    submitStats { " +
            "      acSubmissionNum { " +
            "        difficulty " +
            "        count " +
            "      } " +
            "    } " +
            "    profile { " +
            "      ranking " +
            "    } " +
            "  } " +
            "  userContestRanking(username: $username) { " +
            "    rating " +
            "    globalRanking " +
            "    badge { " +
            "      name " +
            "    } " +
            "  } " +
            "}";

    public LeetCodeClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        this.restTemplate = new RestTemplate(factory);
        this.objectMapper = new ObjectMapper();
    }

    public LeetCodeClient(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public PlatformType getPlatform() {
        return PlatformType.LEETCODE;
    }

    @Override
    public NormalizedPlatformData fetchStats(PlatformAccount account) throws Exception {
        String username = account.getUsername();
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("LeetCode username is not configured");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
        headers.set("Referer", "https://leetcode.com/" + username);

        Map<String, Object> bodyMap = Map.of(
                "query", GRAPHQL_QUERY,
                "variables", Map.of("username", username.trim())
        );

        String payload = objectMapper.writeValueAsString(bodyMap);
        HttpEntity<String> entity = new HttpEntity<>(payload, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(LEETCODE_GRAPHQL_URL, entity, String.class);
        JsonNode root = objectMapper.readTree(response.getBody());

        JsonNode data = root.path("data");
        JsonNode matchedUser = data.path("matchedUser");

        if (matchedUser.isMissingNode() || matchedUser.isNull()) {
            throw new IllegalStateException("LeetCode user not found: " + username);
        }

        Integer total = null;
        Integer easy = null;
        Integer medium = null;
        Integer hard = null;

        JsonNode acSubmissions = matchedUser.path("submitStats").path("acSubmissionNum");
        if (acSubmissions.isArray()) {
            for (JsonNode sub : acSubmissions) {
                String diff = sub.path("difficulty").asText("");
                int count = sub.path("count").asInt(0);
                if ("All".equalsIgnoreCase(diff)) total = count;
                else if ("Easy".equalsIgnoreCase(diff)) easy = count;
                else if ("Medium".equalsIgnoreCase(diff)) medium = count;
                else if ("Hard".equalsIgnoreCase(diff)) hard = count;
            }
        }

        Double rating = null;
        String rank = null;

        JsonNode contest = data.path("userContestRanking");
        if (!contest.isMissingNode() && !contest.isNull()) {
            if (contest.has("rating") && !contest.path("rating").isNull()) {
                rating = contest.path("rating").asDouble();
            }
            if (contest.has("globalRanking") && !contest.path("globalRanking").isNull()) {
                rank = String.valueOf(contest.path("globalRanking").asInt());
            }
        }

        if (rank == null) {
            JsonNode profileRanking = matchedUser.path("profile").path("ranking");
            if (!profileRanking.isMissingNode() && !profileRanking.isNull()) {
                rank = String.valueOf(profileRanking.asInt());
            }
        }

        String profileUrl = (account.getProfileUrl() != null && !account.getProfileUrl().isBlank())
                ? account.getProfileUrl()
                : "https://leetcode.com/u/" + username + "/";

        return new NormalizedPlatformData(PlatformType.LEETCODE)
                .username(username)
                .profileUrl(profileUrl)
                .totalSolved(total)
                .easySolved(easy)
                .mediumSolved(medium)
                .hardSolved(hard)
                .rating(rating)
                .globalRank(rank)
                .httpStatus(response.getStatusCode().value())
                .rawData(response.getBody());
    }
}
