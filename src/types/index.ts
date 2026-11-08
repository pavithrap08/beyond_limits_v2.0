// ---- Course & Learning Types ----

export interface Course {
  id: string;
  title: string;
  subject: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  estimatedHours: number;
  lessonCount: number;
  lessons: string[]; // lesson IDs
  quizIds: string[];
  icon: string;
  color: string;
  imageUrl?: string;
  badge?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  order: number;
  estimatedMinutes: number;
  sections: LessonSection[];
  nextLessonId: string | null;
  prevLessonId: string | null;
  quizId: string | null;
}

export interface LessonSection {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'example' | 'activity' | 'summary';
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId: string | null;
  title: string;
  description: string;
  questions: QuizQuestion[];
  passingScore: number;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  topic: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizAttempt {
  quizId: string;
  answers: Record<string, string>; // questionId -> selectedOptionId
  score: number;
  totalQuestions: number;
  completedAt: string;
  topicScores: Record<string, { correct: number; total: number }>;
}

// ---- User & Progress Types ----

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedDate: string;
}

export interface LearningProgress {
  completedLessons: string[];
  lessonProgress: Record<string, number>; // lessonId -> section index
  quizAttempts: QuizAttempt[];
  courseProgress: Record<string, number>; // courseId -> percentage
  achievements: Achievement[];
  streakDays: number;
  totalLearningMinutes: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string | null;
  category: 'learning' | 'quiz' | 'streak' | 'exploration';
}

// ---- Recommendation Types ----

export interface Recommendation {
  id: string;
  type: 'practice' | 'alternative' | 'challenge' | 'review';
  lessonId: string;
  courseId: string;
  title: string;
  reason: string;
  confidence: number; // 0-1
  topic: string;
}

// ---- Adaptive Learning Types ----

export interface TopicPractice {
  topic: string;
  courseId: string;
  lessonId: string;
  masteryPercentage: number;
  incorrectCount: number;
  diagnosisReason: string;
  suggestedAction: string;
}

export interface LearningPathStep {
  stepNumber: number;
  id: string;
  title: string;
  description: string;
  type: 'lesson' | 'review' | 'quiz' | 'challenge';
  status: 'completed' | 'in_progress' | 'upcoming';
  targetUrl: string;
  estimatedDuration: string;
  rationale: string;
}

export interface AdaptiveRecommendation {
  id: string;
  title: string;
  description: string;
  type: 'review' | 'advance' | 'practice' | 'explore';
  reason: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  targetUrl: string;
  topic: string;
  actionLabel: string;
  dismissed?: boolean;
}

export interface AdaptiveProfile {
  studentName: string;
  suggestedDifficulty: 'beginner' | 'intermediate' | 'advanced';
  overallMasteryPercentage: number;
  engineType: string;
  engineExplanation: string;
  nextRecommendedLessonId?: string;
  nextRecommendedLessonTitle?: string;
  nextRecommendedTargetUrl?: string;
  topicsToPractise: TopicPractice[];
  personalizedPath: LearningPathStep[];
  recommendations: AdaptiveRecommendation[];
}

// ---- Accessibility Settings ----

export interface AccessibilitySettings {
  textSize: 'default' | 'large' | 'extra-large';
  highContrast: boolean;
  reducedMotion: boolean;
  captions: boolean;
  textToSpeech: boolean;
  speechToText: boolean;
  screenReaderOptimized: boolean;
  showAchievements: boolean;
}

// ---- Future Module Types ----

export interface FutureModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'coming-soon' | 'preview' | 'planned';
  features: string[];
}
