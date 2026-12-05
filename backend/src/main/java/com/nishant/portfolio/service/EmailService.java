package com.nishant.portfolio.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nishant.portfolio.entity.ContactMessage;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final URI RESEND_ENDPOINT = URI.create("https://api.resend.com/emails");

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailTo;
    private final String mailFrom;
    private final String configUsername;
    private final String configPassword;
    private final String configResendApiKey;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @org.springframework.beans.factory.annotation.Autowired
    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.to:trivedinishant880@gmail.com}") String mailTo,
            @Value("${app.mail.from:onboarding@resend.dev}") String mailFrom,
            @Value("${app.mail.username:}") String configUsername,
            @Value("${app.mail.password:}") String configPassword,
            @Value("${app.mail.resend-api-key:}") String configResendApiKey
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailTo = mailTo;
        this.mailFrom = mailFrom;
        this.configUsername = configUsername;
        this.configPassword = configPassword;
        this.configResendApiKey = configResendApiKey;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(6))
                .build();
    }

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            String mailTo,
            String mailFrom,
            String configUsername,
            String configPassword
    ) {
        this(mailSenderProvider, mailTo, mailFrom, configUsername, configPassword, "");
    }

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            String mailTo,
            String mailFrom,
            String mailUsername
    ) {
        this(mailSenderProvider, mailTo, mailFrom, mailUsername, null, "");
    }

    private String resolveResendApiKey() {
        String key = (configResendApiKey != null && !configResendApiKey.isBlank())
                ? configResendApiKey
                : System.getenv("RESEND_API_KEY");
        if (key == null || key.isBlank()) {
            key = System.getProperty("RESEND_API_KEY");
        }
        return key != null ? key.trim() : "";
    }

    public boolean isResendConfigured() {
        String key = resolveResendApiKey();
        if (key.isBlank()) return false;
        String lower = key.toLowerCase();
        return !lower.contains("your-resend-key")
                && !lower.contains("your_resend")
                && !lower.contains("re_example");
    }

    public boolean isSmtpConfigured() {
        if (configUsername != null && !configUsername.isBlank() && configPassword == null) {
            return !configUsername.contains("your-email");
        }

        String username = (configUsername != null && !configUsername.isBlank())
                ? configUsername
                : System.getenv("MAIL_USERNAME");
        if (username == null || username.isBlank()) {
            username = System.getProperty("MAIL_USERNAME");
        }

        String password = (configPassword != null && !configPassword.isBlank())
                ? configPassword
                : System.getenv("MAIL_PASSWORD");
        if (password == null || password.isBlank()) {
            password = System.getProperty("MAIL_PASSWORD");
        }

        return username != null && !username.isBlank() && !username.contains("your-email")
                && password != null && !password.isBlank() && !password.contains("your-password");
    }

    public boolean isMailConfigured() {
        return isResendConfigured() || isSmtpConfigured();
    }

    public EmailDeliveryResult sendContactNotifications(ContactMessage message) {
        if (isResendConfigured()) {
            return sendViaResend(message);
        }

        if (!isSmtpConfigured()) {
            log.info("Email notifications skipped: neither RESEND_API_KEY nor SMTP credentials are configured");
            return new EmailDeliveryResult(false, "SKIPPED_NOT_CONFIGURED", "Email provider credentials not configured");
        }

        JavaMailSender mailSender = mailSenderProvider != null ? mailSenderProvider.getIfAvailable() : null;
        if (mailSender == null) {
            log.warn("Email notifications skipped: JavaMailSender bean is unavailable");
            return new EmailDeliveryResult(false, "SKIPPED_NOT_CONFIGURED", "JavaMailSender unavailable");
        }

        boolean ownerSuccess = false;
        boolean visitorSuccess = false;
        StringBuilder errors = new StringBuilder();

        try {
            sendOwnerNotificationSmtp(mailSender, message);
            ownerSuccess = true;
            log.info("Owner notification email delivered via SMTP for message id={}", message.getId());
        } catch (Exception e) {
            String sanitized = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            log.error("Owner notification email delivery failed for message id={}: {}", message.getId(), sanitized);
            errors.append("Owner notification failed: ").append(sanitized).append("; ");
        }

        try {
            sendVisitorAcknowledgementSmtp(mailSender, message);
            visitorSuccess = true;
            log.info("Visitor acknowledgement email delivered via SMTP to {} for message id={}", message.getEmail(), message.getId());
        } catch (Exception e) {
            String sanitized = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            log.error("Visitor acknowledgement email delivery failed for message id={}: {}", message.getId(), sanitized);
            errors.append("Visitor acknowledgement failed: ").append(sanitized);
        }

        return summarizeResults(ownerSuccess, visitorSuccess, errors);
    }

    private EmailDeliveryResult sendViaResend(ContactMessage message) {
        String apiKey = resolveResendApiKey();
        boolean ownerSuccess = false;
        boolean visitorSuccess = false;
        StringBuilder errors = new StringBuilder();

        EmailPayload ownerPayload = buildOwnerPayload(message);
        try {
            dispatchResendEmail(
                    apiKey,
                    mailFrom,
                    mailTo,
                    message.getEmail(),
                    ownerPayload.subject(),
                    ownerPayload.plainText(),
                    ownerPayload.htmlText()
            );
            ownerSuccess = true;
            log.info("Owner notification email delivered via Resend for message id={}", message.getId());
        } catch (Exception e) {
            String sanitized = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            log.error("Resend owner notification failed for message id={}: {}", message.getId(), sanitized);
            errors.append("Owner notification failed: ").append(sanitized).append("; ");
        }

        EmailPayload visitorPayload = buildVisitorPayload(message);
        try {
            dispatchResendEmail(
                    apiKey,
                    mailFrom,
                    message.getEmail(),
                    mailTo,
                    visitorPayload.subject(),
                    visitorPayload.plainText(),
                    visitorPayload.htmlText()
            );
            visitorSuccess = true;
            log.info("Visitor acknowledgement email delivered via Resend to {} for message id={}", message.getEmail(), message.getId());
        } catch (Exception e) {
            String sanitized = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            log.error("Resend visitor acknowledgement failed for message id={}: {}", message.getId(), sanitized);
            errors.append("Visitor acknowledgement failed: ").append(sanitized);
        }

        return summarizeResults(ownerSuccess, visitorSuccess, errors);
    }

    protected void dispatchResendEmail(
            String apiKey,
            String from,
            String to,
            String replyTo,
            String subject,
            String plainText,
            String htmlText
    ) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("from", from);
        body.put("to", List.of(to));
        if (replyTo != null && !replyTo.isBlank()) {
            body.put("reply_to", replyTo);
        }
        body.put("subject", subject);
        body.put("text", plainText);
        body.put("html", htmlText);

        String json = objectMapper.writeValueAsString(body);
        HttpRequest req = HttpRequest.newBuilder(RESEND_ENDPOINT)
                .timeout(Duration.ofSeconds(10))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            throw new IllegalStateException("Resend API returned HTTP " + resp.statusCode());
        }
    }

    private EmailDeliveryResult summarizeResults(boolean ownerSuccess, boolean visitorSuccess, StringBuilder errors) {
        if (ownerSuccess && visitorSuccess) {
            return new EmailDeliveryResult(true, "SENT", null);
        } else if (ownerSuccess) {
            return new EmailDeliveryResult(false, "PARTIAL_OWNER_ONLY", errors.toString().trim());
        } else if (visitorSuccess) {
            return new EmailDeliveryResult(false, "PARTIAL_VISITOR_ONLY", errors.toString().trim());
        } else {
            return new EmailDeliveryResult(false, "FAILED", errors.toString().trim());
        }
    }

    private void sendOwnerNotificationSmtp(JavaMailSender mailSender, ContactMessage message) throws Exception {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED, StandardCharsets.UTF_8.name());

        EmailPayload payload = buildOwnerPayload(message);
        helper.setFrom(mailFrom);
        helper.setTo(mailTo);
        helper.setReplyTo(message.getEmail());
        helper.setSubject(payload.subject());
        helper.setText(payload.plainText(), payload.htmlText());
        mailSender.send(mimeMessage);
    }

    private void sendVisitorAcknowledgementSmtp(JavaMailSender mailSender, ContactMessage message) throws Exception {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED, StandardCharsets.UTF_8.name());

        EmailPayload payload = buildVisitorPayload(message);
        helper.setFrom(mailFrom);
        helper.setTo(message.getEmail());
        helper.setSubject(payload.subject());
        helper.setText(payload.plainText(), payload.htmlText());
        mailSender.send(mimeMessage);
    }

    private EmailPayload buildOwnerPayload(ContactMessage message) {
        String formattedTime = message.getCreatedAt() != null ? message.getCreatedAt().format(FORMATTER) : "Just now";
        String plainText = String.format(
                "You have received a new contact inquiry via your engineering portfolio:\n\n" +
                "--------------------------------------------------\n" +
                "NAME:      %s\n" +
                "EMAIL:     %s\n" +
                "SUBJECT:   %s\n" +
                "TIME:      %s\n" +
                "--------------------------------------------------\n\n" +
                "MESSAGE:\n%s\n\n" +
                "--------------------------------------------------\n" +
                "Reply directly to this email to contact %s.",
                message.getName(),
                message.getEmail(),
                message.getSubject(),
                formattedTime,
                message.getMessage(),
                message.getName()
        );

        String safeName = escapeHtml(message.getName());
        String safeEmail = escapeHtml(message.getEmail());
        String safeSubject = escapeHtml(message.getSubject());
        String safeMessage = escapeHtml(message.getMessage()).replace("\n", "<br/>");
        String safeTime = escapeHtml(formattedTime);

        String htmlText = """
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f6; margin: 0; padding: 24px; color: #111115; }
                .container { max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid rgba(0,0,0,0.08); border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.06); }
                .header { background: #05050a; color: #ffffff; padding: 24px; border-bottom: 2px solid #0056ff; }
                .header h1 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #ffffff; }
                .header p { margin: 4px 0 0; font-size: 12px; color: #a1a1aa; font-family: monospace; }
                .body-content { padding: 28px 24px; }
                .meta-table { width: 100%%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
                .meta-table td { padding: 8px 12px; border-bottom: 1px solid #f4f4f5; }
                .meta-table td.label { font-family: monospace; font-size: 11px; text-transform: uppercase; color: #71717a; width: 100px; font-weight: 600; }
                .meta-table td.value { color: #18181b; font-weight: 500; }
                .message-box { background: #f8f9fc; border-left: 3px solid #0056ff; padding: 16px; border-radius: 4px 8px 8px 4px; font-size: 14px; line-height: 1.6; color: #27272a; margin-top: 16px; }
                .footer { background: #f4f4f5; padding: 16px 24px; font-size: 11px; color: #71717a; border-top: 1px solid #e4e4e7; line-height: 1.5; }
                a { color: #0056ff; text-decoration: none; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>New Portfolio Contact</h1>
                  <p>Inquiry received from Nishant Trivedi Portfolio</p>
                </div>
                <div class="body-content">
                  <table class="meta-table">
                    <tr><td class="label">From</td><td class="value">%s</td></tr>
                    <tr><td class="label">Email</td><td class="value"><a href="mailto:%s">%s</a></td></tr>
                    <tr><td class="label">Subject</td><td class="value">%s</td></tr>
                    <tr><td class="label">Timestamp</td><td class="value">%s</td></tr>
                  </table>
                  <div style="font-size: 11px; font-family: monospace; text-transform: uppercase; color: #71717a; font-weight: 600; margin-top: 16px;">Message</div>
                  <div class="message-box">
                    %s
                  </div>
                </div>
                <div class="footer">
                  This transmission originated from Nishant Trivedi's portfolio contact form.<br/>
                  Reply directly to this email to respond to <strong>%s</strong> (%s).
                </div>
              </div>
            </body>
            </html>
            """.formatted(safeName, safeEmail, safeEmail, safeSubject, safeTime, safeMessage, safeName, safeEmail);

        return new EmailPayload("New Portfolio Contact — " + message.getName(), plainText, htmlText);
    }

    private EmailPayload buildVisitorPayload(ContactMessage message) {
        String formattedTime = message.getCreatedAt() != null ? message.getCreatedAt().format(FORMATTER) : "Just now";
        String plainText = String.format(
                "Hi %s,\n\n" +
                "Thanks for contacting Nishant Trivedi. Your message regarding \"%s\" has been received and your enquiry has been recorded.\n\n" +
                "Nishant will review your note and get back to you when appropriate.\n" +
                "Submitted on: %s\n\n" +
                "Best regards,\n" +
                "Nishant Trivedi\n" +
                "Software Engineer · Full-Stack & Android Developer\n" +
                "https://github.com/Nish0178\n",
                message.getName(),
                message.getSubject(),
                formattedTime
        );

        String safeName = escapeHtml(message.getName());
        String safeSubject = escapeHtml(message.getSubject());
        String safeTime = escapeHtml(formattedTime);

        String htmlText = """
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f6; margin: 0; padding: 24px; color: #111115; }
                .container { max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid rgba(0,0,0,0.08); border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.06); }
                .header { background: #05050a; color: #ffffff; padding: 24px; border-bottom: 2px solid #0056ff; }
                .header h1 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #ffffff; }
                .header p { margin: 4px 0 0; font-size: 12px; color: #a1a1aa; font-family: monospace; }
                .body-content { padding: 32px 24px; font-size: 14px; line-height: 1.65; color: #27272a; }
                .salutation { font-size: 16px; font-weight: 600; color: #18181b; margin-bottom: 16px; }
                .signoff { margin-top: 28px; padding-top: 20px; border-top: 1px solid #f4f4f5; }
                .signoff-name { font-weight: 700; color: #18181b; }
                .signoff-title { font-size: 12px; color: #71717a; margin-top: 2px; }
                .links { margin-top: 12px; font-size: 12px; }
                .links a { color: #0056ff; text-decoration: none; margin-right: 12px; font-weight: 500; }
                .footer { background: #f4f4f5; padding: 14px 24px; font-size: 11px; color: #a1a1aa; border-top: 1px solid #e4e4e7; text-align: center; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>Nishant Trivedi</h1>
                  <p>Portfolio Contact Confirmation</p>
                </div>
                <div class="body-content">
                  <div class="salutation">Hi %s,</div>
                  <p>Thanks for contacting Nishant Trivedi. Your message regarding <strong>"%s"</strong> has been received and your enquiry has been recorded.</p>
                  <p>Nishant will review it and get back to you when appropriate.</p>
                  <p style="font-size: 12px; color: #71717a;">Submitted on: %s</p>
                  <div class="signoff">
                    <div class="signoff-name">Best regards,</div>
                    <div class="signoff-name" style="margin-top: 4px;">Nishant Trivedi</div>
                    <div class="signoff-title">Software Engineer · Full-Stack &amp; Android Developer</div>
                    <div class="links">
                      <a href="https://github.com/Nish0178">GitHub</a>
                      <a href="https://www.linkedin.com/in/nishant-trivedi-363ba3249">LinkedIn</a>
                      <a href="https://leetcode.com/u/Nishant_trivedi01111/">LeetCode</a>
                    </div>
                  </div>
                </div>
                <div class="footer">
                  This confirmation was sent automatically in response to your inquiry on Nishant Trivedi's portfolio.
                </div>
              </div>
            </body>
            </html>
            """.formatted(safeName, safeSubject, safeTime);

        return new EmailPayload("Thanks for contacting Nishant Trivedi", plainText, htmlText);
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;")
                   .replace("'", "&#39;");
    }

    private record EmailPayload(String subject, String plainText, String htmlText) {
    }

    public static class EmailDeliveryResult {
        private final boolean success;
        private final String status;
        private final String error;

        public EmailDeliveryResult(boolean success, String status, String error) {
            this.success = success;
            this.status = status;
            this.error = error;
        }

        public boolean isSuccess() {
            return success;
        }

        public String getStatus() {
            return status;
        }

        public String getError() {
            return error;
        }
    }
}
