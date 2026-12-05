package com.nishant.portfolio.dto;

import com.nishant.portfolio.entity.ContactMessage;
import java.time.LocalDateTime;

public class ContactMessageDto {

    private Long id;
    private String name;
    private String email;
    private String subject;
    private String message;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String status; // "UNREAD" or "READ"
    private boolean read;   // For frontend compatibility (m.read)
    private String emailStatus;
    private String emailError;

    public ContactMessageDto() {
    }

    public ContactMessageDto(Long id, String name, String email, String subject, String message,
                             LocalDateTime createdAt, LocalDateTime updatedAt, String status, boolean read,
                             String emailStatus, String emailError) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.subject = subject;
        this.message = message;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.status = status;
        this.read = read;
        this.emailStatus = emailStatus;
        this.emailError = emailError;
    }

    public static ContactMessageDto fromEntity(ContactMessage entity) {
        if (entity == null) return null;
        return new ContactMessageDto(
                entity.getId(),
                entity.getName(),
                entity.getEmail(),
                entity.getSubject(),
                entity.getMessage(),
                entity.getCreatedAt(),
                entity.getUpdatedAt() != null ? entity.getUpdatedAt() : entity.getCreatedAt(),
                entity.getStatus(),
                entity.isRead(),
                entity.getEmailStatus(),
                sanitizeOperationalNotice(entity.getEmailStatus())
        );
    }

    /**
     * Maps internal delivery states to clean operational notices for the Studio UI
     * without exposing raw provider error strings, HTTP status codes, or secrets.
     * Raw technical diagnostics remain stored in contact_messages.email_error and server logs.
     */
    private static String sanitizeOperationalNotice(String emailStatus) {
        if (emailStatus == null) return null;
        return switch (emailStatus) {
            case "PARTIAL_OWNER_ONLY" ->
                    "Visitor acknowledgement could not be delivered. The enquiry was saved successfully and the owner notification was sent.";
            case "PARTIAL_VISITOR_ONLY" ->
                    "Owner notification could not be delivered. The enquiry was saved successfully and the visitor acknowledgement was sent.";
            case "FAILED" ->
                    "Automated email notifications could not be delivered. The enquiry was saved safely in PostgreSQL.";
            case "SKIPPED_NOT_CONFIGURED" ->
                    "Automated email delivery is not configured yet. The enquiry was saved safely in PostgreSQL.";
            default -> null;
        };
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
        this.read = "READ".equalsIgnoreCase(status);
    }

    public boolean isRead() {
        return read;
    }

    public void setRead(boolean read) {
        this.read = read;
        this.status = read ? "READ" : "UNREAD";
    }

    public String getEmailStatus() {
        return emailStatus;
    }

    public void setEmailStatus(String emailStatus) {
        this.emailStatus = emailStatus;
    }

    public String getEmailError() {
        return emailError;
    }

    public void setEmailError(String emailError) {
        this.emailError = emailError;
    }
}
