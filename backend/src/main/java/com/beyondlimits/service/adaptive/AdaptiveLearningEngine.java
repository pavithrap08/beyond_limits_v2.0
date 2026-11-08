package com.beyondlimits.service.adaptive;

import com.beyondlimits.dto.AdaptiveProfileDto;

public interface AdaptiveLearningEngine {
    AdaptiveProfileDto generateAdaptiveProfile(Long userId);
    void dismissRecommendation(Long userId, String recommendationId);
    String getEngineType();
}
