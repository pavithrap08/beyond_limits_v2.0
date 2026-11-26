package com.beyondlimits.service.llm;

public interface LlmProvider {

    String getProviderName();

    boolean isConfigured();

    String generateText(String prompt);

    String generateText(String systemInstruction, String userPrompt);
}
