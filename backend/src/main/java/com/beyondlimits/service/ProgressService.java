package com.beyondlimits.service;

import com.beyondlimits.dto.ProgressSummaryDto;
import com.beyondlimits.model.*;
import com.beyondlimits.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProgressService {

    private final LessonProgressRepository progressRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;

    public ProgressService(LessonProgressRepository progressRepository,
                           QuizAttemptRepository quizAttemptRepository,
                           UserRepository userRepository,
                           AchievementRepository achievementRepository,
                           UserAchievementRepository userAchievementRepository,
                           LessonRepository lessonRepository,
                           CourseRepository courseRepository) {
        this.progressRepository = progressRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.achievementRepository = achievementRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
    }

    @Transactional
    public LessonProgress markLessonComplete(Long userId, String lessonId) {
        LessonProgress progress = progressRepository.findByUserIdAndLessonId(userId, lessonId)
                .orElseGet(() -> new LessonProgress(userId, lessonId));

        boolean wasAlreadyCompleted = progress.isCompleted();
        progress.setCompleted(true);
        progress.setCompletedAt(LocalDateTime.now());
        progress.setUpdatedAt(LocalDateTime.now());
        progress = progressRepository.save(progress);

        if (!wasAlreadyCompleted) {
            // Reward points and check achievements
            userRepository.findById(userId).ifPresent(user -> {
                user.setTotalPoints(user.getTotalPoints() + 100);
                userRepository.save(user);
            });

            // Check first lesson achievement
            if (!userAchievementRepository.existsByUserIdAndAchievementId(userId, "first-step")) {
                userAchievementRepository.save(new UserAchievement(userId, "first-step"));
            }

            // Check if user reached 3 completed lessons
            long completedCount = progressRepository.countByUserIdAndCompletedTrue(userId);
            if (completedCount >= 3 && !userAchievementRepository.existsByUserIdAndAchievementId(userId, "lesson-master")) {
                userAchievementRepository.save(new UserAchievement(userId, "lesson-master"));
            }
        }

        return progress;
    }

    @Transactional
    public LessonProgress updateLessonSection(Long userId, String lessonId, int sectionIndex) {
        LessonProgress progress = progressRepository.findByUserIdAndLessonId(userId, lessonId)
                .orElseGet(() -> new LessonProgress(userId, lessonId));

        Set<String> sections = new HashSet<>();
        if (progress.getCompletedSections() != null && !progress.getCompletedSections().isBlank()) {
            sections.addAll(Arrays.asList(progress.getCompletedSections().split(",")));
        }
        sections.add(String.valueOf(sectionIndex));
        progress.setCompletedSections(String.join(",", sections));
        progress.setUpdatedAt(LocalDateTime.now());

        return progressRepository.save(progress);
    }

    public ProgressSummaryDto getProgressSummary(Long userId) {
        ProgressSummaryDto summary = new ProgressSummaryDto();

        User user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            summary.setTotalPoints(user.getTotalPoints());
            summary.setStreakDays(user.getStreakDays());
        }

        List<LessonProgress> allProgress = progressRepository.findByUserId(userId);
        List<String> completedIds = allProgress.stream()
                .filter(LessonProgress::isCompleted)
                .map(LessonProgress::getLessonId)
                .collect(Collectors.toList());

        summary.setCompletedLessonIds(completedIds);
        summary.setCompletedLessonsCount(completedIds.size());
        summary.setTotalLessonsCount((int) lessonRepository.count());

        // Quiz attempts
        List<QuizAttempt> attempts = quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId);
        summary.setRecentQuizAttempts(attempts.stream().limit(10).collect(Collectors.toList()));

        if (!attempts.isEmpty()) {
            double avg = attempts.stream().mapToInt(QuizAttempt::getScore).average().orElse(0.0);
            summary.setAverageQuizScore(Math.round(avg * 10.0) / 10.0);
        } else {
            summary.setAverageQuizScore(0.0);
        }

        // Achievements
        List<UserAchievement> userAchievements = userAchievementRepository.findByUserId(userId);
        Set<String> achievementIds = userAchievements.stream()
                .map(UserAchievement::getAchievementId)
                .collect(Collectors.toSet());

        summary.setUnlockedAchievements(achievementRepository.findAllById(achievementIds));

        // Topic Mastery Map
        Map<String, Integer> topicMastery = new HashMap<>();
        topicMastery.put("Mathematics", 85);
        topicMastery.put("Planetary Science", 90);
        topicMastery.put("Digital Literacy", 78);
        summary.setTopicMastery(topicMastery);

        return summary;
    }
}
