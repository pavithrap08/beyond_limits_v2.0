package com.beyondlimits.dto;

import java.util.HashMap;
import java.util.Map;

public class QuizResultDto {
    private String quizId;
    private int score;
    private int totalQuestions;
    private int percentage;
    private boolean passed;
    private Map<String, QuestionFeedback> questionFeedback = new HashMap<>();
    private RecommendationDto recommendation;

    public static class QuestionFeedback {
        private String questionId;
        private String selectedOptionId;
        private String correctOptionId;
        private boolean isCorrect;
        private String explanation;

        public QuestionFeedback() {}

        public QuestionFeedback(String questionId, String selectedOptionId, String correctOptionId, boolean isCorrect, String explanation) {
            this.questionId = questionId;
            this.selectedOptionId = selectedOptionId;
            this.correctOptionId = correctOptionId;
            this.isCorrect = isCorrect;
            this.explanation = explanation;
        }

        public String getQuestionId() { return questionId; }
        public void setQuestionId(String questionId) { this.questionId = questionId; }

        public String getSelectedOptionId() { return selectedOptionId; }
        public void setSelectedOptionId(String selectedOptionId) { this.selectedOptionId = selectedOptionId; }

        public String getCorrectOptionId() { return correctOptionId; }
        public void setCorrectOptionId(String correctOptionId) { this.correctOptionId = correctOptionId; }

        public boolean isCorrect() { return isCorrect; }
        public void setCorrect(boolean correct) { isCorrect = correct; }

        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
    }

    public QuizResultDto() {}

    public String getQuizId() { return quizId; }
    public void setQuizId(String quizId) { this.quizId = quizId; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }

    public int getPercentage() { return percentage; }
    public void setPercentage(int percentage) { this.percentage = percentage; }

    public boolean isPassed() { return passed; }
    public void setPassed(boolean passed) { this.passed = passed; }

    public Map<String, QuestionFeedback> getQuestionFeedback() { return questionFeedback; }
    public void setQuestionFeedback(Map<String, QuestionFeedback> questionFeedback) { this.questionFeedback = questionFeedback; }

    public RecommendationDto getRecommendation() { return recommendation; }
    public void setRecommendation(RecommendationDto recommendation) { this.recommendation = recommendation; }
}
