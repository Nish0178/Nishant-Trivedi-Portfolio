package com.nishant.portfolio.service;

import com.nishant.portfolio.entity.ContactMessage;
import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;

import java.util.List;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;

class EmailServiceTest {

    private Session createMailSession() {
        return Session.getInstance(new Properties());
    }

    @Test
    @DisplayName("EmailService skips delivery when SMTP credentials are not configured")
    void testEmailSkippedWhenUnconfigured() {
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = Mockito.mock(ObjectProvider.class);
        EmailService service = new EmailService(provider, "owner@example.com", "noreply@example.com", "");

        assertFalse(service.isMailConfigured());

        ContactMessage msg = new ContactMessage("Alice", "alice@example.com", "Test Subject", "Test message", "127.0.0.1");
        msg.setId(1L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);

        assertFalse(result.isSuccess());
        assertEquals("SKIPPED_NOT_CONFIGURED", result.getStatus());
    }

    @Test
    @DisplayName("EmailService sends HTML owner and visitor emails with correct headers and reply-to")
    void testEmailSentWhenConfigured() throws Exception {
        JavaMailSender mailSender = Mockito.mock(JavaMailSender.class);
        Mockito.when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(createMailSession()));

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = Mockito.mock(ObjectProvider.class);
        Mockito.when(provider.getIfAvailable()).thenReturn(mailSender);

        EmailService service = new EmailService(provider, "owner@example.com", "noreply@nishanttrivedi.com", "valid-user@example.com");
        assertTrue(service.isMailConfigured());

        ContactMessage msg = new ContactMessage("Alice Smith", "alice@example.com", "Full Stack Inquiry", "Hello Nishant, love the work!", "127.0.0.1");
        msg.setId(42L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);

        assertTrue(result.isSuccess());
        assertEquals("SENT", result.getStatus());
        assertNull(result.getError());

        // Should have sent 2 MimeMessages: owner notification + visitor acknowledgement
        ArgumentCaptor<MimeMessage> messageCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        Mockito.verify(mailSender, Mockito.times(2)).send(messageCaptor.capture());

        List<MimeMessage> sentMessages = messageCaptor.getAllValues();
        assertEquals(2, sentMessages.size());

        // 1. Owner notification verification
        MimeMessage ownerMessage = sentMessages.get(0);
        assertEquals("owner@example.com", ((InternetAddress) ownerMessage.getRecipients(Message.RecipientType.TO)[0]).getAddress());
        assertEquals("New Portfolio Contact — Alice Smith", ownerMessage.getSubject());
        assertNotNull(ownerMessage.getReplyTo());
        assertEquals("alice@example.com", ((InternetAddress) ownerMessage.getReplyTo()[0]).getAddress());

