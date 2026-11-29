package com.beyondlimits.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.*;

class JwtAuthFilterTest {

    private JwtUtil jwtUtil;
    private JwtAuthFilter filter;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(new ObjectMapper(), "filter-test-secret-key-at-least-32-chars!!");
        filter = new JwtAuthFilter(jwtUtil);
    }

    @Test
    void adminEndpointRejectsUnauthenticatedRequestWith401() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/admin/users");
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilterInternal(req, res, new MockFilterChain());

        assertEquals(401, res.getStatus());
    }

    @Test
    void adminEndpointRejectsStudentJwtWith403EvenIfHeaderSpoofed() throws Exception {
        String studentToken = jwtUtil.generateToken(7L, "alex.rivera@example.com", "student");
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/admin/users");
        req.addHeader("Authorization", "Bearer " + studentToken);
        req.addHeader("X-User-Role", "admin"); // Attempted client spoofing
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilterInternal(req, res, new MockFilterChain());

        assertEquals(403, res.getStatus());
    }

    @Test
    void adminEndpointAllowsValidAdminJwt() throws Exception {
        String adminToken = jwtUtil.generateToken(1L, "admin@beyondlimits.com", "admin");
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/admin/users");
        req.addHeader("Authorization", "Bearer " + adminToken);
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilterInternal(req, res, chain);

        assertEquals(200, res.getStatus());
        assertEquals(1L, req.getAttribute("authUserId"));
        assertEquals("admin", req.getAttribute("authUserRole"));
        assertNotNull(chain.getRequest());
    }
}
