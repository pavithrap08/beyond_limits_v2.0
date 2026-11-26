package com.beyondlimits.service;

import com.beyondlimits.dto.ai.*;
import com.beyondlimits.service.llm.GeminiLlmService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AiTutorService {

    private static final Logger logger = LoggerFactory.getLogger(AiTutorService.class);
    private final GeminiLlmService geminiLlmService;
    private final ObjectMapper objectMapper;

    public AiTutorService(GeminiLlmService geminiLlmService, ObjectMapper objectMapper) {
        this.geminiLlmService = geminiLlmService;
        this.objectMapper = objectMapper;
    }

    public TutorChatResponse chat(TutorChatRequest request) {
        String systemPrompt = buildSystemPrompt(request);
        boolean isQuizRequest = "QUIZ".equalsIgnoreCase(request.getActionType());

        // Build the conversation history to pass to Gemini
        List<TutorMessageDto> history = new ArrayList<>();
        if (request.getConversationHistory() != null) {
            int start = Math.max(0, request.getConversationHistory().size() - 10);
            history.addAll(request.getConversationHistory().subList(start, request.getConversationHistory().size()));
        }

        // Apply action type modifications
        String finalUserMessage = applyActionPrefix(request.getUserMessage(), request.getActionType());
        if (isQuizRequest) {
            String topic = (request.getLessonTitle() != null && !request.getLessonTitle().isBlank())
                    ? request.getLessonTitle()
                    : request.getUserMessage();
            finalUserMessage = buildQuizPrompt(topic);
        }

        history.add(new TutorMessageDto("user", finalUserMessage));

        try {
            String rawResponse = geminiLlmService.generateWithHistory(systemPrompt, history);

            if (isQuizRequest) {
                return parseQuizResponse(rawResponse);
            }

            TutorChatResponse response = new TutorChatResponse();
            response.setAiMessage(rawResponse);
            response.setQuiz(false);
            return response;
        } catch (Exception e) {
            logger.error("AiTutorService error: {}", e.getMessage(), e);
            throw new RuntimeException("AI Tutor service error: " + e.getMessage(), e);
        }
    }

    private String buildSystemPrompt(TutorChatRequest request) {
        StringBuilder sb = new StringBuilder();

        sb.append("""
                You are the kindest, warmest, and most motivating AI Tutor ever, and you ALWAYS affectionately call the student "Champ".

                CORE PERSONALITY & TONE RULES:
                1. Always address the student as "Champ" with genuine enthusiasm and heart (e.g., "Hey Champ!", "You've got this, Champ!", "Proud of your curiosity, Champ!").
                2. Be the most uplifting, supportive, and kind mentor they have ever spoken with. Celebrate their effort and make them feel brilliant and capable.
                3. STRICTLY NO OVER-EXPLAINING AND NO OVER-YAPPING:
                   - Keep every response SHORT, crisp, and directly to the point (maximum 2 to 3 concise, punchy paragraphs or brief bullet points).
                   - Deliver the key explanation immediately. Zero fluff, zero repetitive disclaimers, zero filler walls of text.
                   - Cut straight to the essence with maximum clarity and warmth.
                4. NEVER shame or critique confusion or mistakes. Every question is a big win.
                5. Use clean Markdown (bold keywords, small clean bullet points) so it is effortless to scan.
                """);

        // Lesson context if provided
        if (request.getLessonTitle() != null && !request.getLessonTitle().isBlank()) {
            sb.append("\nThe student is studying: \"").append(request.getLessonTitle().trim()).append("\". Answer directly about this topic.\n");
        }
        if (request.getLessonContent() != null && !request.getLessonContent().isBlank()) {
            String content = request.getLessonContent().trim();
            if (content.length() > 600) {
                content = content.substring(0, 600) + "...";
            }
            sb.append("Lesson context: ").append(content).append("\n\n");
        }

        // Mode adjustments while strictly adhering to no-yapping
        String mode = request.getLearningMode() != null ? request.getLearningMode().toUpperCase() : "EASY";
        switch (mode) {
            case "BEGINNER" -> sb.append("""
                    Mode: Explain Like I'm 5 (ELI5).
                    - Use a single, super clear everyday analogy and ultra-simple words.
                    - Keep it short, sweet, and fun! Max 2 short paragraphs.""");
            case "INTERMEDIATE" -> sb.append("""
                    Mode: Intermediate.
                    - Give the clean, direct concept and the 'why' behind it with one crisp example.
                    - Concise and insightful, no filler.""");
            case "ADVANCED" -> sb.append("""
                    Mode: Advanced.
                    - Give the sharp, technically precise answer and core mechanism in 2 concise paragraphs.
                    - High signal, zero fluff.""");
            default -> sb.append("""
                    Mode: Easy & Clear.
                    - Simple words, one clear example, short and directly answers the question.""");
        }

        return sb.toString();
    }

    private String applyActionPrefix(String message, String actionType) {
        if (actionType == null || message == null) return message;
        return switch (actionType.toUpperCase()) {
            case "SIMPLIFY" -> "Please explain this in even simpler words, keep it very short and punchy, Champ-style: " + message;
            case "EXAMPLE" -> "Give me one vivid, real-world everyday example, short and sweet: " + message;
            case "STEP_BY_STEP" -> "Break this down into 3-4 quick, numbered steps with zero fluff: " + message;
            case "SUMMARIZE" -> "Give me a quick 3-bullet summary, no over-explaining: " + message;
            case "HINT" -> "Give me a clever, gentle clue in 1-2 sentences without giving away the full answer: " + message;
            default -> message;
        };
    }

    private String buildQuizPrompt(String topic) {
        return "Generate exactly 5 multiple-choice quiz questions about: " + topic + "\n\n" +
                "CRITICAL: Return ONLY a raw JSON array of 5 questions. No markdown, no ```json formatting, no preamble, no commentary.\n" +
                "Each object in the array MUST adhere to this exact schema:\n" +
                "[\n" +
                "  {\n" +
                "    \"question\": \"Question text here?\",\n" +
                "    \"options\": [\"Option 1\", \"Option 2\", \"Option 3\", \"Option 4\"],\n" +
                "    \"correctOptionIndex\": 0,\n" +
                "    \"explanation\": \"Clear, encouraging explanation of why this answer is correct.\"\n" +
                "  }\n" +
                "]\n" +
                "Rules:\n" +
                "- correctOptionIndex must be an integer from 0 to 3.\n" +
                "- options array must contain exactly 4 choices.\n" +
                "- Return valid parsable JSON.";
    }

    private TutorChatResponse parseQuizResponse(String rawResponse) {
        String cleaned = rawResponse.trim();
        // Remove markdown code fences if present
        if (cleaned.startsWith("```")) {
            int firstNewline = cleaned.indexOf('\n');
            int lastFence = cleaned.lastIndexOf("```");
            if (firstNewline != -1 && lastFence > firstNewline) {
                cleaned = cleaned.substring(firstNewline + 1, lastFence).trim();
            }
        }
        int start = cleaned.indexOf('[');
        int end = cleaned.lastIndexOf(']');
        if (start != -1 && end != -1 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }

        try {
            List<QuizQuestionDto> questions = objectMapper.readValue(cleaned, new TypeReference<List<QuizQuestionDto>>() {});
            TutorChatResponse response = new TutorChatResponse();
            response.setAiMessage("I've prepared a 5-question practice quiz for you! Test your understanding below: 🎯");
            response.setQuiz(true);
            response.setQuizQuestions(questions);
            return response;
        } catch (Exception e) {
            logger.warn("Could not parse quiz JSON from LLM: {}", e.getMessage());
            TutorChatResponse response = new TutorChatResponse();
            response.setAiMessage(rawResponse);
            response.setQuiz(false);
            return response;
        }
    }
}
