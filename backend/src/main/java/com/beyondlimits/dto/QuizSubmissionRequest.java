package com.beyondlimits.dto;

import java.util.HashMap;
import java.util.Map;

public class QuizSubmissionRequest {

    // Map of questionId -> selectedOptionId
    private Map<String, String> answers = new HashMap<>();

    public QuizSubmissionRequest() {}

    public QuizSubmissionRequest(Map<String, String> answers) {
        this.answers = answers;
    }

    public Map<String, String> getAnswers() { return answers; }
    public void setAnswers(Map<String, String> answers) { this.answers = answers; }
}
