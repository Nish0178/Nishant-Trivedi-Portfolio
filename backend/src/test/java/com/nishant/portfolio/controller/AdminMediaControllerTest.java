package com.nishant.portfolio.controller;

import com.nishant.portfolio.entity.AdminUser;
import com.nishant.portfolio.repository.AdminUserRepository;
import com.nishant.portfolio.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminMediaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private AdminUserRepository adminUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String validToken;

    @BeforeEach
    void setUp() {
        adminUserRepository.deleteAll();
        AdminUser admin = new AdminUser("test-admin@example.com", passwordEncoder.encode("TestPassword123!"), "ADMIN");
        adminUserRepository.save(admin);
        validToken = jwtService.generateToken("test-admin@example.com", "ADMIN");
    }

    @Test
    @DisplayName("Admin can upload resume PDF and public route serves inline application/pdf")
    void testResumePdfUploadAndInlineStreaming() throws Exception {
        byte[] samplePdf = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF".getBytes();
        MockMultipartFile pdfFile = new MockMultipartFile("file", "Nishant_Resume.pdf", "application/pdf", samplePdf);

        mockMvc.perform(multipart("/api/admin/resume/upload")
                        .file(pdfFile)
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.hasFile").value(true))
                .andExpect(jsonPath("$.fileUrl").value("/resume"))
                .andExpect(jsonPath("$.filename").value("Nishant_Resume.pdf"));

        mockMvc.perform(get("/api/resume/pdf"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("application/pdf")))
                .andExpect(header().string("Content-Disposition", containsString("inline")));

        mockMvc.perform(delete("/api/admin/resume/file")
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasFile").value(false));
    }

    @Test
    @DisplayName("Non-PDF file is rejected on resume upload")
    void testRejectsNonPdfResume() throws Exception {
        MockMultipartFile badFile = new MockMultipartFile("file", "fake.pdf", "application/pdf", "not-a-pdf".getBytes());

        mockMvc.perform(multipart("/api/admin/resume/upload")
                        .file(badFile)
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(containsString("PDF")));
    }

    @Test
    @DisplayName("Admin can upload certificate PNG image and public media route streams it")
    void testCertificateImageUploadAndStreaming() throws Exception {
        byte[] minimalPng = new byte[]{(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};
        MockMultipartFile pngFile = new MockMultipartFile("file", "cert.png", "image/png", minimalPng);

        String body = mockMvc.perform(multipart("/api/admin/media/certificate")
                        .file(pngFile)
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.imageUrl").value(containsString("/api/media/cert-")))
                .andReturn().getResponse().getContentAsString();

        String imageUrl = new com.fasterxml.jackson.databind.ObjectMapper().readTree(body).get("imageUrl").asText();

        mockMvc.perform(get(imageUrl))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG));
    }

    @Test
    @DisplayName("Invalid non-image file is rejected on certificate media upload")
    void testRejectsInvalidCertificateImage() throws Exception {
        MockMultipartFile invalidImg = new MockMultipartFile("file", "cert.png", "image/png", "not-an-image-bytes".getBytes());

        mockMvc.perform(multipart("/api/admin/media/certificate")
                        .file(invalidImg)
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(containsString("PNG, JPEG, or WebP")));
    }

    @Test
    @DisplayName("Public resume info endpoint reflects uploaded PDF metadata")
    void testResumeInfoEndpoint() throws Exception {
        byte[] samplePdf = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF".getBytes();
        MockMultipartFile pdfFile = new MockMultipartFile("file", "Nishant_Prod_Resume.pdf", "application/pdf", samplePdf);

        mockMvc.perform(multipart("/api/admin/resume/upload")
                        .file(pdfFile)
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/resume/info"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.pdfUrl").value("/api/resume/pdf"))
                .andExpect(jsonPath("$.filename").value("Nishant_Prod_Resume.pdf"));

        mockMvc.perform(delete("/api/admin/resume/file")
                        .header("Authorization", "Bearer " + validToken))
                .andExpect(status().isOk());
    }
}
