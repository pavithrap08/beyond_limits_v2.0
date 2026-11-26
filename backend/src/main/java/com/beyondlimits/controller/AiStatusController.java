package com.beyondlimits.controller;

import com.beyondlimits.config.GeminiConfig;
import com.beyondlimits.service.llm.GeminiLlmService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiStatusController {

    private final GeminiConfig geminiConfig;
    private final GeminiLlmService geminiLlmService;

    public AiStatusController(GeminiConfig geminiConfig, GeminiLlmService geminiLlmService) {
        this.geminiConfig = geminiConfig;
        this.geminiLlmService = geminiLlmService;
    }

    /**
     * Inspects AI provider configuration status without revealing any secrets.
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getAiStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("provider", "Google Gemini");
        status.put("model", geminiConfig.getModel());
        status.put("configured", geminiConfig.isConfigured());
        status.put("maskedApiKey", geminiConfig.getMaskedApiKey());
        status.put("status", geminiConfig.isConfigured() ? "CONFIGURED" : "PENDING_CONFIGURATION");
        return ResponseEntity.ok(status);
    }

    /**
     * Actively verifies the live connection to Google Gemini API using the configured key.
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyAiConnection() {
        Map<String, Object> testResult = geminiLlmService.testConnection();
        return ResponseEntity.ok(testResult);
    }
}
