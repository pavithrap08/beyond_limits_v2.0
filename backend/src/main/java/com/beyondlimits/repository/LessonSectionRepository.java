package com.beyondlimits.repository;

import com.beyondlimits.model.LessonSection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonSectionRepository extends JpaRepository<LessonSection, Long> {
    List<LessonSection> findByLessonIdOrderByOrderIndexAsc(String lessonId);
}
