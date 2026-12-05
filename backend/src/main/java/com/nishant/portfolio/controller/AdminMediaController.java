package com.nishant.portfolio.controller;

import com.nishant.portfolio.entity.CertificateEntity;
import com.nishant.portfolio.entity.StoredMediaEntity;
import com.nishant.portfolio.repository.StoredMediaRepository;
import com.nishant.portfolio.service.CmsService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminMediaController {

    private static final long MAX_PDF_BYTES = 10L * 1024L * 1024L; // 10 MB
    private static final long MAX_IMAGE_BYTES = 8L * 1024L * 1024L; // 8 MB

    private final CmsService cmsService;
    private final StoredMediaRepository storedMediaRepository;

    public AdminMediaController(CmsService cmsService, StoredMediaRepository storedMediaRepository) {
        this.cmsService = cmsService;
        this.storedMediaRepository = storedMediaRepository;
    }

    // ==========================================
    // CERTIFICATES CRUD & IMAGE UPLOAD
    // ==========================================
    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateEntity>> getAllCertificates() {
        return ResponseEntity.ok(cmsService.getAllCertificates(false));
    }

    @PostMapping("/certificates")
    public ResponseEntity<CertificateEntity> createCertificate(@RequestBody CertificateEntity cert) {
        return ResponseEntity.ok(cmsService.saveCertificate(cert));
    }

    @PutMapping("/certificates/{id}")
    public ResponseEntity<CertificateEntity> updateCertificate(
            @PathVariable Long id,
            @RequestBody CertificateEntity cert
    ) {
        cert.setId(id);
        return ResponseEntity.ok(cmsService.saveCertificate(cert));
    }

    @DeleteMapping("/certificates/{id}")
    public ResponseEntity<?> deleteCertificate(@PathVariable Long id) {
        cmsService.deleteCertificate(id);
        return ResponseEntity.ok(Map.of("success", true, "deletedId", id));
    }

    @PostMapping(value = "/media/certificate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<?> uploadCertificateImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(name = "certificateId", required = false) Long certificateId
    ) {
        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Certificate image file is required."));
            }
            if (file.getSize() > MAX_IMAGE_BYTES) {
                return ResponseEntity.badRequest().body(Map.of("error", "Image size exceeds the 8 MB limit."));
            }

            byte[] bytes = file.getBytes();
            String detectedType = detectImageMimeType(bytes);
            if (detectedType == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Only valid PNG, JPEG, or WebP certificate images are allowed."));
            }

            String originalName = file.getOriginalFilename() != null && !file.getOriginalFilename().isBlank()
                    ? file.getOriginalFilename()
                    : "certificate";
            String mediaKey = "cert-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);

            StoredMediaEntity media = new StoredMediaEntity();
            media.setMediaKey(mediaKey);
            media.setFilename(originalName);
            media.setContentType(detectedType);
            media.setFileSize(bytes.length);
            media.setContent(bytes);
            media.setCreatedAt(LocalDateTime.now());
            media.setUpdatedAt(LocalDateTime.now());
            storedMediaRepository.save(media);

            String publicUrl = "/api/media/" + mediaKey;

            if (certificateId != null) {
                cmsService.getCertificateById(certificateId).ifPresent(cert -> {
                    if (cert.getMediaKey() != null && !cert.getMediaKey().isBlank()) {
                        storedMediaRepository.deleteByMediaKey(cert.getMediaKey());
                    }
                    cert.setMediaKey(mediaKey);
                    cert.setImageUrl(publicUrl);
                    cmsService.saveCertificate(cert);
                });
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "mediaKey", mediaKey,
                    "imageUrl", publicUrl,
                    "filename", originalName,
                    "contentType", detectedType,
                    "fileSize", bytes.length
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Failed to store certificate image: " + e.getMessage()));
        }
    }

    // ==========================================
    // RESUME PDF MANAGEMENT
    // ==========================================
    @GetMapping("/resume")
    public ResponseEntity<Map<String, Object>> getAdminResumeStatus() {
        Map<String, Object> resumeSection = new HashMap<>(cmsService.getSectionData("RESUME"));
        Optional<StoredMediaEntity> mediaOpt = storedMediaRepository.findByMediaKey("resume");

        Map<String, Object> response = new HashMap<>(resumeSection);
        response.put("viewUrl", "/resume");
        response.put("pdfUrl", "/api/resume/pdf");
        if (mediaOpt.isPresent()) {
            StoredMediaEntity media = mediaOpt.get();
            response.put("hasFile", true);
            response.put("filename", media.getFilename());
            response.put("contentType", media.getContentType());
            response.put("fileSize", media.getFileSize());
            response.put("fileUpdatedAt", media.getUpdatedAt());
        } else {
            response.put("hasFile", false);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/resume/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<?> uploadResumePdf(@RequestParam("file") MultipartFile file) {
        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Please select a PDF file to upload."));
            }
            if (file.getSize() > MAX_PDF_BYTES) {
                return ResponseEntity.badRequest().body(Map.of("error", "Resume PDF exceeds the 10 MB maximum file size."));
            }

            byte[] bytes = file.getBytes();
            if (!isValidPdf(bytes)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid file format. Only genuine PDF documents (%PDF-) are accepted."));
            }

            String filename = file.getOriginalFilename() != null && !file.getOriginalFilename().isBlank()
                    ? file.getOriginalFilename()
                    : "Nishant_Trivedi_Resume.pdf";

            StoredMediaEntity media = storedMediaRepository.findByMediaKey("resume").orElse(new StoredMediaEntity());
            media.setMediaKey("resume");
            media.setFilename(filename);
            media.setContentType(MediaType.APPLICATION_PDF_VALUE);
            media.setFileSize(bytes.length);
            media.setContent(bytes);
            if (media.getCreatedAt() == null) {
                media.setCreatedAt(LocalDateTime.now());
            }
            media.setUpdatedAt(LocalDateTime.now());
            storedMediaRepository.save(media);

            Map<String, Object> resumeSection = new HashMap<>(cmsService.getSectionData("RESUME"));
            resumeSection.put("fileUrl", "/resume");
            resumeSection.put("pdfUrl", "/api/resume/pdf");
            resumeSection.put("filename", filename);
            resumeSection.put("fileSize", bytes.length);
            resumeSection.put("lastUpdated", LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM yyyy")));
            resumeSection.putIfAbsent("title", "Nishant Trivedi — Software Engineer Resume");
            resumeSection.putIfAbsent("visible", true);
            cmsService.updateSectionData("RESUME", resumeSection);

            Map<String, Object> result = new HashMap<>(resumeSection);
            result.put("success", true);
            result.put("hasFile", true);
            result.put("fileUpdatedAt", media.getUpdatedAt());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Failed to upload resume PDF: " + e.getMessage()));
        }
    }

    @DeleteMapping("/resume/file")
    @Transactional
    public ResponseEntity<?> deleteResumePdf() {
        storedMediaRepository.deleteByMediaKey("resume");
        Map<String, Object> resumeSection = new HashMap<>(cmsService.getSectionData("RESUME"));
        resumeSection.remove("filename");
        resumeSection.remove("fileSize");
        cmsService.updateSectionData("RESUME", resumeSection);
        return ResponseEntity.ok(Map.of("success", true, "hasFile", false));
    }

    private boolean isValidPdf(byte[] bytes) {
        if (bytes == null || bytes.length < 5) return false;
        return bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F' && bytes[4] == '-';
    }

    private String detectImageMimeType(byte[] bytes) {
        if (bytes == null || bytes.length < 12) return null;
        // PNG: 89 50 4E 47
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G') {
            return MediaType.IMAGE_PNG_VALUE;
        }
        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return MediaType.IMAGE_JPEG_VALUE;
        }
        // WebP: RIFF....WEBP
        if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "image/webp";
        }
        return null;
    }
}
