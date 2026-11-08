import { useParams, Link } from 'react-router-dom';
import { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { quizzes, courses } from '../../data/mockData';
import { useProgress } from '../../hooks/useProgress';
import type { QuizAttempt } from '../../types';
import { generateRecommendations, getRecommendationMeta } from '../../services/recommendationService';

type QuizState = 'taking' | 'reviewing' | 'results';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { progress, submitQuizAttempt } = useProgress();

  const quiz = useMemo(() => quizzes.find((q) => q.id === id), [id]);
  const course = useMemo(
    () => (quiz ? courses.find((c) => c.id === quiz.courseId) : null),
    [quiz]
  );

  const [state, setState] = useState<QuizState>('taking');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);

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

  const question = quiz.questions[currentQ];
  const selectedAnswer = answers[question?.id];
  const isCorrect = selectedAnswer === question?.correctOptionId;
  const totalQuestions = quiz.questions.length;

  const selectAnswer = (questionId: string, optionId: string) => {
    if (state !== 'taking') return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    setShowHint(false);
    if (currentQ < totalQuestions - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let score = 0;
    const topicScores: Record<string, { correct: number; total: number }> = {};

    for (const q of quiz.questions) {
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
    setAttempt(quizAttempt);
    setState('results');
  };

  const retakeQuiz = () => {
    setAnswers({});
    setCurrentQ(0);
    setShowExplanation(false);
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
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
              passed ? 'bg-green-50' : 'bg-amber-50'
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
          return (
            <div key={q.id} className="card">
              <div className="flex items-start gap-3 mb-3">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-sage text-teal text-sm font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <h2 className="text-text font-medium">{q.text}</h2>
              </div>
              <div className="space-y-2 ml-10">
                {q.options.map((opt) => {
                  const isSelected = opt.id === userAnswer;
                  const isCorrectOpt = opt.id === q.correctOptionId;
                  let optStyle = 'border-border bg-white';
                  if (isCorrectOpt) optStyle = 'border-success bg-green-50';
                  else if (isSelected && !correct) optStyle = 'border-error bg-red-50';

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
        <p className="text-text-light text-sm mt-1">{quiz.description}</p>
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
        <h2 id={`question-${question.id}`} className="text-lg font-medium text-text mb-5">
          {question.text}
        </h2>

        <fieldset>
          <legend className="sr-only">Answer options for: {question.text}</legend>
          <div className="space-y-3">
            {question.options.map((option) => {
              const isSelected = selectedAnswer === option.id;
              const isCorrectOpt = option.id === question.correctOptionId;

              let optStyle = 'border-border hover:border-teal/50 hover:bg-sage/10 cursor-pointer';
              if (showExplanation) {
                if (isCorrectOpt) {
                  optStyle = 'border-success bg-green-50 cursor-default';
                } else if (isSelected) {
                  optStyle = 'border-error bg-red-50 cursor-default';
                } else {
                  optStyle = 'border-border opacity-60 cursor-default';
                }
              } else if (isSelected) {
                optStyle = 'border-teal bg-sage/20 cursor-pointer';
              }

              return (
                <button
                  key={option.id}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${optStyle} flex items-center gap-3`}
                  onClick={() => selectAnswer(question.id, option.id)}
                  disabled={showExplanation}
                  aria-pressed={isSelected}
                >
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      showExplanation && isCorrectOpt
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
                  <span className="text-sm">{option.text}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Feedback & Step-by-Step Guidance */}
        {showExplanation && (
          <div
            className={`mt-5 p-4 rounded-xl ${
              isCorrect ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'
            } animate-fade-in`}
            role="alert"
          >
            <p className={`font-semibold text-sm mb-1 ${isCorrect ? 'text-green-800' : 'text-amber-800'}`}>
              {isCorrect ? '✓ Correct!' : '✗ Not quite right'}
            </p>
            <p className={`text-sm ${isCorrect ? 'text-green-700' : 'text-amber-700'}`}>
              {question.explanation}
            </p>

            {!isCorrect && (
              <div className="mt-3 p-3 rounded-lg bg-white/80 border border-amber-200 text-xs text-text space-y-1">
                <p className="font-semibold text-amber-900 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Step-by-Step Guidance:
                </p>
                <p className="text-text-light">1. Read the exact question prompt and identify terms like inverse, equation, or variable.</p>
                <p className="text-text-light">2. Remember that making mistakes is a normal, healthy part of learning — the adaptive engine will adjust your practice path automatically.</p>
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
                <p className="font-semibold text-amber-900 flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Hint:
                </p>
                <p className="text-text-light">Focus on the direct mathematical definition. Ask yourself: does this expression include an equals sign, or is it an operation that reverses another?</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      {showExplanation && (
        <div className="flex justify-end">
          <button className="btn btn-primary" onClick={nextQuestion}>
            {currentQ < totalQuestions - 1 ? 'Next Question' : 'See Results'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
