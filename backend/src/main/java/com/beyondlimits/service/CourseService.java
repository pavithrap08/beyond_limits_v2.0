package com.beyondlimits.service;

import com.beyondlimits.model.Course;
import com.beyondlimits.model.Lesson;
import com.beyondlimits.repository.CourseRepository;
import com.beyondlimits.repository.LessonRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;

    public CourseService(CourseRepository courseRepository, LessonRepository lessonRepository) {
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
    }

    public List<Course> getAllCourses(String subject, String level, String search) {
        String cleanSubject = (subject != null && !subject.isBlank() && !subject.equalsIgnoreCase("all")) ? subject.trim() : null;
        String cleanLevel = (level != null && !level.isBlank() && !level.equalsIgnoreCase("all")) ? level.trim() : null;
        String cleanSearch = (search != null && !search.isBlank()) ? search.trim() : null;

        return courseRepository.searchCourses(cleanSubject, cleanLevel, cleanSearch);
    }

    public Optional<Course> getCourseById(String id) {
        return courseRepository.findById(id);
    }

    public List<Lesson> getLessonsByCourse(String courseId) {
        return lessonRepository.findByCourseIdOrderByOrderIndexAsc(courseId);
    }

    public Optional<Lesson> getLessonById(String id) {
        return lessonRepository.findById(id);
    }
}
