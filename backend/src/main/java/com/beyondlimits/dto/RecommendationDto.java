package com.beyondlimits.dto;

public class RecommendationDto {
    private String id;
    private String title;
    private String description;
    private String type; // 'review' | 'advance' | 'practice' | 'explore'
    private String reason;
    private String targetUrl;
    private String topic;

    public RecommendationDto() {}

    public RecommendationDto(String id, String title, String description, String type, String reason, String targetUrl, String topic) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.type = type;
        this.reason = reason;
        this.targetUrl = targetUrl;
        this.topic = topic;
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

    public String getTargetUrl() { return targetUrl; }
    public void setTargetUrl(String targetUrl) { this.targetUrl = targetUrl; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
}
