package com.beyondlimits.controller;

import com.beyondlimits.dto.ai.TutorChatRequest;
import com.beyondlimits.dto.ai.TutorChatResponse;
import com.beyondlimits.service.AiTutorService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai/tutor")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class AiTutorController {

    private static final Logger logger = LoggerFactory.getLogger(AiTutorController.class);
    private final AiTutorService aiTutorService;

    public AiTutorController(AiTutorService aiTutorService) {
        this.aiTutorService = aiTutorService;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody TutorChatRequest request) {
        if (request.getUserMessage() == null || request.getUserMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "userMessage is required."));
        }

        if (request.getUserMessage().length() > 3000) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message is too long (maximum 3000 characters)."));
        }

        if (request.getLearningMode() == null || request.getLearningMode().trim().isEmpty()) {
            request.setLearningMode("EASY");
        }

        try {
            logger.info("AI Tutor chat request received. Mode: {}, Action: {}, HasLessonContext: {}",
                    request.getLearningMode(),
                    request.getActionType(),
                    request.getLessonTitle() != null);

            TutorChatResponse response = aiTutorService.chat(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error processing AI Tutor chat: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "error", "The AI Tutor is currently busy or unavailable. Please try again in a moment.",
                    "details", e.getMessage() != null ? e.getMessage() : "Unknown error"
            ));
        }
    }
}
