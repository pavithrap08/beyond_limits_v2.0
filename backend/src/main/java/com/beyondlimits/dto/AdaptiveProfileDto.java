package com.beyondlimits.dto;

import java.util.ArrayList;
import java.util.List;

public class AdaptiveProfileDto {
    private String studentName;
    private String suggestedDifficulty; // 'beginner' | 'intermediate' | 'advanced'
    private int overallMasteryPercentage;
    private String engineType; // e.g. "Rule-Based Adaptive Engine v1.0"
    private String engineExplanation;
    private String nextRecommendedLessonId;
    private String nextRecommendedLessonTitle;
    private String nextRecommendedTargetUrl;

    private List<TopicPracticeDto> topicsToPractise = new ArrayList<>();
    private List<LearningPathStepDto> personalizedPath = new ArrayList<>();
    private List<AdaptiveRecommendationDto> recommendations = new ArrayList<>();

    public AdaptiveProfileDto() {}

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getSuggestedDifficulty() { return suggestedDifficulty; }
    public void setSuggestedDifficulty(String suggestedDifficulty) { this.suggestedDifficulty = suggestedDifficulty; }

    public int getOverallMasteryPercentage() { return overallMasteryPercentage; }
    public void setOverallMasteryPercentage(int overallMasteryPercentage) { this.overallMasteryPercentage = overallMasteryPercentage; }

    public String getEngineType() { return engineType; }
    public void setEngineType(String engineType) { this.engineType = engineType; }

    public String getEngineExplanation() { return engineExplanation; }
    public void setEngineExplanation(String engineExplanation) { this.engineExplanation = engineExplanation; }

    public String getNextRecommendedLessonId() { return nextRecommendedLessonId; }
    public void setNextRecommendedLessonId(String nextRecommendedLessonId) { this.nextRecommendedLessonId = nextRecommendedLessonId; }

    public String getNextRecommendedLessonTitle() { return nextRecommendedLessonTitle; }
    public void setNextRecommendedLessonTitle(String nextRecommendedLessonTitle) { this.nextRecommendedLessonTitle = nextRecommendedLessonTitle; }

    public String getNextRecommendedTargetUrl() { return nextRecommendedTargetUrl; }
    public void setNextRecommendedTargetUrl(String nextRecommendedTargetUrl) { this.nextRecommendedTargetUrl = nextRecommendedTargetUrl; }

    public List<TopicPracticeDto> getTopicsToPractise() { return topicsToPractise; }
    public void setTopicsToPractise(List<TopicPracticeDto> topicsToPractise) { this.topicsToPractise = topicsToPractise; }

    public List<LearningPathStepDto> getPersonalizedPath() { return personalizedPath; }
    public void setPersonalizedPath(List<LearningPathStepDto> personalizedPath) { this.personalizedPath = personalizedPath; }

    public List<AdaptiveRecommendationDto> getRecommendations() { return recommendations; }
    public void setRecommendations(List<AdaptiveRecommendationDto> recommendations) { this.recommendations = recommendations; }
}
