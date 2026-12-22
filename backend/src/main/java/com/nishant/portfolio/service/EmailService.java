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
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Portfolio Contact</title>
          <style>
            body {
              margin: 0;
              padding: 0;
              background-color: #f5f7fb;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #111827;
            }

            .email-wrapper {
              width: 100%%;
              padding: 32px 16px;
              background-color: #f5f7fb;
              box-sizing: border-box;
            }

            .container {
              width: 100%%;
              max-width: 620px;
              margin: 0 auto;
              background: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 18px;
              overflow: hidden;
            }

            .header {
              background: #080b14;
              padding: 32px;
              border-bottom: 3px solid #155eef;
            }

            .brand {
              font-size: 27px;
              line-height: 1.2;
              font-weight: 700;
              color: #ffffff;
            }

            .header-subtitle {
              margin-top: 7px;
              font-size: 14px;
              color: #aeb7c8;
            }

            .content {
              padding: 32px;
            }

            .status-badge {
              padding: 13px 16px;
              background: #eef4ff;
              border: 1px solid #cfe0ff;
              border-radius: 10px;
              color: #155eef;
              font-size: 14px;
              font-weight: 700;
              margin-bottom: 24px;
            }

            .title {
              margin: 0 0 8px;
              font-size: 21px;
              line-height: 1.3;
              color: #111827;
              font-weight: 700;
            }

            .intro {
              margin: 0;
              font-size: 14px;
              line-height: 1.7;
              color: #4b5563;
            }

            .details-card {
              margin-top: 24px;
              border: 1px solid #dbe7ff;
              border-radius: 13px;
              overflow: hidden;
            }

            .details-header {
              padding: 14px 16px;
              background: #eef4ff;
              color: #155eef;
              font-size: 14px;
              font-weight: 700;
            }

            .details-table {
              width: 100%%;
              border-collapse: collapse;
            }

            .details-table td {
              padding: 13px 16px;
              border-bottom: 1px solid #eef0f4;
              font-size: 14px;
              vertical-align: top;
              word-break: break-word;
            }

            .details-table tr:last-child td {
              border-bottom: none;
            }

            .detail-label {
              width: 95px;
              color: #6b7280;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.04em;
            }

            .detail-value {
              color: #111827;
              font-weight: 600;
            }

            .detail-value a {
              color: #155eef;
              text-decoration: none;
            }

            .message-section {
              margin-top: 24px;
            }

            .message-label {
              margin: 0 0 10px;
              color: #6b7280;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }

            .message-box {
              padding: 18px 20px;
              background: #f8faff;
              border: 1px solid #e0eaff;
              border-left: 3px solid #155eef;
              border-radius: 12px;
              color: #1f2937;
              font-size: 14px;
              line-height: 1.7;
              word-break: break-word;
            }

            .cta-row {
              margin-top: 28px;
            }

            .cta-btn {
              display: inline-block;
              padding: 12px 20px;
              border-radius: 10px;
              background: #155eef;
              color: #ffffff !important;
              text-decoration: none;
              font-size: 14px;
              font-weight: 700;
            }

            .reply-hint {
              margin-top: 10px;
              font-size: 12px;
              color: #6b7280;
            }

            .footer {
              padding: 20px 32px;
              background: #f9fafb;
              border-top: 1px solid #e5e7eb;
              color: #6b7280;
              font-size: 11px;
              line-height: 1.6;
              text-align: center;
            }

            @media only screen and (max-width: 600px) {
              .email-wrapper {
                padding: 12px 8px;
              }

              .header,
              .content {
                padding: 24px 20px;
              }

              .footer {
                padding: 18px 20px;
              }

              .brand {
                font-size: 23px;
              }
            }
          </style>
        </head>

        <body>
          <div class="email-wrapper">
            <div class="container">

              <div class="header">
                <div class="brand">Nishant Trivedi</div>
                <div class="header-subtitle">
                  Portfolio · Incoming Inquiry Notification
                </div>
              </div>

              <div class="content">

                <div class="status-badge">
                  New inquiry received
                </div>

                <h2 class="title">New Portfolio Contact</h2>

                <p class="intro">
                  A visitor has submitted a new message through your portfolio contact form.
                </p>

                <div class="details-card">
                  <div class="details-header">
                    Sender &amp; Inquiry Details
                  </div>

                  <table class="details-table" role="presentation" cellpadding="0" cellspacing="0">
                    <tr>
                      <td class="detail-label">From</td>
                      <td class="detail-value">%s</td>
                    </tr>
                    <tr>
                      <td class="detail-label">Email</td>
                      <td class="detail-value"><a href="mailto:%s">%s</a></td>
                    </tr>
                    <tr>
                      <td class="detail-label">Subject</td>
                      <td class="detail-value">%s</td>
                    </tr>
                    <tr>
                      <td class="detail-label">Received</td>
                      <td class="detail-value">%s</td>
                    </tr>
                  </table>
                </div>

                <div class="message-section">
                  <div class="message-label">Message</div>
                  <div class="message-box">%s</div>
                </div>

                <div class="cta-row">
                  <a class="cta-btn" href="mailto:%s">
                    Reply to this inquiry
                  </a>
                  <div class="reply-hint">
                    Reply-To is pre-configured so replying directly to this email reaches the sender.
                  </div>
                </div>

              </div>

              <div class="footer">
                Automated notification from Nishant Trivedi's portfolio contact system.
                Reply directly to respond to %s.
              </div>

            </div>
          </div>
        </body>
        </html>
        """.formatted(
                safeName,
                safeEmail,
                safeEmail,
                safeSubject,
                safeTime,
                safeMessage,
                safeEmail,
                safeName
        );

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
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Thanks for contacting Nishant Trivedi</title>
          <style>
            body {
              margin: 0;
              padding: 0;
              background-color: #f5f7fb;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #111827;
            }

            .email-wrapper {
              width: 100%%;
              padding: 32px 16px;
              background-color: #f5f7fb;
            }

            .container {
              width: 100%%;
              max-width: 620px;
              margin: 0 auto;
              background: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 18px;
              overflow: hidden;
            }

            .header {
              background: #080b14;
              padding: 32px;
              border-bottom: 3px solid #155eef;
            }

            .brand {
              font-size: 27px;
              line-height: 1.2;
              font-weight: 750;
              color: #ffffff;
            }

            .header-subtitle {
              margin-top: 7px;
              font-size: 14px;
              color: #aeb7c8;
            }

            .content {
              padding: 32px;
            }

            .success {
              padding: 13px 16px;
              background: #ecfdf3;
              border: 1px solid #bbf7d0;
              border-radius: 10px;
              color: #15803d;
              font-size: 14px;
              font-weight: 750;
              margin-bottom: 26px;
            }

            .greeting {
              margin: 0 0 10px;
              font-size: 22px;
              line-height: 1.3;
              color: #111827;
            }

            .intro {
              margin: 0;
              font-size: 14px;
              line-height: 1.75;
              color: #4b5563;
            }

            .summary {
              margin-top: 26px;
              border: 1px solid #dbe7ff;
              border-radius: 13px;
              overflow: hidden;
            }

            .summary-header {
              padding: 14px 16px;
              background: #eef4ff;
              color: #155eef;
              font-size: 14px;
              font-weight: 750;
            }

            .summary-table {
              width: 100%%;
              border-collapse: collapse;
            }

            .summary-table td {
              padding: 14px 16px;
              border-bottom: 1px solid #eef0f4;
              font-size: 14px;
            }

            .summary-table tr:last-child td {
              border-bottom: none;
            }

            .summary-label {
              width: 95px;
              color: #6b7280;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.04em;
            }

            .summary-value {
              color: #111827;
              font-weight: 650;
            }

            .next-step {
              margin-top: 24px;
              padding: 19px 20px;
              background: #f8faff;
              border: 1px solid #e0eaff;
              border-radius: 12px;
            }

            .next-title {
              margin: 0 0 7px;
              color: #155eef;
              font-size: 15px;
              font-weight: 750;
            }

            .next-text {
              margin: 0;
              color: #4b5563;
              font-size: 13px;
              line-height: 1.6;
            }

            .signature {
              margin-top: 30px;
              padding-top: 24px;
              border-top: 1px solid #e5e7eb;
            }

            .regards {
              font-size: 13px;
              color: #4b5563;
              margin-bottom: 7px;
            }

            .name {
              font-size: 17px;
              font-weight: 750;
              color: #111827;
            }

            .role {
              margin-top: 3px;
              font-size: 12px;
              color: #6b7280;
            }

            .links {
              margin-top: 17px;
            }

            .links a {
              display: inline-block;
              margin: 0 7px 7px 0;
              padding: 8px 12px;
              border: 1px solid #d1d5db;
              border-radius: 8px;
              color: #374151;
              text-decoration: none;
              font-size: 12px;
              font-weight: 650;
              background: #ffffff;
            }

            .links a.primary {
              color: #ffffff;
              background: #155eef;
              border-color: #155eef;
            }

            .footer {
              padding: 20px 32px;
              background: #f9fafb;
              border-top: 1px solid #e5e7eb;
              color: #6b7280;
              font-size: 11px;
              line-height: 1.6;
              text-align: center;
            }

            @media only screen and (max-width: 600px) {
              .email-wrapper {
                padding: 12px 8px;
              }

              .header,
              .content {
                padding: 24px 20px;
              }

              .footer {
                padding: 18px 20px;
              }

              .brand {
                font-size: 23px;
              }
            }
          </style>
        </head>

        <body>
          <div class="email-wrapper">
            <div class="container">

              <div class="header">
                <div class="brand">Nishant Trivedi</div>
                <div class="header-subtitle">
                  Portfolio · Contact Confirmation
                </div>
              </div>

              <div class="content">

                <div class="success">
                  ✓ Message received successfully
                </div>

                <h2 class="greeting">Hi %s,</h2>

                <p class="intro">
                  Thanks for reaching out to Nishant Trivedi.
                  Your enquiry has been successfully received and recorded.
                </p>

                <div class="summary">
                  <div class="summary-header">
                    Inquiry Summary
                  </div>

                  <table class="summary-table">
                    <tr>
                      <td class="summary-label">Subject</td>
                      <td class="summary-value">%s</td>
                    </tr>
                    <tr>
                      <td class="summary-label">Received</td>
                      <td class="summary-value">%s</td>
                    </tr>
                  </table>
                </div>

                <div class="next-step">
                  <div class="next-title">What happens next?</div>
                  <p class="next-text">
                    I'll review your message and get back to you when appropriate.
                    No further action is required from you at this time.
                  </p>
                </div>

                <div class="signature">
                  <div class="regards">Best regards,</div>
                  <div class="name">Nishant Trivedi</div>
                  <div class="role">
                    Software Engineer · Full-Stack &amp; Android Developer
                  </div>

                  <div class="links">
                    <a class="primary" href="https://nishant-trivedi.online">
                      View Portfolio
                    </a>

                    <a href="https://github.com/Nish0178">
                      GitHub
                    </a>

                    <a href="https://www.linkedin.com/in/nishant-trivedi-363ba3249">
                      LinkedIn
                    </a>

                    <a href="https://leetcode.com/u/Nishant_trivedi01111/">
                      LeetCode
                    </a>
                  </div>
                </div>

              </div>

              <div class="footer">
                This is an automated confirmation from Nishant Trivedi's portfolio.
                Please do not reply to this message unless necessary.
              </div>

            </div>
          </div>
        </body>
        </html>
        """.formatted(
            safeName,
            safeSubject,
            safeTime
        );

        return new EmailPayload(
                "Thanks for contacting Nishant Trivedi",
                plainText,
                htmlText
        );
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
