package com.beyondlimits.service;

import com.beyondlimits.dto.RecommendationDto;
import com.beyondlimits.model.Course;
import com.beyondlimits.model.Lesson;
import com.beyondlimits.model.QuizAttempt;
import com.beyondlimits.repository.CourseRepository;
import com.beyondlimits.repository.LessonProgressRepository;
import com.beyondlimits.repository.LessonRepository;
import com.beyondlimits.repository.QuizAttemptRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class RecommendationService {

    private final QuizAttemptRepository quizAttemptRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;

    public RecommendationService(QuizAttemptRepository quizAttemptRepository,
                                 LessonProgressRepository lessonProgressRepository,
                                 CourseRepository courseRepository,
                                 LessonRepository lessonRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
    }

    public List<RecommendationDto> getRecommendationsForUser(Long userId) {
        List<RecommendationDto> recommendations = new ArrayList<>();
        List<QuizAttempt> attempts = quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId);

        // Check for recent failed quiz (Needs Review)
        Optional<QuizAttempt> recentFailed = attempts.stream()
                .filter(a -> !a.isPassed())
                .findFirst();

        if (recentFailed.isPresent()) {
            QuizAttempt failed = recentFailed.get();
            recommendations.add(new RecommendationDto(
                    "rec-review-" + failed.getQuizId(),
                    "Review Quiz Topics",
                    "Strengthen your understanding of key concepts before attempting the quiz again.",
                    "review",
                    "Based on quiz score of " + failed.getScore() + "% (passing is 70%)",
                    "/student/quiz/" + failed.getQuizId(),
                    "Quiz Review"
            ));
        }

        // Check for high scoring quiz (Ready to Advance)
        Optional<QuizAttempt> recentPassed = attempts.stream()
                .filter(QuizAttempt::isPassed)
                .findFirst();

        if (recentPassed.isPresent()) {
            recommendations.add(new RecommendationDto(
                    "rec-advance",
                    "Explore Next Chapter",
                    "Great work mastering foundational concepts. Take on more advanced lessons.",
                    "advance",
                    "High quiz accuracy demonstrates strong comprehension",
                    "/student/learn",
                    "Continuous Progress"
            ));
        }

        // Default foundational recommendations
        if (recommendations.isEmpty()) {
            recommendations.add(new RecommendationDto(
                    "rec-start-algebra",
                    "Master Variables & Equations",
                    "Build confidence with step-by-step interactive algebra lessons.",
                    "practice",
                    "Foundational math module recommended for all new learners",
                    "/student/lesson/lesson-alg-1",
                    "Algebra Fundamentals"
            ));

            recommendations.add(new RecommendationDto(
                    "rec-explore-solar",
                    "Journey Through the Solar System",
                    "Discover the planets and wonders of space with rich audio-enabled descriptions.",
                    "explore",
                    "Popular science module with multimodal learning tools",
                    "/student/lesson/lesson-space-1",
                    "Planetary Science"
            ));
        }

        return recommendations;
    }
}
