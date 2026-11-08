package com.beyondlimits.repository;

import com.beyondlimits.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, String> {
    List<Question> findByQuizIdOrderByOrderIndexAsc(String quizId);
}
