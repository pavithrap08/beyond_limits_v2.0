package com.beyondlimits.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class SecurityUtilTest {

    @Test
    void passwordHashIsSaltedAndVerifiesCorrectly() {
        String h1 = PasswordUtil.hash("beyondlimit2026");
        String h2 = PasswordUtil.hash("beyondlimit2026");

        assertTrue(PasswordUtil.isHashed(h1));
        assertNotEquals(h1, h2, "Salted hashes of the same password must differ");
        assertTrue(PasswordUtil.matches("beyondlimit2026", h1));
        assertTrue(PasswordUtil.matches("beyondlimit2026", h2));
        assertFalse(PasswordUtil.matches("wrong-password", h1));
    }

    @Test
    void passwordMatchesSupportsLegacyPlaintextForMigration() {
        assertFalse(PasswordUtil.isHashed("legacyPlain123"));
        assertTrue(PasswordUtil.matches("legacyPlain123", "legacyPlain123"));
        assertFalse(PasswordUtil.matches("other", "legacyPlain123"));
    }

    @Test
    void jwtGeneratesVerifiesAndRejectsTampering() {
        JwtUtil jwtUtil = new JwtUtil(new ObjectMapper(), "unit-test-secret-key-at-least-32-chars!!");
        String token = jwtUtil.generateToken(42L, "admin@beyondlimits.com", "admin");

        assertNotNull(token);
        assertEquals(3, token.split("\\.").length);

        Map<String, Object> claims = jwtUtil.verifyAndParse(token);
        assertNotNull(claims);
        assertEquals(42, ((Number) claims.get("sub")).intValue());
        assertEquals("admin@beyondlimits.com", claims.get("email"));
        assertEquals("admin", claims.get("role"));

        // Tampered signature must be rejected
        String tampered = token.substring(0, token.length() - 4) + "AAAA";
        assertNull(jwtUtil.verifyAndParse(tampered));

        // Wrong secret must reject token
        JwtUtil otherSecret = new JwtUtil(new ObjectMapper(), "completely-different-secret-key-32-chars!!");
        assertNull(otherSecret.verifyAndParse(token));
    }
}
