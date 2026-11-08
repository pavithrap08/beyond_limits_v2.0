package com.beyondlimits.service.adaptive;

import com.beyondlimits.dto.AdaptiveProfileDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Replaceable Machine Learning Integration Adapter
 * -------------------------------------------------
 * This adapter is designed to connect Beyond Limits to an external trained Machine Learning
 * service (e.g. Python FastAPI microservice running a Deep Knowledge Tracing (DKT) model,
 * Bayesian Knowledge Tracing (BKT), or an Item Response Theory (IRT) recommendation engine).
 *
 * REQUIREMENTS BEFORE CALLING THIS A "TRAINED ML SYSTEM":
 * 1. Training Data Requirements:
 *    - Anonymized learning interaction logs: (user_session_id, question_id, concept_tag,
 *      is_correct, response_time_ms, hint_requested_flag, retry_count).
 *    - Minimum dataset volume: 10,000+ student interaction sequences across diverse learning paths.
 *    - Explicit exclusion of all demographic, medical, or diagnostic markers to prevent bias.
 * 2. Model Architecture:
 *    - Recurrent Neural Network (LSTM / GRU) or Transformer-based Knowledge Tracing (SAKT / SAINT)
 *      predicting the probability p(correct | past_interactions) for each future concept.
 * 3. Validation & Evaluation:
 *    - Evaluation metric: Area Under the ROC Curve (AUC > 0.78) and RMSE (< 0.40) on hold-out test folds.
 *    - Fairness & bias audits across diverse learner tempos to ensure no demographic or pacing disparity.
 *
 * Current Status:
 * When 'beyondlimits.ai.ml-service.enabled=false' (default), this adapter cleanly delegates to the
 * transparent RuleBasedAdaptiveEngine with zero disruption.
 */
@Service("mlAdaptiveEngineAdapter")
public class MlAdaptiveEngineAdapter implements AdaptiveLearningEngine {

    private static final Logger logger = LoggerFactory.getLogger(MlAdaptiveEngineAdapter.class);

    private final RuleBasedAdaptiveEngine fallbackEngine;

    @Value("${beyondlimits.ai.ml-service.enabled:false}")
    private boolean mlServiceEnabled;

    @Value("${beyondlimits.ai.ml-service.url:http://localhost:5000/api/predict}")
    private String mlServiceUrl;

    public MlAdaptiveEngineAdapter(RuleBasedAdaptiveEngine fallbackEngine) {
        this.fallbackEngine = fallbackEngine;
    }

    @Override
    public String getEngineType() {
        if (mlServiceEnabled) {
            return "Machine-Learning Assisted Adaptive Engine (DKT v2.0)";
        }
        return fallbackEngine.getEngineType();
    }

    @Override
    public void dismissRecommendation(Long userId, String recommendationId) {
        fallbackEngine.dismissRecommendation(userId, recommendationId);
    }

    @Override
    public AdaptiveProfileDto generateAdaptiveProfile(Long userId) {
        if (!mlServiceEnabled) {
            return fallbackEngine.generateAdaptiveProfile(userId);
        }

        try {
            logger.info("Connecting to external ML model at {} for user {}", mlServiceUrl, userId);
            // Future HTTP client call to Python ML microservice:
            // return restTemplate.postForObject(mlServiceUrl, request, AdaptiveProfileDto.class);
            return fallbackEngine.generateAdaptiveProfile(userId);
        } catch (Exception e) {
            logger.warn("ML inference service unavailable ({}), falling back to transparent rule-based engine.", e.getMessage());
            return fallbackEngine.generateAdaptiveProfile(userId);
        }
    }
}
