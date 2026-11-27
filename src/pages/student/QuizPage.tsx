import { useParams, Link } from 'react-router-dom';
import { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  TrendingUp,
  HelpCircle,
  Lightbulb,
  Zap,
  Award,
  Wind,
} from 'lucide-react';
import { quizzes, courses } from '../../data/mockData';
import { useProgress } from '../../hooks/useProgress';
import { useAccessibility } from '../../hooks/useAccessibility';
import type { QuizAttempt, QuizQuestion } from '../../types';
import { generateRecommendations, getRecommendationMeta } from '../../services/recommendationService';
import { playEarcon } from '../../context/VoiceNavigationContext';
import { useVoiceNavigation } from '../../hooks/useVoiceNavigation';
import BreathingBreakModal from '../../components/BreathingBreakModal';
import { ADAPTIVE_BONUS_QUESTIONS, getAdaptiveScaffoldTip } from '../../data/adaptiveChallengeBank';
import { api } from '../../services/apiClient';

type QuizState = 'taking' | 'reviewing' | 'results';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { progress, submitQuizAttempt, awardXp } = useProgress();
  const { settings } = useAccessibility();
  const { speakFeedback, isListening, startListening, stopListening } = useVoiceNavigation();
  const isSoundExplorer = settings.experienceMode === 'blind-audio';

  const quiz = useMemo(() => quizzes.find((q) => q.id === id), [id]);
  const course = useMemo(
    () => (quiz ? courses.find((c) => c.id === quiz.courseId) : null),
    [quiz]
  );

  const [state, setState] = useState<QuizState>('taking');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(() => quiz?.questions ?? []);
  const [bonusInjected, setBonusInjected] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [streak, setStreak] = useState(0);
  const [adaptiveMode, setAdaptiveMode] = useState<'support' | 'standard' | 'accelerated'>('standard');
  const [showBreakModal, setShowBreakModal] = useState(false);

  // Sync activeQuestions when navigating between different quizzes
  useEffect(() => {
    setActiveQuestions(quiz?.questions ?? []);
    setBonusInjected(false);
    setCurrentQ(0);
    setAnswers({});
    setShowExplanation(false);
    setShowHint(false);
    setStreak(0);
    setAdaptiveMode('standard');
    setState('taking');
    setAttempt(null);
  }, [quiz]);

  // Sound Explorer Audio-First Quiz: unified two-way turn-taking (zero overlap!) + voice & keyboard answers
  useEffect(() => {
    if (!isSoundExplorer || !quiz || state !== 'taking') return;
    const q = activeQuestions[currentQ];
    if (!q) return;

    const speakQuestion = () => {
      const opts = q.options.map((o, idx) => `Option ${idx + 1}: ${o.text}`).join('. ');
      const text = `Question ${currentQ + 1} of ${activeQuestions.length}. ${q.text}. ${opts}. Say your option number, or say Repeat or Help.`;
      speakFeedback(text, true);
    };

    const timer = window.setTimeout(speakQuestion, 350);

    const onVoiceAction = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail?.action) return;

      if (detail.action === 'repeat') {
        e.preventDefault();
        speakQuestion();
      } else if (detail.action === 'help') {
        e.preventDefault();
        speakFeedback('Say Option 1, Option 2, Option 3, or Option 4 to answer. Say Repeat to hear the question again, or Next to continue.', true);
      } else if (detail.action === 'option' && !showExplanation && typeof detail.index === 'number') {
        const btn = document.querySelector<HTMLButtonElement>(`[data-quiz-opt-idx="${detail.index}"]`);
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      } else if (detail.action === 'next' && showExplanation) {
        const nextBtn = document.querySelector<HTMLButtonElement>('[data-quiz-next-btn="true"]');
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isListening) stopListening();
        else startListening();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speakQuestion();
      } else if (!showExplanation && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = q.options[idx];
        if (opt) {
          e.preventDefault();
          const btn = document.querySelector<HTMLButtonElement>(`[data-quiz-opt-idx="${idx}"]`);
          btn?.click();
        }
      } else if (showExplanation && e.key === 'Enter') {
        e.preventDefault();
        const nextBtn = document.querySelector<HTMLButtonElement>('[data-quiz-next-btn="true"]');
        nextBtn?.click();
      }
    };

    window.addEventListener('bl-voice-action', onVoiceAction);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('bl-voice-action', onVoiceAction);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isSoundExplorer, quiz, state, activeQuestions, currentQ, showExplanation, speakFeedback, isListening, startListening, stopListening]);

  if (!quiz || !course) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <h1 className="text-2xl font-bold text-text mb-2">Quiz Not Found</h1>
        <p className="text-text-light mb-6">We could not find this quiz.</p>
        <Link to="/student/learn" className="btn btn-primary">
          Browse Courses
        </Link>
      </div>
    );
  }

  const question = activeQuestions[currentQ] || quiz.questions[0];
  const selectedAnswer = answers[question?.id];
  const isCorrect = selectedAnswer === question?.correctOptionId;
  const totalQuestions = activeQuestions.length;

  const selectAnswer = (questionId: string, optionId: string) => {
    if (state !== 'taking') return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setShowExplanation(true);
    const correctNow = optionId === question?.correctOptionId;
    if (correctNow) {
      playEarcon('recognized');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (questionId.startsWith('adaptive-bonus-')) {
        awardXp(75);
      }
      if (nextStreak >= 2) {
        setAdaptiveMode('accelerated');
        // Dynamically inject a Bonus Mastery Challenge Question once per quiz!
        if (!bonusInjected && ADAPTIVE_BONUS_QUESTIONS[course.id]) {
          setBonusInjected(true);
          setActiveQuestions((prev) => [...prev, ADAPTIVE_BONUS_QUESTIONS[course.id]]);
        }
      } else {
        setAdaptiveMode('standard');
      }
    } else {
      playEarcon('error');
      setStreak(0);
      setAdaptiveMode('support');
    }

    // Speak feedback aloud via unified VoiceNavigationContext (and auto-listen for "Next"!)
    if (isSoundExplorer && question) {
      const spoken = `${correctNow ? 'Spot on, Champ!' : 'Good try, Champ!'} ${question.explanation} Say Next or press Enter to continue.`;
      speakFeedback(spoken, true);
    }
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    // Automatically reveal helpful hint on next question if adaptive support is active
    setShowHint(adaptiveMode === 'support');
    if (currentQ < totalQuestions - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let score = 0;
    const topicScores: Record<string, { correct: number; total: number }> = {};

    for (const q of activeQuestions) {
      const topic = q.topic;
      if (!topicScores[topic]) topicScores[topic] = { correct: 0, total: 0 };
      topicScores[topic].total++;
      if (answers[q.id] === q.correctOptionId) {
        score++;
        topicScores[topic].correct++;
      }
    }

    const quizAttempt: QuizAttempt = {
      quizId: quiz.id,
      answers,
      score,
      totalQuestions,
      completedAt: new Date().toISOString(),
      topicScores,
    };

    submitQuizAttempt(quizAttempt);
    // Persist attempt asynchronously to Spring Boot backend when logged in
    api.submitQuiz(quiz.id, answers).catch(() => { });
    setAttempt(quizAttempt);
    setState('results');
  };

  const retakeQuiz = () => {
    setActiveQuestions(quiz.questions);
    setBonusInjected(false);
    setAnswers({});
    setCurrentQ(0);
    setShowExplanation(false);
    setShowHint(false);
    setStreak(0);
    setAdaptiveMode('standard');
    setState('taking');
    setAttempt(null);
  };

  // Results view
  if (state === 'results' && attempt) {
    const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
    const passed = percentage >= quiz.passingScore;

    // Generate recommendations from ALL attempts including this one
    const allAttempts = [...progress.quizAttempts];
    if (!allAttempts.find((a) => a.completedAt === attempt.completedAt)) {
      allAttempts.push(attempt);
    }
    const recommendations = generateRecommendations(allAttempts, progress.completedLessons);

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <Link
          to="/student/learn"
          className="inline-flex items-center gap-1 text-sm text-text-light hover:text-teal transition-colors"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back to Courses
        </Link>

        {/* Score Card */}
        <div className="card text-center p-8">
          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${passed ? 'bg-green-50' : 'bg-amber-50'
              }`}
          >
            {passed ? (
              <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
            ) : (
              <HelpCircle className="w-10 h-10 text-warning" aria-hidden="true" />
            )}
          </div>

          <h1 className="text-2xl font-bold text-text mb-1">
            {passed ? 'Great Job!' : 'Keep Going!'}
          </h1>
          <p className="text-text-light mb-4">
            {passed
              ? 'You demonstrated strong understanding of the material.'
              : 'Every attempt helps you learn. Review the topics and try again when ready.'}
          </p>

          <div className="text-5xl font-bold text-teal mb-2">{percentage}%</div>
          <p className="text-text-light">
            {attempt.score} of {attempt.totalQuestions} correct · Passing: {quiz.passingScore}%
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button onClick={retakeQuiz} className="btn btn-outline">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Retake Quiz
            </button>
            <button
              onClick={() => setState('reviewing')}
              className="btn btn-secondary"
            >
              Review Answers
            </button>
            <Link to="/student/learn" className="btn btn-primary">
              Continue Learning
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Real-Time Adaptive Learning Diagnostic & Pacing Card */}
        <div className="card border-2 border-teal/20 bg-gradient-to-br from-white via-sage/5 to-teal/5 dark:from-neutral-900 dark:to-neutral-800 p-6 rounded-2xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal/10 text-teal mb-2">
                <Zap className="w-3.5 h-3.5" />
                Adaptive Learning Engine
              </div>
              <h2 className="text-xl font-bold text-text">
                {percentage < 60
                  ? 'Adaptive Tier: Foundational Scaffolding'
                  : percentage < 80
                    ? 'Adaptive Tier: Steady Progression'
                    : 'Adaptive Tier: Accelerated Mastery'}
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold self-start sm:self-auto ${percentage < 60
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                : percentage < 80
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                }`}
            >
              {percentage < 60 ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" /> Reinforce Concepts
                </>
              ) : percentage < 80 ? (
                <>
                  <TrendingUp className="w-3.5 h-3.5" /> Pacing On-Track
                </>
              ) : (
                <>
                  <Award className="w-3.5 h-3.5" /> Mastery Unlocked
                </>
              )}
            </span>
          </div>

          <p className="text-sm text-text-light leading-relaxed mb-4">
            {percentage < 60
              ? `Great effort, Champ! Our adaptive engine analyzed your answers in ${course.title} and adjusted your path to Foundational Scaffolding — giving you hands-on practice and extra visual hints so you can master these concepts stress-free.`
              : percentage < 80
                ? `Awesome progress, Champ! The adaptive engine verified steady mastery in ${course.title}. Your learning path is calibrated at Steady Progression with targeted review recommendations below.`
                : `Unstoppable, Champ! You achieved 80%+ mastery in ${course.title}. The adaptive engine has accelerated your curriculum and unlocked your next challenge modules!`}
          </p>

          {/* Real-time topic calibration summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-border">
              <div className="text-xs font-semibold text-text-light uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                Demonstrated Strengths
              </div>
              <ul className="text-xs text-text space-y-1">
                {Object.entries(attempt.topicScores)
                  .filter(([, scores]) => scores.correct === scores.total)
                  .map(([topic]) => (
                    <li key={topic} className="capitalize font-medium text-success flex items-center gap-1">
                      <span>•</span> {topic.replace(/-/g, ' ')}
                    </li>
                  ))}
                {Object.entries(attempt.topicScores).filter(([, s]) => s.correct === s.total).length === 0 && (
                  <li className="text-text-light italic">Working towards full topic mastery</li>
                )}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-border">
              <div className="text-xs font-semibold text-text-light uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                Adaptive Reinforcement Targets
              </div>
              <ul className="text-xs text-text space-y-1">
                {Object.entries(attempt.topicScores)
                  .filter(([, scores]) => scores.correct < scores.total)
                  .map(([topic, scores]) => (
                    <li key={topic} className="capitalize font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <span>•</span> {topic.replace(/-/g, ' ')} ({scores.correct}/{scores.total} correct)
                    </li>
                  ))}
                {Object.entries(attempt.topicScores).filter(([, s]) => s.correct < s.total).length === 0 && (
                  <li className="text-success font-medium">All tested topics 100% mastered!</li>
                )}
              </ul>
            </div>
          </div>

          {/* Dynamic Next Step recommendation */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-text-light">
              <strong className="text-text font-semibold">Recommended Adaptive Path: </strong>
              {percentage < 60
                ? quiz.id === 'quiz-sci-1'
                  ? 'Re-enter the tactile Discovery Lab to simulate photosynthesis & food chains.'
                  : 'Review the lesson materials and practice with guided hints.'
                : 'Advance to the next lesson to build on your foundation.'}
            </div>
            {percentage < 60 ? (
              <Link
                to={quiz.id === 'quiz-sci-1' ? '/student/lesson/sci-1' : '/student/learn'}
                className="btn btn-secondary text-xs sm:text-sm shrink-0 w-full sm:w-auto text-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {quiz.id === 'quiz-sci-1' ? 'Revisit Interactive Discovery Lab' : 'Review Lesson'}
              </Link>
            ) : (
              <Link
                to={quiz.id === 'quiz-sci-1' ? '/student/lesson/sci-2' : '/student/learn'}
                className="btn btn-primary text-xs sm:text-sm shrink-0 w-full sm:w-auto text-center"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                {quiz.id === 'quiz-sci-1' ? 'Advance to States of Matter' : 'Continue Learning'}
              </Link>
            )}
          </div>
        </div>

        {/* Topic Performance */}
        <div className="card" aria-labelledby="topic-performance-heading">
          <h2 id="topic-performance-heading" className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-teal" aria-hidden="true" />
            Performance by Topic
          </h2>
          <div className="space-y-3">
            {Object.entries(attempt.topicScores).map(([topic, scores]) => {
              const pct = Math.round((scores.correct / scores.total) * 100);
              return (
                <div key={topic}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-text capitalize">{topic.replace(/-/g, ' ')}</span>
                    <span className="text-text-light">
                      {scores.correct}/{scores.total} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 75 ? '#2E7D5B' : pct >= 50 ? '#C4841D' : '#C94040',
                      }}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${topic} score`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="card" aria-labelledby="recs-heading">
            <h2 id="recs-heading" className="text-lg font-semibold text-text mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal" aria-hidden="true" />
              Recommendations
            </h2>
            <p className="text-sm text-text-light mb-4">
              Based on your quiz performance, here are suggestions to help you learn more effectively.
              These are generated by a rule-based system analyzing your topic scores.
            </p>
            <div className="space-y-3">
              {recommendations.map((rec) => {
                const meta = getRecommendationMeta(rec.type);
                return (
                  <div
                    key={rec.id}
                    className={`p-4 rounded-xl border ${meta.color}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold uppercase tracking-wider">
                            {meta.label}
                          </span>
                        </div>
                        <p className="font-medium text-sm mb-1">{rec.title}</p>
                        <p className="text-sm opacity-80 leading-relaxed">{rec.reason}</p>
                        <Link
                          to={`/student/lesson/${rec.lessonId}`}
                          className="inline-flex items-center gap-1 text-sm font-medium mt-2 hover:underline"
                        >
                          Go to lesson <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Review view
  if (state === 'reviewing') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-text">Review: {quiz.title}</h1>
          <button onClick={() => setState('results')} className="btn btn-ghost btn-sm">
            Back to Results
          </button>
        </div>

        {quiz.questions.map((q, i) => {
          const userAnswer = answers[q.id];
          const correct = userAnswer === q.correctOptionId;
          const hasImageOpts = q.options.some((opt) => opt.image);
          return (
            <div key={q.id} className="card">
              <div className="flex items-start gap-3 mb-3">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-sage text-teal text-sm font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <h2 className="text-text font-medium">{q.text}</h2>
              </div>

              {q.image && (
                <div className="ml-10 mb-4 rounded-xl overflow-hidden border border-border max-h-56 bg-neutral-100 dark:bg-neutral-800">
                  <img src={q.image} alt={q.text} className="w-full max-h-56 object-cover" />
                </div>
              )}

              <div className={`ml-10 ${hasImageOpts ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2'}`}>
                {q.options.map((opt) => {
                  const isSelected = opt.id === userAnswer;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  let optStyle = 'border-border bg-white dark:bg-neutral-800';
                  if (isCorrectOpt) optStyle = 'border-success bg-green-50 dark:bg-green-950/20';
                  else if (isSelected && !correct) optStyle = 'border-error bg-red-50 dark:bg-red-950/20';

                  if (hasImageOpts) {
                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border-2 ${optStyle} flex flex-col justify-between`}
                      >
                        {opt.image && (
                          <div className="w-full h-28 rounded-lg overflow-hidden mb-2 bg-neutral-100 dark:bg-neutral-700">
                            <img src={opt.image} alt={opt.text} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          {isCorrectOpt && (
                            <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" aria-hidden="true" />
                          )}
                          {isSelected && !correct && (
                            <XCircle className="w-4 h-4 text-error flex-shrink-0" aria-hidden="true" />
                          )}
                          {!isCorrectOpt && (!isSelected || correct) && (
                            <span className="w-4 h-4 rounded-full border border-border shrink-0" />
                          )}
                          {opt.emoji && <span className="text-lg leading-none">{opt.emoji}</span>}
                          <span className="text-xs font-medium text-text leading-tight">{opt.text}</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={opt.id}
                      className={`p-3 rounded-lg border-2 ${optStyle} flex items-center gap-2`}
                    >
                      {isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" aria-hidden="true" />
                      )}
                      {isSelected && !correct && (
                        <XCircle className="w-4 h-4 text-error flex-shrink-0" aria-hidden="true" />
                      )}
                      {opt.emoji && <span className="text-lg leading-none">{opt.emoji}</span>}
                      <span className="text-sm">{opt.text}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 ml-10 p-3 bg-sage/20 rounded-lg">
                <p className="text-sm text-text-light">{q.explanation}</p>
              </div>
            </div>
          );
        })}

        <div className="flex justify-center gap-3">
          <button onClick={retakeQuiz} className="btn btn-outline">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Retake Quiz
          </button>
          <Link to="/student/learn" className="btn btn-primary">
            Continue Learning
          </Link>
        </div>
      </div>
    );
  }

  // Quiz-taking view
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <Link
          to="/student/learn"
          className="inline-flex items-center gap-1 text-sm text-text-light hover:text-teal transition-colors mb-3"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back to Courses
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-text">{quiz.title}</h1>
        <p className="text-text-light text-sm mt-1">
          {quiz.description || `Adaptive MCQ checkpoint for ${course.title} — short, clear, and tailored to your pace!`}
        </p>

        {/* Live Adaptive Engine Pacing & Streak Indicator */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="badge badge-teal text-xs font-bold inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            {adaptiveMode === 'accelerated'
              ? 'Adaptive Pace: 🚀 Accelerated Mastery'
              : adaptiveMode === 'support'
                ? 'Adaptive Pace: 🌱 Extra Hints Active'
                : 'Adaptive Pace: ⚡ Steady Flow'}
          </span>
          {streak > 0 && (
            <span className="badge badge-amber text-xs font-black">
              🔥 {streak} Streak!
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowBreakModal(true)}
            className="ml-auto px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
            title="Take a calm 1-minute breathing break"
          >
            <Wind className="w-3.5 h-3.5" />
            <span>🌿 Breathing Break</span>
          </button>
        </div>
        <BreathingBreakModal isOpen={showBreakModal} onClose={() => setShowBreakModal(false)} />
      </div>

      {/* Progress */}
      <div>
        <div className="flex items-center justify-between text-sm text-text-light mb-1.5">
          <span>
            Question {currentQ + 1} of {totalQuestions}
          </span>
          <span>{Math.round(((currentQ + 1) / totalQuestions) * 100)}%</span>
        </div>
        <div className="progress-bar" style={{ height: '6px' }}>
          <div
            className="progress-fill"
            style={{ width: `${((currentQ + 1) / totalQuestions) * 100}%` }}
            role="progressbar"
            aria-valuenow={currentQ + 1}
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-label="Quiz progress"
          />
        </div>
      </div>

      {/* Question */}
      <div className="card p-6" role="group" aria-labelledby={`question-${question.id}`}>
        {question.id.startsWith('adaptive-bonus-') && (
          <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-sm">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adaptive Bonus Challenge Unlocked! (+75 Bonus XP)</span>
          </div>
        )}

        <h2 id={`question-${question.id}`} className="text-lg font-medium text-text mb-4">
          {question.text}
        </h2>

        {adaptiveMode === 'support' && !showExplanation && (
          <div className="mb-4 p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 border-2 border-purple-300 dark:border-purple-600 text-xs flex items-start gap-2 animate-fade-in">
            <Lightbulb className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-black text-text block">🌱 Adaptive Coach Tip (Extra Support Active):</span>
              <span className="text-text-light">{question.hint || getAdaptiveScaffoldTip(question.topic)}</span>
            </div>
          </div>
        )}

        {question.image && (
          <div className="mb-5 rounded-xl overflow-hidden border border-border shadow-sm bg-neutral-900/5 max-h-72 flex items-center justify-center">
            <img
              src={question.image}
              alt={question.text}
              className="w-full max-h-72 object-cover"
              loading="lazy"
            />
          </div>
        )}

        <fieldset>
          <legend className="sr-only">Answer options for: {question.text}</legend>
          {(() => {
            const hasImageOptions = question.options.some((opt) => opt.image);
            return (
              <div className={hasImageOptions ? 'grid grid-cols-1 sm:grid-cols-2 gap-3.5' : 'space-y-3'}>
                {question.options.map((option, optIdx) => {
                  const isSelected = selectedAnswer === option.id;
                  const isCorrectOpt = option.id === question.correctOptionId;

                  let optStyle = 'border-border hover:border-teal/50 hover:bg-sage/10 cursor-pointer';
                  if (showExplanation) {
                    if (isCorrectOpt) {
                      optStyle = 'border-success bg-green-50 dark:bg-green-950/20 cursor-default';
                    } else if (isSelected) {
                      optStyle = 'border-error bg-red-50 dark:bg-red-950/20 cursor-default';
                    } else {
                      optStyle = 'border-border opacity-60 cursor-default';
                    }
                  } else if (isSelected) {
                    optStyle = 'border-teal bg-sage/20 cursor-pointer ring-2 ring-teal/30';
                  }

                  if (hasImageOptions) {
                    return (
                      <button
                        key={option.id}
                        type="button"
                        data-quiz-opt-idx={optIdx}
                        className={`w-full text-left p-3 rounded-xl border-2 transition-all flex flex-col justify-between ${optStyle}`}
                        onClick={() => selectAnswer(question.id, option.id)}
                        disabled={showExplanation}
                        aria-pressed={isSelected}
                      >
                        {option.image && (
                          <div className="w-full h-32 rounded-lg overflow-hidden mb-2.5 bg-neutral-100 dark:bg-neutral-800 border border-border/60">
                            <img
                              src={option.image}
                              alt={option.text}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="flex items-center gap-2.5 w-full">
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${showExplanation && isCorrectOpt
                              ? 'border-success bg-success text-white'
                              : showExplanation && isSelected
                                ? 'border-error bg-error text-white'
                                : isSelected
                                  ? 'border-teal bg-teal text-white'
                                  : 'border-border'
                              }`}
                          >
                            {showExplanation && isCorrectOpt && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {showExplanation && isSelected && !isCorrectOpt && (
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </span>
                          {option.emoji && (
                            <span className="text-xl leading-none" aria-hidden="true">
                              {option.emoji}
                            </span>
                          )}
                          <span className="text-sm font-medium text-text leading-snug flex-1">
                            {option.text}
                          </span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      data-quiz-opt-idx={optIdx}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${optStyle} flex items-center gap-3`}
                      onClick={() => selectAnswer(question.id, option.id)}
                      disabled={showExplanation}
                      aria-pressed={isSelected}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${showExplanation && isCorrectOpt
                          ? 'border-success bg-success text-white'
                          : showExplanation && isSelected
                            ? 'border-error bg-error text-white'
                            : isSelected
                              ? 'border-teal bg-teal text-white'
                              : 'border-border'
                          }`}
                      >
                        {showExplanation && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        )}
                        {showExplanation && isSelected && !isCorrectOpt && (
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                        )}
                      </span>
                      {option.emoji && (
                        <span className="text-xl leading-none" aria-hidden="true">
                          {option.emoji}
                        </span>
                      )}
                      <span className="text-sm font-medium">{option.text}</span>
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </fieldset>

        {/* Feedback & Step-by-Step Guidance */}
        {showExplanation && (
          <div
            className={`mt-5 p-4 rounded-xl ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'
              } animate-fade-in`}
            role="alert"
          >
            <p className={`font-extrabold text-sm mb-1 ${isCorrect ? 'text-emerald-950' : 'text-amber-950'}`}>
              {isCorrect ? '✓ Spot on, Champ!' : '💡 Good try, Champ — let’s learn this together!'}
            </p>
            <p className={`text-sm font-medium ${isCorrect ? 'text-emerald-900' : 'text-amber-950'}`}>
              {question.explanation}
            </p>

            {!isCorrect && (
              <div className="mt-3 p-3 rounded-lg bg-white/80 dark:bg-neutral-800/80 border border-amber-200 dark:border-amber-700/40 text-xs text-text space-y-1">
                <p className="font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Adaptive Learning Guidance:
                </p>
                <p className="text-text-light">
                  {course.subject === 'Science'
                    ? '1. Observe the visual clues: note energy flow, essential life processes (respiration, photosynthesis), or environmental factors.'
                    : '1. Read the exact question prompt and identify key terms or variables.'}
                </p>
                <p className="text-text-light">
                  2. Learning from mistakes is key — the adaptive engine will tailor your practice path and reinforce this topic automatically.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Optional Hint Toggle (Before Answering) */}
        {!showExplanation && (
          <div className="mt-4 pt-4 border-t border-border/50">
            {!showHint ? (
              <button
                onClick={() => setShowHint(true)}
                className="text-xs text-text-light hover:text-teal flex items-center gap-1.5 transition-colors"
                aria-expanded={showHint}
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                Need a thinking hint?
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/70 text-xs text-text animate-fade-in space-y-1">
                <p className="font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Hint:
                </p>
                <p className="text-text-light">
                  {course.subject === 'Science'
                    ? 'Examine the diagram carefully. Recall what living organisms need to survive, how plants convert solar energy, and how organisms interact in their habitats.'
                    : 'Focus on the direct mathematical definition. Ask yourself what operation or property applies here.'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      {showExplanation && (
        <div className="flex justify-end">
          <button data-quiz-next-btn="true" className="btn btn-primary" onClick={nextQuestion}>
            {currentQ < totalQuestions - 1 ? 'Next Question' : 'See Results'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
