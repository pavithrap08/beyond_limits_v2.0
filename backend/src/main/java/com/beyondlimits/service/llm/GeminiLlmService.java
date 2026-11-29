package com.beyondlimits.service.llm;

import com.beyondlimits.config.GeminiConfig;
import com.beyondlimits.dto.ai.TutorMessageDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.util.*;

@Service("geminiLlmService")
public class GeminiLlmService implements LlmProvider {

    private static final Logger logger = LoggerFactory.getLogger(GeminiLlmService.class);

    private final GeminiConfig geminiConfig;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiLlmService(GeminiConfig geminiConfig, RestTemplateBuilder restTemplateBuilder, ObjectMapper objectMapper) {
        this.geminiConfig = geminiConfig;
        this.restTemplate = restTemplateBuilder
                .setConnectTimeout(Duration.ofSeconds(15))
                .setReadTimeout(Duration.ofSeconds(60))
                .build();
        this.objectMapper = objectMapper;
    }

    @Override
    public String getProviderName() {
        return "Google Gemini (" + geminiConfig.getModel() + ")";
    }

    @Override
    public boolean isConfigured() {
        return geminiConfig.isConfigured();
    }

    @Override
    public String generateText(String prompt) {
        return generateText(null, prompt);
    }

    @Override
    public String generateText(String systemInstruction, String userPrompt) {
        if (!isConfigured()) {
            throw new IllegalStateException("Google Gemini API is not configured. Please set the GEMINI_API_KEY environment variable.");
        }

        String url = String.format("%s/models/%s:generateContent?key=%s",
                geminiConfig.getBaseUrl().replaceAll("/+$", ""),
                geminiConfig.getModel(),
                geminiConfig.getApiKey().trim()
        );

        Map<String, Object> requestBody = new HashMap<>();

        // Add optional system instruction if provided
        if (systemInstruction != null && !systemInstruction.trim().isEmpty()) {
            Map<String, Object> systemPart = Map.of("text", systemInstruction.trim());
            requestBody.put("systemInstruction", Map.of("parts", List.of(systemPart)));
        }

        // Add user content
        Map<String, Object> userPart = Map.of("text", userPrompt != null ? userPrompt.trim() : "");
        Map<String, Object> contentItem = Map.of(
                "role", "user",
                "parts", List.of(userPart)
        );
        requestBody.put("contents", List.of(contentItem));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            logger.info("Calling Google Gemini API using model: {}", geminiConfig.getModel());
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return extractTextFromResponse(response.getBody());
            } else {
                throw new RuntimeException("Gemini API returned unexpected status code: " + response.getStatusCode());
            }
        } catch (HttpStatusCodeException e) {
            String errorBody = e.getResponseBodyAsString();
            logger.error("Gemini API HTTP Error {}: {}", e.getStatusCode(), errorBody);
            throw new RuntimeException("Gemini API request failed with status " + e.getStatusCode() + ": " + sanitizeErrorMessage(errorBody));
        } catch (Exception e) {
            logger.error("Failed to call Gemini API: {}", e.getMessage());
            throw new RuntimeException("Error communicating with Gemini LLM service: " + e.getMessage(), e);
        }
    }

    public String generateWithHistory(String systemInstruction, List<TutorMessageDto> history) {
        if (!isConfigured()) {
            throw new IllegalStateException("Google Gemini API is not configured. Please set the GEMINI_API_KEY environment variable.");
        }

        String url = String.format("%s/models/%s:generateContent?key=%s",
                geminiConfig.getBaseUrl().replaceAll("/+$", ""),
                geminiConfig.getModel(),
                geminiConfig.getApiKey().trim()
        );

        Map<String, Object> requestBody = new HashMap<>();

        if (systemInstruction != null && !systemInstruction.trim().isEmpty()) {
            Map<String, Object> systemPart = Map.of("text", systemInstruction.trim());
            requestBody.put("systemInstruction", Map.of("parts", List.of(systemPart)));
        }

        List<Map<String, Object>> contents = new ArrayList<>();
        if (history != null) {
            for (TutorMessageDto msg : history) {
                if (msg == null || msg.getContent() == null) continue;
                String role = "model".equalsIgnoreCase(msg.getRole()) ? "model" : "user";
                Map<String, Object> part = Map.of("text", msg.getContent());
                contents.add(Map.of(
                        "role", role,
                        "parts", List.of(part)
                ));
            }
        }
        if (contents.isEmpty()) {
            contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", "Hello"))));
        }
        requestBody.put("contents", contents);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            logger.info("Calling Google Gemini API (multi-turn) with {} messages using model: {}",
                    contents.size(), geminiConfig.getModel());
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return extractTextFromResponse(response.getBody());
            } else {
                throw new RuntimeException("Gemini API returned unexpected status code: " + response.getStatusCode());
            }
        } catch (HttpStatusCodeException e) {
            String errorBody = e.getResponseBodyAsString();
            logger.error("Gemini API HTTP Error {}: {}", e.getStatusCode(), errorBody);
            throw new RuntimeException("Gemini API request failed with status " + e.getStatusCode() + ": " + sanitizeErrorMessage(errorBody));
        } catch (Exception e) {
            logger.error("Failed to call Gemini API (multi-turn): {}", e.getMessage());
            throw new RuntimeException("Error communicating with Gemini LLM service: " + e.getMessage(), e);
        }
    }

    /**
     * Multimodal Gemini call with inline image or PDF (base64) for automated certificate verification.
     */
    public String generateWithInlineMedia(String systemInstruction, String userPrompt, String mimeType, String base64Data) {
        if (!isConfigured()) {
            throw new IllegalStateException("Google Gemini API is not configured. Please set the GEMINI_API_KEY environment variable.");
        }

        String cleanBase64 = base64Data != null ? base64Data.trim() : "";
        int commaIdx = cleanBase64.indexOf(',');
        if (commaIdx != -1) {
            cleanBase64 = cleanBase64.substring(commaIdx + 1).trim();
        }
        String safeMime = (mimeType != null && !mimeType.isBlank()) ? mimeType.trim() : "image/jpeg";

        String url = String.format("%s/models/%s:generateContent?key=%s",
                geminiConfig.getBaseUrl().replaceAll("/+$", ""),
                geminiConfig.getModel(),
                geminiConfig.getApiKey().trim()
        );

        Map<String, Object> requestBody = new HashMap<>();
        if (systemInstruction != null && !systemInstruction.trim().isEmpty()) {
            requestBody.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction.trim()))));
        }

        List<Map<String, Object>> parts = new ArrayList<>();
        parts.add(Map.of("text", userPrompt != null ? userPrompt.trim() : ""));
        parts.add(Map.of("inlineData", Map.of("mimeType", safeMime, "data", cleanBase64)));

        requestBody.put("contents", List.of(Map.of("role", "user", "parts", parts)));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            logger.info("Calling Google Gemini Vision API (mimeType={}) using model: {}", safeMime, geminiConfig.getModel());
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return extractTextFromResponse(response.getBody());
            }
            throw new RuntimeException("Gemini Vision API returned unexpected status: " + response.getStatusCode());
        } catch (HttpStatusCodeException e) {
            String errorBody = e.getResponseBodyAsString();
            logger.error("Gemini Vision HTTP Error {}: {}", e.getStatusCode(), errorBody);
            throw new RuntimeException("Gemini Vision request failed: " + sanitizeErrorMessage(errorBody));
        } catch (Exception e) {
            logger.error("Failed to call Gemini Vision API: {}", e.getMessage());
            throw new RuntimeException("Error communicating with Gemini Vision service: " + e.getMessage(), e);
        }
    }

    public Map<String, Object> testConnection() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("provider", "Google Gemini");
        result.put("model", geminiConfig.getModel());
        result.put("configured", isConfigured());
        result.put("maskedApiKey", geminiConfig.getMaskedApiKey());

        if (!isConfigured()) {
            result.put("status", "NOT_CONFIGURED");
            result.put("message", "GEMINI_API_KEY environment variable is missing or empty.");
            return result;
        }

        try {
            long startTime = System.currentTimeMillis();
            String response = generateText("Respond with exactly the single word 'CONNECTED'.");
            long duration = System.currentTimeMillis() - startTime;

            result.put("status", "CONNECTED");
            result.put("latencyMs", duration);
            result.put("sampleResponse", response.trim());
            result.put("message", "Successfully verified live connection to Google Gemini API!");
        } catch (Exception e) {
            result.put("status", "ERROR");
            result.put("message", "Failed to connect to Gemini API: " + e.getMessage());
        }

        return result;
    }

    private String extractTextFromResponse(String responseJson) {
        try {
            JsonNode root = objectMapper.readTree(responseJson);
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && !candidates.isEmpty()) {
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray() && !parts.isEmpty()) {
                    StringBuilder sb = new StringBuilder();
                    for (JsonNode part : parts) {
                        JsonNode textNode = part.path("text");
                        if (!textNode.isMissingNode()) {
                            sb.append(textNode.asText());
                        }
                    }
                    return sb.toString();
                }
            }
            return "";
        } catch (Exception e) {
            logger.warn("Failed to parse Gemini response JSON: {}", e.getMessage());
            return responseJson;
        }
    }

    private String sanitizeErrorMessage(String rawError) {
        if (rawError == null) return "Unknown error";
        // Ensure sensitive tokens are stripped if present in error message
        if (geminiConfig.getApiKey() != null && !geminiConfig.getApiKey().isEmpty()) {
            return rawError.replace(geminiConfig.getApiKey(), "[PROTECTED_API_KEY]");
        }
        return rawError;
    }
}
