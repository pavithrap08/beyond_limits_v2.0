package com.beyondlimits.service.adaptive;

import com.beyondlimits.dto.AdaptiveProfileDto;
import com.beyondlimits.dto.AdaptiveRecommendationDto;
import com.beyondlimits.dto.LearningPathStepDto;
import com.beyondlimits.dto.TopicPracticeDto;
import com.beyondlimits.model.*;
import com.beyondlimits.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service("ruleBasedAdaptiveEngine")
public class RuleBasedAdaptiveEngine implements AdaptiveLearningEngine {

    private final UserRepository userRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // In-memory set of dismissed recommendation IDs per user
    private final Map<Long, Set<String>> dismissedRecs = new ConcurrentHashMap<>();

    public RuleBasedAdaptiveEngine(UserRepository userRepository,
                                  QuizAttemptRepository quizAttemptRepository,
                                  LessonProgressRepository lessonProgressRepository,
                                  CourseRepository courseRepository,
                                  LessonRepository lessonRepository,
                                  QuizRepository quizRepository,
                                  QuestionRepository questionRepository) {
        this.userRepository = userRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
    }

    @Override
    public String getEngineType() {
        return "Rule-Based Adaptive Engine v1.2 (Transparent & Deterministic)";
    }

    @Override
    public void dismissRecommendation(Long userId, String recommendationId) {
        dismissedRecs.computeIfAbsent(userId, k -> ConcurrentHashMap.newKeySet()).add(recommendationId);
    }

    @Override
    public AdaptiveProfileDto generateAdaptiveProfile(Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        String studentName = user != null ? user.getName() : "Learner";

        List<QuizAttempt> attempts = quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId);
        List<LessonProgress> progresses = lessonProgressRepository.findByUserId(userId);
        List<Course> allCourses = courseRepository.findAll();
        List<Lesson> allLessons = lessonRepository.findAll();

        Set<String> completedLessonIds = progresses.stream()
                .filter(LessonProgress::isCompleted)
                .map(LessonProgress::getLessonId)
                .collect(Collectors.toSet());

        // 1. Calculate Overall Mastery Percentage
        int overallMastery = 70; // baseline default
        if (!attempts.isEmpty()) {
            double avgScore = attempts.stream().mapToInt(QuizAttempt::getScore).average().orElse(70.0);
            overallMastery = (int) Math.round(avgScore);
        }

        // 2. Adjust Suggested Difficulty based on demonstrated mastery and age/education
        String suggestedDifficulty;
        String difficultyRationale;
        int age = user != null && user.getAge() != null ? user.getAge() : 16;
        String edu = user != null && user.getHighestEducation() != null ? user.getHighestEducation() : "SECONDARY_6_12";
        String eduLabel = edu.contains("PRIMARY") ? "Classes 1–5" :
                         edu.contains("SECONDARY") ? "Classes 6–12" :
                         edu.contains("UNDERGRADUATE") ? "UG College" :
                         edu.contains("POSTGRADUATE") ? "Postgraduate" : "Lifelong";

        if (overallMastery >= 85 && completedLessonIds.size() >= 2) {
            suggestedDifficulty = "advanced";
            difficultyRationale = "High quiz accuracy (" + overallMastery + "%) across completed lessons. Advanced pacing calibrated for " + eduLabel + " (Age " + age + ").";
        } else if (overallMastery >= 65) {
            suggestedDifficulty = "intermediate";
            difficultyRationale = "Steady progress with " + overallMastery + "% average accuracy. Standard progression calibrated for " + eduLabel + " (Age " + age + ").";
        } else {
            suggestedDifficulty = "beginner";
            difficultyRationale = "Foundational concepts are being solidified. Step-by-step beginner pacing for " + eduLabel + " (Age " + age + ").";
        }

        // 3. Identify Topics Needing Practice by analyzing incorrect quiz questions
        List<TopicPracticeDto> topicsToPractise = analyzeIncorrectQuestions(attempts);

        // 4. Generate Personalized Learning Path
        List<LearningPathStepDto> path = generatePersonalizedPath(allCourses, allLessons, completedLessonIds, attempts);

        // 5. Determine Next Recommended Lesson
        Lesson nextLesson = determineNextLesson(allLessons, completedLessonIds, topicsToPractise);

        // 6. Generate Actionable Adaptive Recommendations
        Set<String> userDismissed = dismissedRecs.getOrDefault(userId, Collections.emptySet());
        List<AdaptiveRecommendationDto> recommendations = buildRecommendations(
                nextLesson, topicsToPractise, attempts, completedLessonIds, suggestedDifficulty, userDismissed
        );

