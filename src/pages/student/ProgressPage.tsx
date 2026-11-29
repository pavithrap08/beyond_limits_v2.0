import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  BarChart3,
  Award,
  ArrowRight,
  Mail,
} from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/apiClient';
import EmailProgressReportModal from '../../components/EmailProgressReportModal';
import { courses, lessons, quizzes, allAchievements } from '../../data/mockData';

export default function ProgressPage() {
  const { progress } = useProgress();
  const { settings } = useAccessibility();
  const { user } = useAuth();
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  // Compute statistics
  const totalLessons = lessons.length;
  const completedCount = progress.completedLessons.length;
  const completionPct = Math.round((completedCount / totalLessons) * 100);

  const quizStats = useMemo(() => {
    if (progress.quizAttempts.length === 0) return null;
    const totalScore = progress.quizAttempts.reduce((s, a) => s + a.score, 0);
    const totalQuestions = progress.quizAttempts.reduce((s, a) => s + a.totalQuestions, 0);
    const avgPct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    const best = Math.max(
      ...progress.quizAttempts.map((a) => Math.round((a.score / a.totalQuestions) * 100))
    );
    return { avgPct, best, total: progress.quizAttempts.length };
  }, [progress.quizAttempts]);

  // Topic-level performance across all quiz attempts
  const topicData = useMemo(() => {
    const map: Record<string, { correct: number; total: number }> = {};
    for (const attempt of progress.quizAttempts) {
      for (const [topic, scores] of Object.entries(attempt.topicScores)) {
        if (!map[topic]) map[topic] = { correct: 0, total: 0 };
        map[topic].correct += scores.correct;
        map[topic].total += scores.total;
      }
    }
    return Object.entries(map)
      .map(([topic, scores]) => ({
        topic,
        ...scores,
        pct: Math.round((scores.correct / scores.total) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [progress.quizAttempts]);

  // Course-level progress
  const courseData = courses.map((course) => {
    const courseLessons = lessons.filter((l) => l.courseId === course.id);
    const completed = courseLessons.filter((l) =>
      progress.completedLessons.includes(l.id)
    ).length;
    const pct = progress.courseProgress[course.id] || 0;
    return { course, completed, total: courseLessons.length, pct };
  });

  // Learning history (recent quiz attempts)
  const recentAttempts = [...progress.quizAttempts]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 10);

  const earnedAchievements = progress.achievements.filter((a) => a.earnedAt);
  const unearnedAchievements = allAchievements.filter(
    (a) => !earnedAchievements.find((ea) => ea.id === a.id)
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Your Progress</h1>
          <p className="text-text-light mt-1">Track your learning journey and growth.</p>
        </div>
        <button
          type="button"
          onClick={() => setEmailModalOpen(true)}
          className="btn btn-primary btn-sm self-start sm:self-center inline-flex items-center gap-1.5"
        >
          <Mail className="w-4 h-4" />
          <span>Email Progress Report</span>
        </button>
      </div>

      <EmailProgressReportModal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        studentName={user?.name || 'Student'}
        defaultEmail={user?.email || ''}
        onSend={(toEmail, note) => api.emailMyProgressReport({ toEmail, note })}
      />

      {/* Overview Stats */}
      <section aria-label="Learning overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <BookOpen className="w-6 h-6 text-teal mx-auto mb-2" aria-hidden="true" />
          <p className="text-2xl font-bold text-teal">{completedCount}</p>
          <p className="text-xs text-text-light mt-1">Lessons Completed</p>
        </div>
        <div className="card p-4 text-center">
          <TrendingUp className="w-6 h-6 text-teal mx-auto mb-2" aria-hidden="true" />
          <p className="text-2xl font-bold text-teal">{completionPct}%</p>
          <p className="text-xs text-text-light mt-1">Overall Progress</p>
        </div>
        <div className="card p-4 text-center">
          <BarChart3 className="w-6 h-6 text-teal mx-auto mb-2" aria-hidden="true" />
          <p className="text-2xl font-bold text-teal">{quizStats?.avgPct ?? 0}%</p>
          <p className="text-xs text-text-light mt-1">Avg Quiz Score</p>
        </div>
        <div className="card p-4 text-center">
          <Clock className="w-6 h-6 text-teal mx-auto mb-2" aria-hidden="true" />
          <p className="text-2xl font-bold text-teal">{progress.totalLearningMinutes}</p>
          <p className="text-xs text-text-light mt-1">Minutes Learned</p>
        </div>
      </section>

      {/* Course Progress */}
      <section aria-labelledby="course-progress-heading">
        <h2 id="course-progress-heading" className="text-lg font-semibold text-text mb-4">
          Course Progress
        </h2>
        <div className="space-y-3">
          {courseData.map(({ course, completed, total, pct }) => (
            <div key={course.id} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-text text-sm">{course.title}</h3>
                  {pct >= 100 && (
                    <CheckCircle2 className="w-4 h-4 text-success" aria-label="Completed" />
                  )}
                </div>
                <span className="text-sm text-text-light">
                  {completed}/{total} lessons
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${pct}%` }}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${course.title} progress: ${pct}%`}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-text-light">{pct}%</span>
                {pct < 100 && (
                  <Link
                    to={`/student/lesson/${course.lessons[0]}`}
                    className="text-xs text-teal font-medium hover:underline"
                  >
                    {pct > 0 ? 'Continue' : 'Start'}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Topic Performance */}
      {topicData.length > 0 && (
        <section aria-labelledby="topic-heading">
          <h2 id="topic-heading" className="text-lg font-semibold text-text mb-4">
            Topic Performance
          </h2>
          <div className="card p-5">
            <div className="space-y-4">
              {topicData.map(({ topic, correct, total, pct }) => (
                <div key={topic}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-text capitalize font-medium">
                      {topic.replace(/-/g, ' ')}
                    </span>
                    <span className="text-text-light">
                      {correct}/{total} correct ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                      style={{
                        width: `${Math.max(pct, 8)}%`,
                        backgroundColor:
                          pct >= 80 ? '#2E7D5B' : pct >= 60 ? '#C4841D' : '#C94040',
                      }}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${topic} performance`}
                    >
                      <span className="text-white text-xs font-semibold">
                        {pct}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quiz History */}
      {recentAttempts.length > 0 && (
        <section aria-labelledby="history-heading">
          <h2 id="history-heading" className="text-lg font-semibold text-text mb-4">
            Recent Quiz Results
          </h2>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-3 text-text-light font-medium">Quiz</th>
                    <th className="text-left px-4 py-3 text-text-light font-medium">Score</th>
                    <th className="text-left px-4 py-3 text-text-light font-medium hidden sm:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAttempts.map((attempt, i) => {
                    const quiz = quizzes.find((q) => q.id === attempt.quizId);
                    const pct = Math.round(
                      (attempt.score / attempt.totalQuestions) * 100
                    );
                    return (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 text-text">{quiz?.title || attempt.quizId}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`badge ${
                              pct >= 80
                                ? 'badge-success'
                                : pct >= 60
                                  ? 'badge-warning'
                                  : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {pct}% ({attempt.score}/{attempt.totalQuestions})
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-light hidden sm:table-cell">
                          {new Date(attempt.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Achievements */}
      {settings.showAchievements && (
        <section aria-labelledby="achievements-heading">
          <h2 id="achievements-heading" className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-teal" aria-hidden="true" />
            Achievements
          </h2>

          {earnedAchievements.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-text-light mb-3">Earned</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {earnedAchievements.map((a) => (
                  <div key={a.id} className="card flex items-center gap-3 p-3 border-success/30 bg-green-50/30">
                    <span className="text-2xl" role="img" aria-label={a.title}>
                      {a.icon}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-text">{a.title}</p>
                      <p className="text-xs text-text-light">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {unearnedAchievements.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-text-light mb-3">Still to Earn</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {unearnedAchievements.map((a) => (
                  <div key={a.id} className="card flex items-center gap-3 p-3 opacity-50">
                    <span className="text-2xl grayscale" role="img" aria-label={a.title}>
                      {a.icon}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-text">{a.title}</p>
                      <p className="text-xs text-text-light">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Empty State */}
      {completedCount === 0 && progress.quizAttempts.length === 0 && (
        <div className="card text-center py-12">
          <TrendingUp className="w-12 h-12 text-text-light mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-text mb-2">No Progress Yet</h2>
          <p className="text-text-light mb-6">
            Start a course and your progress will appear here.
          </p>
          <Link to="/student/learn" className="btn btn-primary">
            Browse Courses
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
