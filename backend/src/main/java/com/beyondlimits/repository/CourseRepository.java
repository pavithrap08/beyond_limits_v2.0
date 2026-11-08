package com.beyondlimits.repository;

import com.beyondlimits.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {
    List<Course> findBySubject(String subject);
    List<Course> findByLevel(String level);

    @Query("SELECT c FROM Course c WHERE " +
           "(:subject IS NULL OR c.subject = :subject) AND " +
           "(:level IS NULL OR c.level = :level) AND " +
           "(:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<Course> searchCourses(@Param("subject") String subject,
                               @Param("level") String level,
                               @Param("search") String search);
}
