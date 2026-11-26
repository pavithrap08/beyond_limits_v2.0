package com.beyondlimits.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GeminiConfig {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-3.5-flash-lite}")
    private String model;

    @Value("${gemini.api.base-url:https://generativelanguage.googleapis.com/v1beta}")
    private String baseUrl;

    public boolean isConfigured() {
        return apiKey != null && !apiKey.trim().isEmpty();
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    /**
     * Returns a safely masked version of the key for diagnostics, e.g. "AQ.Ab8...QBA"
     * Never exposes the full raw key.
     */
    public String getMaskedApiKey() {
        if (!isConfigured()) {
            return "NOT_CONFIGURED";
        }
        String clean = apiKey.trim();
        if (clean.length() <= 8) {
            return "********";
        }
        return clean.substring(0, 6) + "..." + clean.substring(clean.length() - 4);
    }
}