        // 2. Visitor confirmation verification
        MimeMessage visitorMessage = sentMessages.get(1);
        assertEquals("alice@example.com", ((InternetAddress) visitorMessage.getRecipients(Message.RecipientType.TO)[0]).getAddress());
        assertEquals("Thanks for contacting Nishant Trivedi", visitorMessage.getSubject());
    }

    @Test
    @DisplayName("EmailService safely handles delivery exceptions without throwing")
    void testEmailHandlesExceptionSafely() {
        JavaMailSender mailSender = Mockito.mock(JavaMailSender.class);
        Mockito.when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(createMailSession()));
        Mockito.doThrow(new RuntimeException("SMTP authentication failed")).when(mailSender).send(any(MimeMessage.class));

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> provider = Mockito.mock(ObjectProvider.class);
        Mockito.when(provider.getIfAvailable()).thenReturn(mailSender);

        EmailService service = new EmailService(provider, "owner@example.com", "noreply@example.com", "actual-user@gmail.com");

        ContactMessage msg = new ContactMessage("Alice", "alice@example.com", "Test Subject", "Test message", "127.0.0.1");
        msg.setId(1L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);

        assertFalse(result.isSuccess());
        assertEquals("FAILED", result.getStatus());
        assertTrue(result.getError().contains("SMTP authentication failed"));
    }

    @Test
    @DisplayName("EmailService uses Resend when configured and sets Reply-To for visitor replies")
    void testResendDispatchWithReplyTo() {
        List<String> captured = new java.util.ArrayList<>();
        EmailService service = new EmailService(null, "nishant@example.com", "onboarding@resend.dev", "", "", "re_test_valid_key_123") {
            @Override
            protected void dispatchResendEmail(String apiKey, String from, String to, String replyTo, String subject, String plainText, String htmlText) {
                captured.add(String.join("|", apiKey, from, to, replyTo != null ? replyTo : "", subject));
            }
        };

        assertTrue(service.isResendConfigured());
        assertTrue(service.isMailConfigured());

        ContactMessage msg = new ContactMessage("Bob Visitor", "bob@visitor.org", "Architecture Role", "Would love to collaborate.", "127.0.0.1");
        msg.setId(99L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);

        assertTrue(result.isSuccess());
        assertEquals("SENT", result.getStatus());
        assertEquals(2, captured.size());
        assertTrue(captured.get(0).contains("nishant@example.com|bob@visitor.org|New Portfolio Contact"));
        assertTrue(captured.get(1).contains("bob@visitor.org|nishant@example.com|Thanks for contacting Nishant Trivedi"));
    }

    @Test
    @DisplayName("EmailService treats placeholder RESEND_API_KEY values as unconfigured")
    void testPlaceholderResendKeySkipped() {
        EmailService service = new EmailService(null, "nishant@example.com", "onboarding@resend.dev", "", "", "YOUR_RESEND_API_KEY");
        assertFalse(service.isResendConfigured());
        assertFalse(service.isMailConfigured());

        ContactMessage msg = new ContactMessage("Eve", "eve@example.com", "Hello", "Checking status", "127.0.0.1");
        msg.setId(7L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);
        assertFalse(result.isSuccess());
        assertEquals("SKIPPED_NOT_CONFIGURED", result.getStatus());
    }

    @Test
    @DisplayName("EmailService handles Resend delivery failure without throwing or exposing secrets")
    void testResendFailureIsolatedWithoutSecretLeak() {
        String fakeSecret = "re_live_secret_token_999";
        EmailService service = new EmailService(null, "nishant@example.com", "onboarding@resend.dev", "", "", fakeSecret) {
            @Override
            protected void dispatchResendEmail(String apiKey, String from, String to, String replyTo, String subject, String plainText, String htmlText) {
                throw new IllegalStateException("Resend API returned HTTP 403");
            }
        };

        ContactMessage msg = new ContactMessage("Dan", "dan@example.com", "Role", "Checking fallback", "127.0.0.1");
        msg.setId(8L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);
        assertFalse(result.isSuccess());
        assertEquals("FAILED", result.getStatus());
        assertNotNull(result.getError());
        assertTrue(result.getError().contains("HTTP 403"));
        assertFalse(result.getError().contains(fakeSecret));
    }

    @Test
    @DisplayName("EmailService isolates visitor failure when owner notification succeeds (PARTIAL_OWNER_ONLY)")
    void testResendPartialOwnerSuccessWhenVisitorFails() {
        List<String> sentTargets = new java.util.ArrayList<>();
        String fakeSecret = "re_test_secret_abc";
        EmailService service = new EmailService(null, "nishant@example.com", "onboarding@resend.dev", "", "", fakeSecret) {
            @Override
            protected void dispatchResendEmail(String apiKey, String from, String to, String replyTo, String subject, String plainText, String htmlText) {
                if ("visitor@external.org".equals(to)) {
                    throw new IllegalStateException("Resend API returned HTTP 403");
                }
                sentTargets.add(to);
            }
        };

        ContactMessage msg = new ContactMessage("Sam", "visitor@external.org", "Opportunity", "Reaching out", "127.0.0.1");
        msg.setId(88L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);
        assertFalse(result.isSuccess());
        assertEquals("PARTIAL_OWNER_ONLY", result.getStatus());
        assertEquals(List.of("nishant@example.com"), sentTargets);
        assertTrue(result.getError().contains("Visitor acknowledgement failed"));
        assertFalse(result.getError().contains(fakeSecret));
    }

    @Test
    @DisplayName("EmailService isolates owner failure when visitor acknowledgement succeeds (PARTIAL_VISITOR_ONLY)")
    void testResendPartialVisitorSuccessWhenOwnerFails() {
        List<String> sentTargets = new java.util.ArrayList<>();
        String fakeSecret = "re_test_secret_xyz";
        EmailService service = new EmailService(null, "nishant@example.com", "onboarding@resend.dev", "", "", fakeSecret) {
            @Override
            protected void dispatchResendEmail(String apiKey, String from, String to, String replyTo, String subject, String plainText, String htmlText) {
                assertFalse(plainText.contains("89"), "Visitor email must not leak internal DB IDs");
                assertFalse(htmlText.contains("89"), "Visitor email HTML must not leak internal DB IDs");
                assertFalse(plainText.contains(fakeSecret));
                if ("nishant@example.com".equals(to)) {
                    throw new IllegalStateException("Resend API returned HTTP 500");
                }
                sentTargets.add(to);
            }
        };

        ContactMessage msg = new ContactMessage("Maya", "maya@visitor.com", "Collaboration", "Checking in", "127.0.0.1");
        msg.setId(89L);

        EmailService.EmailDeliveryResult result = service.sendContactNotifications(msg);
        assertFalse(result.isSuccess());
        assertEquals("PARTIAL_VISITOR_ONLY", result.getStatus());
        assertEquals(List.of("maya@visitor.com"), sentTargets);
        assertTrue(result.getError().contains("Owner notification failed"));
        assertFalse(result.getError().contains(fakeSecret));
    }
}
