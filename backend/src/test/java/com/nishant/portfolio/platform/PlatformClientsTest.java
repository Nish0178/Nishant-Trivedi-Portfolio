package com.nishant.portfolio.platform;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

public class PlatformClientsTest {

    private RestTemplate restTemplate;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        restTemplate = Mockito.mock(RestTemplate.class);
        objectMapper = new ObjectMapper();
    }

    @Test
    void testGitHubClientSuccess() throws Exception {
        GitHubClient client = new GitHubClient(restTemplate, objectMapper);
        PlatformAccount account = new PlatformAccount(PlatformType.GITHUB, "Nish0178", "https://github.com/Nish0178");

        String userJson = "{\"login\":\"Nish0178\",\"public_repos\":18,\"followers\":42,\"html_url\":\"https://github.com/Nish0178\"}";
        String reposJson = "[{\"name\":\"repo1\",\"fork\":false,\"stargazers_count\":5},{\"name\":\"repo2\",\"fork\":true,\"stargazers_count\":10}]";

        when(restTemplate.exchange(contains("users/Nish0178"), eq(HttpMethod.GET), any(HttpEntity.class), eq(String.class)))
                .thenReturn(ResponseEntity.ok(userJson));
        when(restTemplate.exchange(contains("repos"), eq(HttpMethod.GET), any(HttpEntity.class), eq(String.class)))
                .thenReturn(ResponseEntity.ok(reposJson));

        NormalizedPlatformData data = client.fetchStats(account);

        assertNotNull(data);
        assertEquals(PlatformType.GITHUB, data.getPlatform());
        assertEquals("Nish0178", data.getUsername());
        assertEquals(18, data.getPublicRepos());
        assertEquals(42, data.getFollowers());
        assertEquals(5, data.getStars()); // Only non-fork repos counted
        assertEquals(200, data.getHttpStatus());
    }

    @Test
    void testGitHubClientFailure() {
        GitHubClient client = new GitHubClient(restTemplate, objectMapper);
        PlatformAccount account = new PlatformAccount(PlatformType.GITHUB, "Nish0178", "https://github.com/Nish0178");

        when(restTemplate.exchange(anyString(), eq(HttpMethod.GET), any(), eq(String.class)))
                .thenThrow(new ResourceAccessException("Connection timed out"));

        assertThrows(ResourceAccessException.class, () -> client.fetchStats(account));
    }

    @Test
    void testLeetCodeClientSuccess() throws Exception {
        LeetCodeClient client = new LeetCodeClient(restTemplate, objectMapper);
        PlatformAccount account = new PlatformAccount(PlatformType.LEETCODE, "Nishant_trivedi01111", "https://leetcode.com/u/Nishant_trivedi01111/");

        String leetCodeGqlResponse = """
        {
          "data": {
            "matchedUser": {
              "submitStats": {
                "acSubmissionNum": [
                  {"difficulty": "All", "count": 420},
                  {"difficulty": "Easy", "count": 150},
                  {"difficulty": "Medium", "count": 220},
                  {"difficulty": "Hard", "count": 50}
                ]
              },
              "profile": {
                "ranking": 283969
              }
            },
            "userContestRanking": {
              "rating": 1415.5,
              "globalRanking": 280000,
              "badge": {"name": "Knight"}
            }
          }
        }
        """;

        when(restTemplate.postForEntity(anyString(), any(HttpEntity.class), eq(String.class)))
                .thenReturn(ResponseEntity.ok(leetCodeGqlResponse));

        NormalizedPlatformData data = client.fetchStats(account);

        assertNotNull(data);
        assertEquals(PlatformType.LEETCODE, data.getPlatform());
        assertEquals(420, data.getTotalSolved());
        assertEquals(150, data.getEasySolved());
        assertEquals(220, data.getMediumSolved());
        assertEquals(50, data.getHardSolved());
        assertEquals(1415.5, data.getRating());
        assertEquals("280000", data.getGlobalRank());
    }

    @Test
    void testLeetCodeClientUserNotFound() {
        LeetCodeClient client = new LeetCodeClient(restTemplate, objectMapper);
        PlatformAccount account = new PlatformAccount(PlatformType.LEETCODE, "UnknownUser", "");

        String emptyResponse = "{\"data\":{\"matchedUser\":null}}";
        when(restTemplate.postForEntity(anyString(), any(HttpEntity.class), eq(String.class)))
                .thenReturn(ResponseEntity.ok(emptyResponse));

        assertThrows(IllegalStateException.class, () -> client.fetchStats(account));
    }

    @Test
    void testHackerRankClientSuccess() throws Exception {
        HackerRankClient client = new HackerRankClient(restTemplate, objectMapper);
        PlatformAccount account = new PlatformAccount(PlatformType.HACKERRANK, "trivedinishant81", "https://www.hackerrank.com/profile/trivedinishant81");

        String hrResponse = """
        {
          "models": [
            {"badge_name": "Problem Solving", "stars": 6},
            {"badge_name": "Java", "stars": 5},
            {"badge_name": "SQL", "stars": 4}
          ]
        }
        """;

        when(restTemplate.exchange(anyString(), eq(HttpMethod.GET), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok(hrResponse));

        NormalizedPlatformData data = client.fetchStats(account);

        assertNotNull(data);
        assertEquals(PlatformType.HACKERRANK, data.getPlatform());
        assertEquals(3, data.getBadges());
        assertEquals(15, data.getStars());
    }

    @Test
    void testCodeChefClientUnsupported() {
        CodeChefClient client = new CodeChefClient();
        PlatformAccount account = new PlatformAccount(PlatformType.CODECHEF, "Nish0178", "https://www.codechef.com/");

        assertThrows(UnsupportedOperationException.class, () -> client.fetchStats(account));
    }

    @Test
    void testGeeksForGeeksClientUnsupported() {
        GeeksForGeeksClient client = new GeeksForGeeksClient();
        PlatformAccount account = new PlatformAccount(PlatformType.GEEKSFORGEEKS, "Nish0178", "https://www.geeksforgeeks.org/");

        assertThrows(UnsupportedOperationException.class, () -> client.fetchStats(account));
    }

    @Test
    void testCodolioClientUnsupported() {
        CodolioClient client = new CodolioClient();
        PlatformAccount account = new PlatformAccount(PlatformType.CODOLIO, "Nish0178", "https://codolio.com/");

        assertThrows(UnsupportedOperationException.class, () -> client.fetchStats(account));
    }
}