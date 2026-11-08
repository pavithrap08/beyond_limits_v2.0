package com.beyondlimits.controller;

import com.beyondlimits.dto.AdaptiveProfileDto;
import com.beyondlimits.dto.RecommendationDto;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.RecommendationService;
import com.beyondlimits.service.adaptive.AdaptiveLearningEngine;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;
    private final AdaptiveLearningEngine adaptiveLearningEngine;
    private final AuthService authService;

    public RecommendationController(RecommendationService recommendationService,
                                    @Qualifier("mlAdaptiveEngineAdapter") AdaptiveLearningEngine adaptiveLearningEngine,
                                    AuthService authService) {
        this.recommendationService = recommendationService;
        this.adaptiveLearningEngine = adaptiveLearningEngine;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<RecommendationDto>> getRecommendations() {
        User defaultUser = authService.getDefaultUser();
        return ResponseEntity.ok(recommendationService.getRecommendationsForUser(defaultUser.getId()));
    }

    @GetMapping("/adaptive")
    public ResponseEntity<AdaptiveProfileDto> getAdaptiveProfile() {
        User defaultUser = authService.getDefaultUser();
        AdaptiveProfileDto profile = adaptiveLearningEngine.generateAdaptiveProfile(defaultUser.getId());
        return ResponseEntity.ok(profile);
    }

    @PostMapping("/dismiss/{recommendationId}")
    public ResponseEntity<?> dismissRecommendation(@PathVariable String recommendationId) {
        User defaultUser = authService.getDefaultUser();
        adaptiveLearningEngine.dismissRecommendation(defaultUser.getId(), recommendationId);
        return ResponseEntity.ok(Map.of("message", "Recommendation dismissed successfully", "id", recommendationId));
    }
}
