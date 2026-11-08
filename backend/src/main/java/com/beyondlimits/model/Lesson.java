package com.beyondlimits.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    private String id;

    @Column(name = "course_id", insertable = false, updatable = false)
    private String courseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    @JsonIgnore
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(name = "duration_minutes")
    private int durationMinutes;

    @Column(name = "order_index")
    private int orderIndex;

    @OneToMany(mappedBy = "lesson", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("orderIndex ASC")
    private List<LessonSection> sections = new ArrayList<>();

    public Lesson() {}

    public Lesson(String id, Course course, String title, int durationMinutes, int orderIndex) {
        this.id = id;
        this.course = course;
        this.courseId = course.getId();
        this.title = title;
        this.durationMinutes = durationMinutes;
        this.orderIndex = orderIndex;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCourseId() { return courseId != null ? courseId : (course != null ? course.getId() : null); }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public Course getCourse() { return course; }
    public void setCourse(Course course) {
        this.course = course;
        if (course != null) {
            this.courseId = course.getId();
        }
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }

    public int getOrderIndex() { return orderIndex; }
    public void setOrderIndex(int orderIndex) { this.orderIndex = orderIndex; }

    public List<LessonSection> getSections() { return sections; }
    public void setSections(List<LessonSection> sections) { this.sections = sections; }
}
