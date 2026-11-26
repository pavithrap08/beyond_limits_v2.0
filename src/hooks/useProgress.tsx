import { useState, useCallback, createContext, useContext, type ReactNode } from 'react';
import type { LearningProgress, QuizAttempt } from '../types';
import { defaultProgress, allAchievements } from '../data/mockData';

interface ProgressContextValue {
  progress: LearningProgress;
  completeLesson: (lessonId: string) => void;
  updateLessonProgress: (lessonId: string, sectionIndex: number) => void;
  submitQuizAttempt: (attempt: QuizAttempt) => void;
  updateCourseProgress: (courseId: string, percentage: number) => void;
  earnAchievement: (achievementId: string) => void;
  awardXp: (amount: number) => void;
  resetProgress: () => void;
}

export function getLearnerRank(xp: number): { level: number; title: string; emoji: string; nextLevelXp: number } {
  if (xp >= 1100) return { level: 4, title: 'Beyond Limits Champ', emoji: '🏆', nextLevelXp: 1500 };
  if (xp >= 700) return { level: 3, title: 'Focus Trailblazer', emoji: '🚀', nextLevelXp: 1100 };
  if (xp >= 400) return { level: 2, title: 'Rising Star', emoji: '⭐', nextLevelXp: 700 };
  return { level: 1, title: 'Curious Explorer', emoji: '🌱', nextLevelXp: 400 };
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function loadProgress(): LearningProgress {
  try {
    const stored = localStorage.getItem('bl-progress');
    return stored ? JSON.parse(stored) : defaultProgress;
  } catch {
    return defaultProgress;
  }
}

function saveProgress(progress: LearningProgress) {
  localStorage.setItem('bl-progress', JSON.stringify(progress));
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);

  const updateAndSave = useCallback((updater: (prev: LearningProgress) => LearningProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const completeLesson = useCallback(
    (lessonId: string) => {
      updateAndSave((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev;
        const completedLessons = [...prev.completedLessons, lessonId];
        const totalMinutes = prev.totalLearningMinutes + 20;

        // Check achievements
        const newAchievements = [...prev.achievements];
        if (completedLessons.length === 1) {
          const a = allAchievements.find((a) => a.id === 'first-lesson');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }
        if (completedLessons.length >= 5) {
          const a = allAchievements.find((a) => a.id === 'five-lessons');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }
        if (completedLessons.length >= 10) {
          const a = allAchievements.find((a) => a.id === 'ten-lessons');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }

        return {
          ...prev,
          completedLessons,
          totalLearningMinutes: totalMinutes,
          achievements: newAchievements,
        };
      });
    },
    [updateAndSave]
  );

  const updateLessonProgress = useCallback(
    (lessonId: string, sectionIndex: number) => {
      updateAndSave((prev) => ({
        ...prev,
        lessonProgress: { ...prev.lessonProgress, [lessonId]: sectionIndex },
      }));
    },
    [updateAndSave]
  );

  const submitQuizAttempt = useCallback(
    (attempt: QuizAttempt) => {
      updateAndSave((prev) => {
        const quizAttempts = [...prev.quizAttempts, attempt];
        const newAchievements = [...prev.achievements];

        if (quizAttempts.length === 1) {
          const a = allAchievements.find((a) => a.id === 'first-quiz');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }
        if (quizAttempts.length >= 3) {
          const a = allAchievements.find((a) => a.id === 'three-quizzes');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }
        if (attempt.score === attempt.totalQuestions) {
          const a = allAchievements.find((a) => a.id === 'perfect-score');
          if (a && !newAchievements.find((na) => na.id === a.id)) {
            newAchievements.push({ ...a, earnedAt: new Date().toISOString() });
          }
        }

        const pct = attempt.totalQuestions > 0 ? (attempt.score / attempt.totalQuestions) * 100 : 0;
        const quizXpBonus = pct >= 80 ? 150 : 100;
        const nextXp = (prev.totalXp ?? 350) + quizXpBonus;

        return { ...prev, quizAttempts, achievements: newAchievements, totalXp: nextXp };
      });
    },
    [updateAndSave]
  );

  const updateCourseProgress = useCallback(
    (courseId: string, percentage: number) => {
      updateAndSave((prev) => ({
        ...prev,
        courseProgress: { ...prev.courseProgress, [courseId]: percentage },
      }));
    },
    [updateAndSave]
  );

  const earnAchievement = useCallback(
    (achievementId: string) => {
      updateAndSave((prev) => {
        if (prev.achievements.find((a) => a.id === achievementId)) return prev;
        const achievement = allAchievements.find((a) => a.id === achievementId);
        if (!achievement) return prev;
        return {
          ...prev,
          achievements: [
            ...prev.achievements,
            { ...achievement, earnedAt: new Date().toISOString() },
          ],
        };
      });
    },
    [updateAndSave]
  );

  const awardXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      updateAndSave((prev) => ({
        ...prev,
        totalXp: (prev.totalXp ?? 350) + amount,
      }));
    },
    [updateAndSave]
  );

  const resetProgress = useCallback(() => {
    const reset = defaultProgress;
    saveProgress(reset);
    setProgress(reset);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        completeLesson,
        updateLessonProgress,
        submitQuizAttempt,
        updateCourseProgress,
        earnAchievement,
        awardXp,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
