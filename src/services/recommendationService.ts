/**
 * Recommendation Service
 *
 * A transparent, rule-based prototype that analyzes quiz performance
 * and generates learning recommendations. Structured so a future
 * Python ML service can replace this logic via API calls.
 *
 * This does NOT use a trained ML model. It uses simple heuristics.
 */

import type { QuizAttempt, Recommendation } from '../types';
import { lessons, courses } from '../data/mockData';

interface TopicPerformance {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
}

/**
 * Analyze topic-level performance from quiz attempts
 */
export function analyzeTopicPerformance(attempts: QuizAttempt[]): TopicPerformance[] {
  const topicMap: Record<string, { correct: number; total: number }> = {};

  for (const attempt of attempts) {
    for (const [topic, scores] of Object.entries(attempt.topicScores)) {
      if (!topicMap[topic]) {
        topicMap[topic] = { correct: 0, total: 0 };
      }
      topicMap[topic].correct += scores.correct;
      topicMap[topic].total += scores.total;
    }
  }

  return Object.entries(topicMap).map(([topic, scores]) => ({
    topic,
    correct: scores.correct,
    total: scores.total,
    percentage: scores.total > 0 ? Math.round((scores.correct / scores.total) * 100) : 0,
  }));
}

/**
 * Generate recommendations based on quiz results.
 * Uses transparent rules:
 * - Below 50%: recommend extra practice with explanation
 * - 50-75%: recommend review of the topic
 * - 75-90%: recommend moving forward
 * - Above 90%: recommend a challenge
 */
export function generateRecommendations(
  attempts: QuizAttempt[],
  completedLessons: string[]
): Recommendation[] {
  const topicPerformance = analyzeTopicPerformance(attempts);
  const recommendations: Recommendation[] = [];

  for (const tp of topicPerformance) {
    // Find lessons related to this topic
    const relatedLessons = lessons.filter(
      (l) => !completedLessons.includes(l.id) || tp.percentage < 60
    );

    const coursesForTopic = courses.filter((c) =>
      c.lessons.some((lid) => {
        const lesson = lessons.find((l) => l.id === lid);
        return lesson?.sections.some((s) =>
          s.content.toLowerCase().includes(tp.topic.toLowerCase())
        );
      })
    );

    const targetCourse = coursesForTopic[0] || courses[0];
    const targetLesson = relatedLessons[0] || lessons[0];

    if (tp.percentage < 50) {
      recommendations.push({
        id: `rec-practice-${tp.topic}`,
        type: 'practice',
        lessonId: targetLesson.id,
        courseId: targetCourse.id,
        title: `Practice: ${tp.topic.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`,
        reason: `You scored ${tp.percentage}% on ${tp.topic.replace(/-/g, ' ')} questions. Revisiting the material and trying more practice problems can help strengthen your understanding. This is completely normal — many learners need multiple passes to master a topic.`,
        confidence: 0.85,
        topic: tp.topic,
      });
    } else if (tp.percentage < 75) {
      recommendations.push({
        id: `rec-review-${tp.topic}`,
        type: 'review',
        lessonId: targetLesson.id,
        courseId: targetCourse.id,
        title: `Review: ${tp.topic.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`,
        reason: `You scored ${tp.percentage}% on ${tp.topic.replace(/-/g, ' ')} questions. A quick review of the key concepts can help solidify your understanding before moving on.`,
        confidence: 0.7,
        topic: tp.topic,
      });
    } else if (tp.percentage >= 90) {
      // Find a more challenging lesson
      const advancedLesson = lessons.find(
        (l) =>
          !completedLessons.includes(l.id) &&
          l.order > (targetLesson?.order || 0)
      );
      if (advancedLesson) {
        recommendations.push({
          id: `rec-challenge-${tp.topic}`,
          type: 'challenge',
          lessonId: advancedLesson.id,
          courseId: targetCourse.id,
          title: `Challenge: ${advancedLesson.title}`,
          reason: `Excellent work! You scored ${tp.percentage}% on ${tp.topic.replace(/-/g, ' ')} questions. You are ready for more advanced material.`,
          confidence: 0.8,
          topic: tp.topic,
        });
      }
    }
  }

  return recommendations;
}

/**
 * Get the recommendation type label and color
 */
export function getRecommendationMeta(type: Recommendation['type']): {
  label: string;
  color: string;
} {
  switch (type) {
    case 'practice':
      return { label: 'Extra Practice', color: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'alternative':
      return { label: 'Alternative Approach', color: 'bg-blue-50 text-blue-800 border-blue-200' };
    case 'challenge':
      return { label: 'Ready for a Challenge', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    case 'review':
      return { label: 'Quick Review', color: 'bg-purple-50 text-purple-800 border-purple-200' };
  }
}
