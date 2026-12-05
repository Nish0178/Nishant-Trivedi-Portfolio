package com.nishant.portfolio.controller;

import com.nishant.portfolio.entity.CertificateEntity;
import com.nishant.portfolio.entity.StoredMediaEntity;
import com.nishant.portfolio.repository.StoredMediaRepository;
import com.nishant.portfolio.service.CmsService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@RestController
public class ResumeMediaController {

    private final StoredMediaRepository storedMediaRepository;
    private final CmsService cmsService;

    public ResumeMediaController(StoredMediaRepository storedMediaRepository, CmsService cmsService) {
        this.storedMediaRepository = storedMediaRepository;
        this.cmsService = cmsService;
    }

    @GetMapping("/api/certificates")
    public ResponseEntity<List<CertificateEntity>> getPublicCertificates() {
        return ResponseEntity.ok(cmsService.getAllCertificates(true));
    }

    @GetMapping("/api/resume/info")
    public ResponseEntity<Map<String, Object>> getResumeInfo() {
        Map<String, Object> resumeSection = cmsService.getSectionData("RESUME");
        Optional<StoredMediaEntity> mediaOpt = storedMediaRepository.findByMediaKey("resume");

        Map<String, Object> resp = new HashMap<>();
        resp.put("title", resumeSection.getOrDefault("title", "Nishant Trivedi — Software Engineer Resume"));
        resp.put("lastUpdated", resumeSection.getOrDefault("lastUpdated", ""));
        resp.put("visible", resumeSection.getOrDefault("visible", Boolean.TRUE));
        resp.put("viewUrl", "/resume");
        resp.put("pdfUrl", "/api/resume/pdf");

        if (mediaOpt.isPresent()) {
            StoredMediaEntity media = mediaOpt.get();
            resp.put("available", true);
            resp.put("filename", media.getFilename());
            resp.put("contentType", media.getContentType());
            resp.put("fileSize", media.getFileSize());
            resp.put("updatedAt", media.getUpdatedAt());
        } else {
            resp.put("available", false);
        }

        return ResponseEntity.ok(resp);
    }

    @GetMapping("/api/resume/pdf")
    public ResponseEntity<?> streamResumePdf(@RequestParam(name = "download", defaultValue = "false") boolean download) {
        Optional<StoredMediaEntity> mediaOpt = storedMediaRepository.findByMediaKey("resume");
        if (mediaOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("error", "Resume PDF has not been uploaded yet."));
        }

        StoredMediaEntity media = mediaOpt.get();
        String safeFilename = media.getFilename() != null && !media.getFilename().isBlank()
                ? media.getFilename().replaceAll("[^a-zA-Z0-9._-]", "_")
                : "Nishant_Trivedi_Resume.pdf";

        String dispositionType = download ? "attachment" : "inline";
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, dispositionType + "; filename=\"" + safeFilename + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noCache())
                .body(media.getContent());
    }

    @GetMapping("/api/media/{mediaKey}")
    public ResponseEntity<?> streamMedia(@PathVariable String mediaKey) {
        if (mediaKey == null || !mediaKey.matches("^[a-zA-Z0-9_-]{1,120}$")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid media key"));
        }

        Optional<StoredMediaEntity> mediaOpt = storedMediaRepository.findByMediaKey(mediaKey);
        if (mediaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        StoredMediaEntity media = mediaOpt.get();
        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(media.getContentType());
        } catch (Exception e) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + media.getFilename().replaceAll("[^a-zA-Z0-9._-]", "_") + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .body(media.getContent());
    }
}
