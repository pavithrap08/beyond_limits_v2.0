package com.beyondlimits.repository;

import com.beyondlimits.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, String> {
    Optional<Quiz> findByCourseId(String courseId);
}
