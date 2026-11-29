package com.beyondlimits.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "peer_posts")
public class PeerPost {

    @Id
    private String id;

    @Column(nullable = false)
    private String author;

    private String avatar;

    private String badge;

    @Column(nullable = false)
    private String topic; // 'stress' | 'overwhelmed' | 'wins' | 'daily'

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(name = "time_label")
    private String timeLabel;

    @Column(name = "hug_count")
    private int hugCount;

    @Column(name = "hear_count")
    private int hearCount;

    @Column(name = "cheer_count")
    private int cheerCount;

    @Column(name = "proud_count")
    private int proudCount;

    @Column(name = "replies_json", columnDefinition = "LONGTEXT")
    private String repliesJson = "[]";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public PeerPost() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public String getTimeLabel() { return timeLabel; }
    public void setTimeLabel(String timeLabel) { this.timeLabel = timeLabel; }

    public int getHugCount() { return hugCount; }
    public void setHugCount(int hugCount) { this.hugCount = hugCount; }

    public int getHearCount() { return hearCount; }
    public void setHearCount(int hearCount) { this.hearCount = hearCount; }

    public int getCheerCount() { return cheerCount; }
    public void setCheerCount(int cheerCount) { this.cheerCount = cheerCount; }

    public int getProudCount() { return proudCount; }
    public void setProudCount(int proudCount) { this.proudCount = proudCount; }

    public String getRepliesJson() { return repliesJson; }
    public void setRepliesJson(String repliesJson) { this.repliesJson = repliesJson; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
