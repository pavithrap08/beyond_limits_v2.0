package com.beyondlimits.service;

import com.beyondlimits.dto.QuizResultDto;
import com.beyondlimits.dto.QuizSubmissionRequest;
import com.beyondlimits.dto.RecommendationDto;
import com.beyondlimits.model.Question;
import com.beyondlimits.model.Quiz;
import com.beyondlimits.model.QuizAttempt;
import com.beyondlimits.model.UserAchievement;
import com.beyondlimits.repository.QuestionRepository;
import com.beyondlimits.repository.QuizAttemptRepository;
import com.beyondlimits.repository.QuizRepository;
import com.beyondlimits.repository.UserAchievementRepository;
import com.beyondlimits.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public QuizService(QuizRepository quizRepository,
                       QuestionRepository questionRepository,
                       QuizAttemptRepository quizAttemptRepository,
                       UserRepository userRepository,
                       UserAchievementRepository userAchievementRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.userAchievementRepository = userAchievementRepository;
    }

    public Optional<Quiz> getQuizById(String id) {
        return quizRepository.findById(id);
    }

    @Transactional
    public QuizResultDto submitQuiz(Long userId, String quizId, QuizSubmissionRequest request) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found with id: " + quizId));

        List<Question> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(quizId);
        int correctCount = 0;
        int totalQuestions = questions.size();
        Map<String, QuizResultDto.QuestionFeedback> feedbackMap = new HashMap<>();

        for (Question q : questions) {
            String chosenOptionId = request.getAnswers().get(q.getId());
            boolean isCorrect = q.getCorrectOptionId() != null && q.getCorrectOptionId().equals(chosenOptionId);
            if (isCorrect) {
                correctCount++;
            }

            feedbackMap.put(q.getId(), new QuizResultDto.QuestionFeedback(
                    q.getId(),
                    chosenOptionId,
                    q.getCorrectOptionId(),
                    isCorrect,
                    q.getExplanation()
            ));
        }

        int percentage = totalQuestions > 0 ? (int) Math.round(((double) correctCount / totalQuestions) * 100) : 0;
        boolean passed = percentage >= quiz.getPassingScore();

        String answersJson = "";
        try {
            answersJson = objectMapper.writeValueAsString(request.getAnswers());
        } catch (JsonProcessingException ignored) {}

        QuizAttempt attempt = new QuizAttempt(userId, quizId, percentage, totalQuestions, passed, answersJson);
        quizAttemptRepository.save(attempt);

        // Update user points
        userRepository.findById(userId).ifPresent(user -> {
            user.setTotalPoints(user.getTotalPoints() + (passed ? 50 : 20));
            userRepository.save(user);
        });

        // Award quiz champion achievement on pass
        if (passed && !userAchievementRepository.existsByUserIdAndAchievementId(userId, "quiz-whiz")) {
            userAchievementRepository.save(new UserAchievement(userId, "quiz-whiz"));
        }

        QuizResultDto result = new QuizResultDto();
        result.setQuizId(quizId);
        result.setScore(correctCount);
        result.setTotalQuestions(totalQuestions);
        result.setPercentage(percentage);
        result.setPassed(passed);
        result.setQuestionFeedback(feedbackMap);

        if (!passed) {
            result.setRecommendation(new RecommendationDto(
                    "rec-quiz-review",
                    "Review Quiz Topics",
                    "Strengthen your understanding before retrying.",
                    "review",
                    "Score was " + percentage + "% (passing score is " + quiz.getPassingScore() + "%)",
                    "/student/learn",
                    "Needs Practice"
            ));
        } else {
            result.setRecommendation(new RecommendationDto(
                    "rec-quiz-advance",
                    "Ready for the Next Challenge",
                    "Fantastic work! You've mastered this assessment.",
                    "advance",
                    "You achieved " + percentage + "% on this quiz",
                    "/student/learn",
                    "High Mastery"
            ));
        }

        return result;
    }
}
