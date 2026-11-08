package com.beyondlimits.dto;

public class LearningPathStepDto {
    private int stepNumber;
    private String id;
    private String title;
    private String description;
    private String type; // 'lesson' | 'review' | 'quiz' | 'challenge'
    private String status; // 'completed' | 'in_progress' | 'upcoming'
    private String targetUrl;
    private String estimatedDuration;
    private String rationale;

    public LearningPathStepDto() {}

    public LearningPathStepDto(int stepNumber, String id, String title, String description,
                               String type, String status, String targetUrl, String estimatedDuration, String rationale) {
        this.stepNumber = stepNumber;
        this.id = id;
        this.title = title;
        this.description = description;
        this.type = type;
        this.status = status;
        this.targetUrl = targetUrl;
        this.estimatedDuration = estimatedDuration;
        this.rationale = rationale;
    }

    public int getStepNumber() { return stepNumber; }
    public void setStepNumber(int stepNumber) { this.stepNumber = stepNumber; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTargetUrl() { return targetUrl; }
    public void setTargetUrl(String targetUrl) { this.targetUrl = targetUrl; }

    public String getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(String estimatedDuration) { this.estimatedDuration = estimatedDuration; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }
}
