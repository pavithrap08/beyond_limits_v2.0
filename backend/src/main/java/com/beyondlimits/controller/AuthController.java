package com.beyondlimits.controller;

import com.beyondlimits.dto.AuthRequest;
import com.beyondlimits.dto.AuthResponse;
import com.beyondlimits.dto.RegisterRequest;
import com.beyondlimits.dto.SettingsDto;
import com.beyondlimits.dto.UserDto;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SettingsService settingsService;

    public AuthController(AuthService authService, SettingsService settingsService) {
        this.authService = authService;
        this.settingsService = settingsService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-certificate")
    public ResponseEntity<?> verifyCertificate(@RequestBody java.util.Map<String, String> payload) {
        java.util.Map<String, Object> result = authService.verifyCertificateWithGemini(
                payload.getOrDefault("name", ""),
                payload.getOrDefault("disabilityCategory", "GENERAL"),
                payload.getOrDefault("govtId", ""),
                payload.getOrDefault("certificateBase64", ""),
                payload.getOrDefault("certificateMimeType", "image/jpeg")
        );
        return ResponseEntity.ok(result);
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getCurrentUser(jakarta.servlet.http.HttpServletRequest request) {
        Object attr = request.getAttribute("authUserId");
        Long userId = (attr instanceof Long uid) ? uid : null;
        User currentUser = authService.getUserByIdOrDefault(userId);
        SettingsDto settings = settingsService.getSettings(currentUser.getId());
        String token = authService.issueTokenForUser(currentUser);
        return ResponseEntity.ok(new AuthResponse(token, new UserDto(currentUser), settings));
    }
}
