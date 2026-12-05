package com.nishant.portfolio.service;

import com.nishant.portfolio.dto.ContactRequest;
import com.nishant.portfolio.dto.ContactResponse;
import com.nishant.portfolio.entity.ContactMessage;
import com.nishant.portfolio.repository.ContactMessageRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;

class ContactServiceTest {

    private ContactMessageRepository repository;
    private EmailService emailService;
    private ContactService contactService;

    @BeforeEach
    void setUp() {
        repository = Mockito.mock(ContactMessageRepository.class);
        emailService = Mockito.mock(EmailService.class);
        Mockito.when(emailService.sendContactNotifications(any(ContactMessage.class)))
                .thenReturn(new EmailService.EmailDeliveryResult(true, "SENT", null));
        contactService = new ContactService(repository, emailService);
    }

    @Test
    @DisplayName("ContactService persists entity and returns success response")
    void testSaveContactMessage() {
        ContactRequest request = new ContactRequest(
                "Jane Doe",
                "jane@acme.org",
                "Systems Inquiry",
                "Detailed message body."
        );

        ContactMessage savedEntity = new ContactMessage(
                "Jane Doe",
                "jane@acme.org",
                "Systems Inquiry",
                "Detailed message body.",
                "127.0.0.1"
        );
        savedEntity.setId(42L);

        Mockito.when(repository.saveAndFlush(any(ContactMessage.class))).thenReturn(savedEntity);
        Mockito.when(repository.save(any(ContactMessage.class))).thenReturn(savedEntity);
        Mockito.when(emailService.sendContactNotifications(any(ContactMessage.class)))
                .thenReturn(new EmailService.EmailDeliveryResult(true, "SENT", null));

        ContactResponse response = contactService.saveContactMessage(request, "127.0.0.1");

        assertNotNull(response);
        assertTrue(response.isSuccess());
        assertEquals(42L, response.getId());
        assertEquals("Your transmission has been received and logged.", response.getMessage());

        ArgumentCaptor<ContactMessage> captor = ArgumentCaptor.forClass(ContactMessage.class);
        Mockito.verify(repository).saveAndFlush(captor.capture());

        ContactMessage captured = captor.getValue();
        assertEquals("Jane Doe", captured.getName());
        assertEquals("jane@acme.org", captured.getEmail());
        assertEquals("Systems Inquiry", captured.getSubject());
        assertEquals("Detailed message body.", captured.getMessage());
        assertEquals("127.0.0.1", captured.getIpAddress());
    }

    @Test
    @DisplayName("Email failure does not delete or discard persisted message")
    void testEmailFailurePreservesMessage() {
        ContactRequest request = new ContactRequest(
                "Bob Smith",
                "bob@example.com",
                "Architecture Consultation",
                "Need help designing high-throughput event pipeline."
        );

        ContactMessage savedEntity = new ContactMessage(
                "Bob Smith",
                "bob@example.com",
                "Architecture Consultation",
                "Need help designing high-throughput event pipeline.",
                "192.168.1.100"
        );
        savedEntity.setId(99L);

        Mockito.when(repository.saveAndFlush(any(ContactMessage.class))).thenReturn(savedEntity);
        Mockito.when(repository.save(any(ContactMessage.class))).thenReturn(savedEntity);
        // Simulate email throwing an unhandled delivery exception
        Mockito.when(emailService.sendContactNotifications(any(ContactMessage.class)))
                .thenThrow(new RuntimeException("SMTP Connection timed out"));

        ContactResponse response = contactService.saveContactMessage(request, "192.168.1.100");

        assertNotNull(response);
        assertTrue(response.isSuccess(), "Response must still succeed for the visitor");
        assertEquals(99L, response.getId());

        // Verify message was flushed to database
        Mockito.verify(repository).saveAndFlush(any(ContactMessage.class));
        // Verify delete was NEVER called
        Mockito.verify(repository, Mockito.never()).delete(any(ContactMessage.class));
        Mockito.verify(repository, Mockito.never()).deleteById(any());

        // Verify error status was updated on entity
        assertEquals("FAILED", savedEntity.getEmailStatus());
        assertTrue(savedEntity.getEmailError().contains("SMTP Connection timed out"));
    }

