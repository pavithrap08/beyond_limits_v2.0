package com.beyondlimits.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

/**
 * Verifies signed JWT Bearer tokens and enforces server-side admin role checks
 * so client-supplied headers cannot spoof administrative privileges.
 */
@Component
@Order(1)
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtAuthFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        // Always allow CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");
        Map<String, Object> claims = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            claims = jwtUtil.verifyAndParse(token);
            if (claims != null) {
                Object sub = claims.get("sub");
                if (sub instanceof Number num) {
                    request.setAttribute("authUserId", num.longValue());
                }
                Object role = claims.get("role");
                if (role != null) {
                    request.setAttribute("authUserRole", String.valueOf(role));
                }
            }
        }

        String path = request.getRequestURI();
        String method = request.getMethod();

        boolean requiresAdmin =
                path.startsWith("/api/admin") ||
                (path.startsWith("/api/schemes") && ("POST".equalsIgnoreCase(method) || "DELETE".equalsIgnoreCase(method))) ||
                (path.startsWith("/api/peer-posts") && "DELETE".equalsIgnoreCase(method));

        if (requiresAdmin) {
            if (claims == null) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Authentication required\"}");
                return;
            }
            String role = String.valueOf(claims.getOrDefault("role", ""));
            if (!"admin".equalsIgnoreCase(role)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Admin privileges required\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
