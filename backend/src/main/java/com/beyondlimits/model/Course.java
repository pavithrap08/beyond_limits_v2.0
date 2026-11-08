package com.beyondlimits.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String subject; // 'math' | 'science' | 'digital' | 'life-skills' | 'arts'

    @Column(nullable = false)
    private String level; // 'beginner' | 'intermediate' | 'advanced'

    @Column(name = "duration_minutes")
    private int durationMinutes;

    private String icon;

    private String tags; // comma-separated

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    private List<Lesson> lessons = new ArrayList<>();

    public Course() {}

    public Course(String id, String title, String description, String subject, String level, int durationMinutes, String icon, String tags) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.subject = subject;
        this.level = level;
        this.durationMinutes = durationMinutes;
        this.icon = icon;
        this.tags = tags;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public List<Lesson> getLessons() { return lessons; }
    public void setLessons(List<Lesson> lessons) { this.lessons = lessons; }
}
