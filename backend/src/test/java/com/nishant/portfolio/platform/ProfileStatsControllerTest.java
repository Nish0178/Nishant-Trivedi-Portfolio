package com.nishant.portfolio.platform;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class ProfileStatsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("GET /api/profile/stats - Public access returns 200 OK with valid schema")
    void testPublicStatsEndpoint() throws Exception {
        mockMvc.perform(get("/api/profile/stats"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.lastUpdated").exists());
    }

    @Test
    @DisplayName("POST /api/admin/profile-stats/sync - Unauthenticated request rejected with 401 Unauthorized")
    void testAdminSyncRequiresAuth() throws Exception {
        mockMvc.perform(post("/api/admin/profile-stats/sync"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "admin@nishanttrivedi.com", roles = {"ADMIN"})
    @DisplayName("POST /api/admin/profile-stats/sync - Authenticated admin succeeds with 200 OK")
    void testAdminSyncWithAdminRole() throws Exception {
        mockMvc.perform(post("/api/admin/profile-stats/sync"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}