        AdaptiveProfileDto profile = new AdaptiveProfileDto();
        profile.setStudentName(studentName);
        profile.setSuggestedDifficulty(suggestedDifficulty);
        profile.setOverallMasteryPercentage(overallMastery);
        profile.setEngineType(getEngineType());
        profile.setEngineExplanation(difficultyRationale);
        if (nextLesson != null) {
            profile.setNextRecommendedLessonId(nextLesson.getId());
            profile.setNextRecommendedLessonTitle(nextLesson.getTitle());
            profile.setNextRecommendedTargetUrl("/student/lesson/" + nextLesson.getId());
        } else {
            profile.setNextRecommendedTargetUrl("/student/learn");
        }
        profile.setTopicsToPractise(topicsToPractise);
        profile.setPersonalizedPath(path);
        profile.setRecommendations(recommendations);

        return profile;
    }

    private List<TopicPracticeDto> analyzeIncorrectQuestions(List<QuizAttempt> attempts) {
        List<TopicPracticeDto> topics = new ArrayList<>();
        if (attempts.isEmpty()) return topics;

        for (QuizAttempt attempt : attempts) {
            if (attempt.getAnswersJson() == null || attempt.getAnswersJson().isBlank()) continue;

            try {
                Map<String, String> answers = objectMapper.readValue(attempt.getAnswersJson(), new TypeReference<Map<String, String>>() {});
                List<Question> questions = questionRepository.findByQuizIdOrderByOrderIndexAsc(attempt.getQuizId());

                for (Question q : questions) {
                    String chosen = answers.get(q.getId());
                    if (chosen != null && !chosen.equals(q.getCorrectOptionId())) {
                        String topicName = mapQuestionToTopic(q.getText());
                        boolean alreadyAdded = topics.stream().anyMatch(t -> t.getTopic().equalsIgnoreCase(topicName));
                        if (!alreadyAdded) {
                            topics.add(new TopicPracticeDto(
                                    topicName,
                                    "course-alg-1",
                                    "lesson-alg-1",
                                    Math.max(20, attempt.getScore() - 15),
                                    1,
                                    "Missed checkpoint question on: \"" + q.getText() + "\"",
                                    "Review the interactive section and try the step-by-step explanation."
                            ));
                        }
                    }
                }
            } catch (Exception ignored) {}
        }

        // If no failed attempts, add proactive reinforcement topic if available
        if (topics.isEmpty() && attempts.stream().anyMatch(a -> a.getScore() < 100)) {
            topics.add(new TopicPracticeDto(
                    "Inverse Operations & Equation Solving",
                    "course-alg-1",
                    "lesson-alg-2",
                    65,
                    1,
                    "Concept identified as a key stepping stone for multi-step algebra",
                    "Try a quick 5-minute review with simplified examples."
            ));
        }

        return topics;
    }

    private String mapQuestionToTopic(String questionText) {
        if (questionText.toLowerCase().contains("variable")) {
            return "Variables & Algebraic Notation";
        } else if (questionText.toLowerCase().contains("inverse") || questionText.toLowerCase().contains("multiplication") || questionText.toLowerCase().contains("division")) {
            return "Inverse Operations & Balancing";
        } else if (questionText.toLowerCase().contains("expression") || questionText.toLowerCase().contains("equation")) {
            return "Expressions vs Equations";
        } else if (questionText.toLowerCase().contains("planet") || questionText.toLowerCase().contains("sun") || questionText.toLowerCase().contains("solar")) {
            return "Solar System Astronomy";
        }
        return "Core Concept Application";
    }

    private List<LearningPathStepDto> generatePersonalizedPath(List<Course> courses,
                                                              List<Lesson> lessons,
                                                              Set<String> completedIds,
                                                              List<QuizAttempt> attempts) {
        List<LearningPathStepDto> steps = new ArrayList<>();
        int stepNum = 1;

        // Step 1: Active or First Lesson
        Lesson lesson1 = lessons.stream().filter(l -> l.getId().equals("lesson-alg-1")).findFirst().orElse(null);
        boolean l1Done = completedIds.contains("lesson-alg-1");
        steps.add(new LearningPathStepDto(
                stepNum++,
                "step-alg-1",
                "Variables and Expressions",
                "Understand letters as placeholders and evaluate basic expressions.",
                "lesson",
                l1Done ? "completed" : "in_progress",
                "/student/lesson/lesson-alg-1",
                "15 min",
                "Essential foundation for all problem-solving"
        ));

        // Step 2: Practice Checkpoint
        boolean quiz1Passed = attempts.stream().anyMatch(a -> a.getQuizId().equals("quiz-alg-1") && a.isPassed());
        steps.add(new LearningPathStepDto(
                stepNum++,
                "step-quiz-1",
                "Algebra Checkpoint Quiz",
                "Test variable substitution and expression identification with instant feedback.",
                "quiz",
                quiz1Passed ? "completed" : (l1Done ? "in_progress" : "upcoming"),
                "/student/quiz/quiz-alg-1",
                "10 min",
                "Validates mastery before advancing to equations"
        ));

        // Step 3: One-Step Equations
        boolean l2Done = completedIds.contains("lesson-alg-2");
        steps.add(new LearningPathStepDto(
                stepNum++,
                "step-alg-2",
                "One-Step Equations",
                "Apply inverse operations to solve for unknown variables.",
                "lesson",
                l2Done ? "completed" : (quiz1Passed ? "in_progress" : "upcoming"),
                "/student/lesson/lesson-alg-2",
                "15 min",
                "Builds directly on variable evaluation skills"
        ));

        // Step 4: Interdisciplinary Exploration (Science)
        boolean spaceDone = completedIds.contains("lesson-space-1");
        steps.add(new LearningPathStepDto(
                stepNum++,
                "step-space-1",
                "Our Cosmic Neighborhood",
                "Explore planets and gravity with multimodal descriptions.",
                "challenge",
                spaceDone ? "completed" : "upcoming",
                "/student/lesson/lesson-space-1",
                "12 min",
                "Diversifies learning with applied science concepts"
        ));

        return steps;
    }

    private Lesson determineNextLesson(List<Lesson> allLessons, Set<String> completedIds, List<TopicPracticeDto> topics) {
        // If there are topics to practice with low score, find associated lesson
        if (!topics.isEmpty()) {
            String targetLessonId = topics.get(0).getLessonId();
            Optional<Lesson> reviewLesson = allLessons.stream().filter(l -> l.getId().equals(targetLessonId)).findFirst();
            if (reviewLesson.isPresent() && !completedIds.contains(targetLessonId)) {
                return reviewLesson.get();
            }
        }

        // Otherwise find first uncompleted lesson in sequence
        return allLessons.stream()
                .filter(l -> !completedIds.contains(l.getId()))
                .findFirst()
                .orElse(allLessons.isEmpty() ? null : allLessons.get(0));
    }

    private List<AdaptiveRecommendationDto> buildRecommendations(Lesson nextLesson,
                                                                 List<TopicPracticeDto> topics,
                                                                 List<QuizAttempt> attempts,
                                                                 Set<String> completedIds,
                                                                 String suggestedDifficulty,
                                                                 Set<String> dismissedIds) {
        List<AdaptiveRecommendationDto> recs = new ArrayList<>();

        // 1. Topic Revision Recommendation (if student has weaker concepts)
        if (!topics.isEmpty()) {
            TopicPracticeDto topWeak = topics.get(0);
            String recId = "rec-topic-" + topWeak.getTopic().toLowerCase().replace(" ", "-");
            if (!dismissedIds.contains(recId)) {
                recs.add(new AdaptiveRecommendationDto(
                        recId,
                        "Strengthen: " + topWeak.getTopic(),
                        topWeak.getDiagnosisReason(),
                        "practice",
                        "Diagnostic rule triggered: Checkpoint questions in this topic showed lower accuracy (" + topWeak.getMasteryPercentage() + "%). Reinforcing this now will prevent difficulty in subsequent lessons.",
                        suggestedDifficulty,
                        "/student/lesson/" + topWeak.getLessonId(),
                        topWeak.getTopic(),
                        "Practice Topic"
                ));
            }
        }

        // 2. Next Lesson Sequence Recommendation
        if (nextLesson != null) {
            String recId = "rec-next-" + nextLesson.getId();
            if (!dismissedIds.contains(recId)) {
                recs.add(new AdaptiveRecommendationDto(
                        recId,
                        "Next Step: " + nextLesson.getTitle(),
                        "Continue your learning path with the next structured module.",
                        "advance",
                        "Progression rule triggered: You have completed prerequisite concepts and are ready for new material at " + suggestedDifficulty + " difficulty.",
                        suggestedDifficulty,
                        "/student/lesson/" + nextLesson.getId(),
                        "Curriculum Progression",
                        "Start Lesson"
                ));
            }
        }

        // 3. Quiz / Knowledge Check Recommendation
        Optional<QuizAttempt> latestAttempt = attempts.stream().findFirst();
        if (latestAttempt.isPresent() && !latestAttempt.get().isPassed()) {
            String recId = "rec-quiz-retry-" + latestAttempt.get().getQuizId();
            if (!dismissedIds.contains(recId)) {
                recs.add(new AdaptiveRecommendationDto(
                        recId,
                        "Retry Assessment Checkpoint",
                        "Retake the quiz after reviewing your notes to verify your improved understanding.",
                        "review",
                        "Mastery rule: Retrying after revision reinforces memory retention without penalties.",
                        suggestedDifficulty,
                        "/student/quiz/" + latestAttempt.get().getQuizId(),
                        "Knowledge Checkpoint",
                        "Retake Quiz"
                ));
            }
        } else if (completedIds.size() >= 1) {
            String recId = "rec-explore-breadth";
            if (!dismissedIds.contains(recId)) {
                recs.add(new AdaptiveRecommendationDto(
                        recId,
                        "Explore: The Solar System & Beyond",
                        "Take a break from equations and explore our cosmic neighborhood with rich descriptive audio.",
                        "explore",
                        "Cognitive variation rule: Interleaving subjects supports engagement and sustained focus.",
                        "beginner",
                        "/student/lesson/lesson-space-1",
                        "Multimodal Science",
                        "Explore Space"
                ));
            }
        }

        return recs;
    }
}
