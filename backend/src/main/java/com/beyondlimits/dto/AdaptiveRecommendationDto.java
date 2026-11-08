package com.beyondlimits.dto;

import java.util.ArrayList;
import java.util.List;

public class AdaptiveRecommendationDto {
    private String id;
    private String title;
    private String description;
    private String type; // 'review' | 'advance' | 'practice' | 'explore'
    private String reason;
    private String difficulty; // 'beginner' | 'intermediate' | 'advanced'
    private String targetUrl;
    private String topic;
    private String actionLabel;
    private boolean dismissed = false;

    public AdaptiveRecommendationDto() {}

    public AdaptiveRecommendationDto(String id, String title, String description, String type,
                                   String reason, String difficulty, String targetUrl, String topic, String actionLabel) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.type = type;
        this.reason = reason;
        this.difficulty = difficulty;
        this.targetUrl = targetUrl;
        this.topic = topic;
        this.actionLabel = actionLabel;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getTargetUrl() { return targetUrl; }
    public void setTargetUrl(String targetUrl) { this.targetUrl = targetUrl; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getActionLabel() { return actionLabel; }
    public void setActionLabel(String actionLabel) { this.actionLabel = actionLabel; }

    public boolean isDismissed() { return dismissed; }
    public void setDismissed(boolean dismissed) { this.dismissed = dismissed; }
}