    @Test
    @DisplayName("Contact abuse protection prevents rapid duplicate submissions")
    void testDuplicateDetection() {
        contactService.resetAbuseProtection();
        ContactRequest request = new ContactRequest("Spam Tester", "spam@example.com", "Hello", "Identical message");
        ContactMessage saved = new ContactMessage("Spam Tester", "spam@example.com", "Hello", "Identical message", "10.0.0.1");
        saved.setId(101L);

        Mockito.when(repository.saveAndFlush(any())).thenReturn(saved);
        Mockito.when(repository.save(any())).thenReturn(saved);

        // First attempt succeeds
        ContactResponse r1 = contactService.saveContactMessage(request, "10.0.0.1");
        assertTrue(r1.isSuccess());

        // Immediate identical second attempt triggers duplicate exception
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            contactService.saveContactMessage(request, "10.0.0.1");
        });
        assertTrue(ex.getMessage().contains("Duplicate message detected"));
    }

    @Test
    @DisplayName("Contact abuse protection enforces 5 submissions per window limit")
    void testRateLimiting() {
        contactService.resetAbuseProtection();
        ContactMessage saved = new ContactMessage("Rate Tester", "rate@example.com", "Subject", "Body", "10.0.0.2");
        saved.setId(201L);

        Mockito.when(repository.saveAndFlush(any())).thenReturn(saved);
        Mockito.when(repository.save(any())).thenReturn(saved);

        for (int i = 1; i <= 5; i++) {
            ContactRequest req = new ContactRequest("Rate Tester", "rate@example.com", "Subject " + i, "Different body " + i);
            ContactResponse resp = contactService.saveContactMessage(req, "10.0.0.2");
            assertTrue(resp.isSuccess());
        }

        // 6th attempt should be blocked by rate limiter
        ContactRequest sixthReq = new ContactRequest("Rate Tester", "rate@example.com", "Subject 6", "Different body 6");
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> {
            contactService.saveContactMessage(sixthReq, "10.0.0.2");
        });
        assertTrue(ex.getMessage().contains("Too many messages submitted"));
    }

    @Test
    @DisplayName("Null email delivery result is handled safely without throwing")
    void testNullEmailResultHandledDefensively() {
        ContactRequest request = new ContactRequest(
                "Charlie",
                "charlie@example.com",
                "Null Test",
                "Testing null email result safety."
        );
        ContactMessage savedEntity = new ContactMessage(
                "Charlie",
                "charlie@example.com",
                "Null Test",
                "Testing null email result safety.",
                "127.0.0.1"
        );
        savedEntity.setId(102L);

        Mockito.when(repository.saveAndFlush(any(ContactMessage.class))).thenReturn(savedEntity);
        Mockito.when(repository.save(any(ContactMessage.class))).thenReturn(savedEntity);
        Mockito.when(emailService.sendContactNotifications(any(ContactMessage.class))).thenReturn(null);

        ContactResponse response = contactService.saveContactMessage(request, "127.0.0.1");

        assertNotNull(response);
        assertTrue(response.isSuccess());
        assertEquals("SKIPPED_NOT_CONFIGURED", savedEntity.getEmailStatus());
        assertNotNull(savedEntity.getEmailError());
    }

    @Test
    @DisplayName("ContactService preserves persistence across independent partial and failed email states")
    void testIndependentEmailStatesPreservePersistence() {
        String[] statuses = {"SENT", "PARTIAL_OWNER_ONLY", "PARTIAL_VISITOR_ONLY", "FAILED"};
        long idCounter = 300L;
        for (String status : statuses) {
            contactService.resetAbuseProtection();
            long curId = ++idCounter;
            ContactRequest request = new ContactRequest(
                    "State Tester",
                    "state" + curId + "@example.com",
                    "Status " + status,
                    "Checking " + status
            );
            ContactMessage savedEntity = new ContactMessage(
                    "State Tester",
                    "state" + curId + "@example.com",
                    "Status " + status,
                    "Checking " + status,
                    "127.0.0.1"
            );
            savedEntity.setId(curId);

            Mockito.when(repository.saveAndFlush(any(ContactMessage.class))).thenReturn(savedEntity);
            Mockito.when(repository.save(any(ContactMessage.class))).thenReturn(savedEntity);
            String diag = "SENT".equals(status) ? null : "Diagnostic detail for " + status;
            Mockito.when(emailService.sendContactNotifications(any(ContactMessage.class)))
                    .thenReturn(new EmailService.EmailDeliveryResult("SENT".equals(status), status, diag));

            ContactResponse resp = contactService.saveContactMessage(request, "127.0.0.1");
            assertTrue(resp.isSuccess());
            assertEquals(curId, resp.getId());
            assertEquals(status, savedEntity.getEmailStatus());
        }
        Mockito.verify(repository, Mockito.never()).delete(any(ContactMessage.class));
    }
}
