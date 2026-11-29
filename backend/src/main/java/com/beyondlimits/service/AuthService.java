package com.beyondlimits.service;

import com.beyondlimits.dto.AuthRequest;
import com.beyondlimits.dto.AuthResponse;
import com.beyondlimits.dto.RegisterRequest;
import com.beyondlimits.dto.SettingsDto;
import com.beyondlimits.dto.UserDto;
import com.beyondlimits.model.AccessibilitySettings;
import com.beyondlimits.model.User;
import com.beyondlimits.model.UserAchievement;
import com.beyondlimits.repository.AccessibilitySettingsRepository;
import com.beyondlimits.repository.UserAchievementRepository;
import com.beyondlimits.repository.UserRepository;
import com.beyondlimits.security.JwtUtil;
import com.beyondlimits.security.PasswordUtil;
import com.beyondlimits.service.llm.GeminiLlmService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final AccessibilitySettingsRepository settingsRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final GeminiLlmService geminiLlmService;
    private final ObjectMapper objectMapper;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       AccessibilitySettingsRepository settingsRepository,
                       UserAchievementRepository userAchievementRepository,
                       GeminiLlmService geminiLlmService,
                       ObjectMapper objectMapper,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.geminiLlmService = geminiLlmService;
        this.objectMapper = objectMapper;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!PasswordUtil.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // Transparently upgrade legacy plaintext passwords to salted PBKDF2-SHA256
        if (!PasswordUtil.isHashed(user.getPassword())) {
            user.setPassword(PasswordUtil.hash(request.getPassword()));
            userRepository.save(user);
        }

        AccessibilitySettings settings = settingsRepository.findByUserId(user.getId())
                .orElseGet(() -> settingsRepository.save(new AccessibilitySettings(user.getId())));

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, new UserDto(user), new SettingsDto(settings));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        String hashedPassword = PasswordUtil.hash(request.getPassword());
        User user = new User(email, hashedPassword, request.getName().trim(), "Alex Rivera", request.getRole());
        user.setPhone(request.getPhone());
        user.setAge(request.getAge() != null ? request.getAge() : 16);
        user.setHighestEducation(request.getHighestEducation() != null ? request.getHighestEducation() : "SECONDARY_6_12");
        user.setDisabilityCategory(request.getDisabilityCategory() != null ? request.getDisabilityCategory() : "GENERAL");
        user.setGovtId(request.getGovtId());
        user.setInstitution(request.getInstitution());

        // Automated Gemini Vision verification if a UDID card or disability certificate was uploaded
        String verificationStatus = "PENDING_VERIFICATION";
        if (request.getCertificateBase64() != null && !request.getCertificateBase64().isBlank()) {
            Map<String, Object> aiCheck = verifyCertificateWithGemini(
                    request.getName(),
                    request.getDisabilityCategory(),
                    request.getGovtId(),
                    request.getCertificateBase64(),
                    request.getCertificateMimeType()
            );
            if (Boolean.TRUE.equals(aiCheck.get("verified"))) {
                verificationStatus = "VERIFIED";
            }
            String extractedId = aiCheck.get("extractedGovtId") != null ? String.valueOf(aiCheck.get("extractedGovtId")).trim() : "";
            if ((user.getGovtId() == null || user.getGovtId().isBlank()) && !extractedId.isEmpty()) {
                user.setGovtId(extractedId);
            }
        }
        user.setVerificationStatus(verificationStatus);
        user.setStreakDays(1);
        user.setTotalPoints(50); // Welcome bonus
        user = userRepository.save(user);

        // Save default accessibility settings calibrated to their registered disability
        AccessibilitySettings settings = new AccessibilitySettings(user.getId());
        String disability = user.getDisabilityCategory();
        if ("BLIND".equalsIgnoreCase(disability) || "LOW_VISION".equalsIgnoreCase(disability)) {
            settings.setHighContrast(true);
            settings.setTextSize("large");
            settings.setScreenReaderOptimized(true);
            settings.setAutoReadAloud(true);
        } else if ("NEURODIVERGENT".equalsIgnoreCase(disability)) {
            settings.setDyslexiaFont(true);
            settings.setTextSize("large");
        } else if ("DEAF_HARD_OF_HEARING".equalsIgnoreCase(disability)) {
            settings.setAutoReadAloud(false);
            settings.setHighContrast(false);
        }
        settings = settingsRepository.save(settings);

        // Grant initial welcome achievement
        userAchievementRepository.save(new UserAchievement(user.getId(), "first-step"));

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, new UserDto(user), new SettingsDto(settings));
    }

    public User getUserByIdOrDefault(Long userId) {
        if (userId != null) {
            return userRepository.findById(userId).orElseGet(this::getDefaultUser);
        }
        return getDefaultUser();
    }

    public String issueTokenForUser(User user) {
        return jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
    }

    /**
     * Uses Google Gemini Vision to inspect an uploaded UDID card, hospital disability certificate,
     * or inclusive school letter and decide whether it can be auto-verified immediately.
     */
    public Map<String, Object> verifyCertificateWithGemini(
            String studentName,
            String disabilityCategory,
            String govtId,
            String certificateBase64,
            String certificateMimeType
    ) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("verified", false);
        result.put("status", "PENDING_VERIFICATION");
        result.put("extractedGovtId", "");
        result.put("confidence", 0.0);

        if (certificateBase64 == null || certificateBase64.isBlank()) {
            result.put("reason", "No certificate file provided. Account will be reviewed by an Admin.");
            return result;
        }
        if (!geminiLlmService.isConfigured()) {
            result.put("reason", "AI verification service is currently offline. Your certificate has been queued for Admin review.");
            return result;
        }

        String systemPrompt = "You are a fair, accurate accessibility credential verifier for an inclusive education platform (Beyond Limits). " +
                "Inspect the uploaded document (UDID card, government disability certificate, hospital certificate, or school/NGO inclusive education letter). " +
                "Respond ONLY with raw JSON and no markdown fences.";

        String userPrompt = String.format(
                "Compare this uploaded credential against the student registration details:\n" +
                "- Student Name: %s\n" +
                "- Registered Category: %s\n" +
                "- Entered Govt/UDID ID (optional): %s\n\n" +
                "Return ONLY valid JSON with this exact schema:\n" +
                "{\n" +
                "  \"isValidDocument\": true or false,\n" +
                "  \"nameMatches\": true or false,\n" +
                "  \"extractedGovtId\": \"UDID or certificate number if visible, else empty string\",\n" +
                "  \"confidence\": 0.0 to 1.0,\n" +
                "  \"reason\": \"One short friendly sentence explaining the verification outcome\"\n" +
                "}\n" +
                "Be reasonable with minor spelling/middle-name differences. Set isValidDocument=false if the image is blurry, blank, or clearly not an ID/certificate/school letter.",
                studentName != null ? studentName.trim() : "",
                disabilityCategory != null ? disabilityCategory : "GENERAL",
                (govtId != null && !govtId.isBlank()) ? govtId.trim() : "(not provided)"
        );

        try {
            String raw = geminiLlmService.generateWithInlineMedia(systemPrompt, userPrompt, certificateMimeType, certificateBase64);
            String cleaned = raw.trim();
            if (cleaned.startsWith("```")) {
                int firstNl = cleaned.indexOf('\n');
                int lastFence = cleaned.lastIndexOf("```");
                if (firstNl != -1 && lastFence > firstNl) {
                    cleaned = cleaned.substring(firstNl + 1, lastFence).trim();
                }
            }
            int s = cleaned.indexOf('{');
            int e = cleaned.lastIndexOf('}');
            if (s != -1 && e > s) {
                cleaned = cleaned.substring(s, e + 1);
            }

            JsonNode node = objectMapper.readTree(cleaned);
            boolean isValidDoc = node.path("isValidDocument").asBoolean(false);
            boolean nameMatches = node.path("nameMatches").asBoolean(false);
            double confidence = node.path("confidence").asDouble(0.0);
            String extractedId = node.path("extractedGovtId").asText("").trim();
            String reason = node.path("reason").asText("Certificate scanned successfully.");

            boolean autoApproved = isValidDoc && nameMatches && confidence >= 0.65;

            result.put("verified", autoApproved);
            result.put("status", autoApproved ? "VERIFIED" : "PENDING_VERIFICATION");
            result.put("extractedGovtId", extractedId);
            result.put("confidence", confidence);
            result.put("reason", autoApproved
                    ? ("Verified automatically by Gemini AI: " + reason)
                    : ("Queued for Admin review: " + reason));
            return result;
        } catch (Exception ex) {
            logger.warn("Gemini certificate verification fallback to PENDING_VERIFICATION: {}", ex.getMessage());
            result.put("reason", "Could not auto-read this document right now — your account will still register and an Admin will verify it shortly.");
            return result;
        }
    }

    public User getDefaultUser() {
        return userRepository.findAll().stream().findFirst().orElseGet(() -> {
            User def = new User("alex.rivera@example.com", "beyondlimit2026", "Alex Rivera", "Alex Rivera", "student");
            def.setStreakDays(5);
            def.setTotalPoints(350);
            return userRepository.save(def);
        });
    }
}
