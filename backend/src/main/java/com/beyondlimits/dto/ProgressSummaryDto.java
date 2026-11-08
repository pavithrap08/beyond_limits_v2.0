package com.beyondlimits.dto;

import com.beyondlimits.model.Achievement;
import com.beyondlimits.model.QuizAttempt;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class ProgressSummaryDto {
    private int completedLessonsCount;
    private int totalLessonsCount;
    private int totalPoints;
    private int streakDays;
    private double averageQuizScore;
    private List<String> completedLessonIds = new ArrayList<>();
    private List<QuizAttempt> recentQuizAttempts = new ArrayList<>();
    private List<Achievement> unlockedAchievements = new ArrayList<>();
    private Map<String, Integer> topicMastery;

    public ProgressSummaryDto() {}

    public int getCompletedLessonsCount() { return completedLessonsCount; }
    public void setCompletedLessonsCount(int completedLessonsCount) { this.completedLessonsCount = completedLessonsCount; }

    public int getTotalLessonsCount() { return totalLessonsCount; }
    public void setTotalLessonsCount(int totalLessonsCount) { this.totalLessonsCount = totalLessonsCount; }

    public int getTotalPoints() { return totalPoints; }
    public void setTotalPoints(int totalPoints) { this.totalPoints = totalPoints; }

    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }

    public double getAverageQuizScore() { return averageQuizScore; }
    public void setAverageQuizScore(double averageQuizScore) { this.averageQuizScore = averageQuizScore; }

    public List<String> getCompletedLessonIds() { return completedLessonIds; }
    public void setCompletedLessonIds(List<String> completedLessonIds) { this.completedLessonIds = completedLessonIds; }

    public List<QuizAttempt> getRecentQuizAttempts() { return recentQuizAttempts; }
    public void setRecentQuizAttempts(List<QuizAttempt> recentQuizAttempts) { this.recentQuizAttempts = recentQuizAttempts; }

    public List<Achievement> getUnlockedAchievements() { return unlockedAchievements; }
    public void setUnlockedAchievements(List<Achievement> unlockedAchievements) { this.unlockedAchievements = unlockedAchievements; }

    public Map<String, Integer> getTopicMastery() { return topicMastery; }
    public void setTopicMastery(Map<String, Integer> topicMastery) { this.topicMastery = topicMastery; }
}
