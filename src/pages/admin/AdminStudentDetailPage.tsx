import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Award,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Flame,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { downloadCsv } from '../../utils/adminStore';
import EmailProgressReportModal from '../../components/EmailProgressReportModal';

interface LessonProgress {
  id: number;
  userId: number;
  lessonId: string;
  completed: boolean;
  completedSections: string;
}

interface QuizAttempt {
  id: number;
  userId: number;
  quizId: string;
  score: number;
  passed: boolean;
}

interface StudentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  age?: number;
  disabilityCategory?: string;
  govtId?: string;
  institution?: string;
  verificationStatus?: string;
  streakDays: number;
  totalPoints: number;
}

export default function AdminStudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    const userId = parseInt(id, 10);
    Promise.all([
      api.adminGetAllUsers(),
      api.adminGetStudentProgress(userId),
      api.adminGetStudentQuizAttempts(userId),
    ])
      .then(([users, prog, att]) => {
        const found = (users as StudentUser[]).find((u: StudentUser) => u.id === userId);
        setStudent(found || null);
        setProgress(prog as LessonProgress[]);
        setAttempts(att as QuizAttempt[]);
      })
      .catch(() => setError('Failed to load student details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="max-w-2xl space-y-4">
        <Link to="/admin/students" className="btn btn-ghost flex items-center gap-1 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
        <div className="card text-center py-10">
          <p className="text-error">{error || 'Student profile not found.'}</p>
        </div>
      </div>
    );
  }

  const completedLessons = progress.filter((p) => p.completed);
  const avgScore = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : 0;

  const handleExportStudentReport = () => {
    downloadCsv(
      `student-report-${student.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
      [
        'Student ID',
        'Name',
        'Email',
        'Category',
        'Verification Status',
        'Institution',
        'Govt UDID',
        'Learning Streak (Days)',
        'Total XP Points',
        'Lessons Completed',
        'Quiz Attempts',
        'Average Quiz Score (%)',
      ],
      [
        [
          student.id,
          student.name,
          student.email,
          student.disabilityCategory || 'GENERAL',
          student.verificationStatus || 'VERIFIED',
          student.institution || '',
          student.govtId || '',
          student.streakDays,
          student.totalPoints,
          completedLessons.length,
          attempts.length,
          avgScore,
        ],
      ]
    );
  };

  const streakDaysVisual = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const activeFlameCount = Math.min(7, Math.max(0, student.streakDays || 0));

  return (
    <div className="animate-fade-in space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/students"
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5 text-text-light hover:text-text"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Students</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEmailModalOpen(true)}
            className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
          >
            <Mail className="w-4 h-4" />
            <span>Email Progress Report</span>
          </button>
          <button
            type="button"
            onClick={handleExportStudentReport}
            className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export Student Report (CSV)</span>
          </button>
        </div>
      </div>

      <EmailProgressReportModal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        studentName={student.name}
        defaultEmail={student.email}
        onSend={(toEmail, note) => api.adminEmailStudentReport(student.id, { toEmail, note })}
      />

      {/* Student Profile Card */}
      <div className="card border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-800 via-purple-700 to-fuchsia-600 text-white font-bold text-3xl flex items-center justify-center shadow-lg shadow-purple-900/15 flex-shrink-0">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-text">{student.name}</h1>
              <span className="badge badge-success text-xs">Active Student</span>
            </div>
            <p className="text-sm font-mono text-text-light mt-0.5">{student.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="badge badge-teal">🔥 {student.streakDays}-Day Streak</span>
              <span className="badge badge-lavender">⭐ {student.totalPoints} Learning Points</span>
              <span className="badge" style={{ background: '#faf5ff', color: '#6b21a8', border: '1px solid #e9d5ff' }}>
                Account ID #{student.id}
              </span>
            </div>
          </div>
        </div>

        {/* Aggregate Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-border text-center">
          <div>
            <p className="text-3xl font-extrabold text-amber-500 flex items-center justify-center gap-1">
              <Flame className="w-6 h-6 text-amber-500" />
              <span>{student.streakDays}d</span>
            </p>
            <p className="text-xs text-text-light mt-1 font-medium">Learning Streak</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-teal">{completedLessons.length}</p>
            <p className="text-xs text-text-light mt-1 font-medium">Completed Lessons</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-purple-700">{attempts.length}</p>
            <p className="text-xs text-text-light mt-1 font-medium">Quiz Attempts</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-fuchsia-700">{avgScore}%</p>
            <p className="text-xs text-text-light mt-1 font-medium">Average Score</p>
          </div>
        </div>

        {/* 7-Day Learning Streak Tracker & Credentials */}
        <div className="mt-6 pt-5 border-t border-border/60 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>7-Day Consistency Streak ({student.streakDays} Days Active)</span>
            </p>
            <div className="grid grid-cols-7 gap-2 text-center">
              {streakDaysVisual.map((day, idx) => {
                const active = idx < activeFlameCount;
                return (
                  <div
                    key={day}
                    className={`py-2 rounded-xl border text-xs font-bold ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-xs'
                        : 'bg-card text-text-light border-border/50 opacity-60'
                    }`}
                  >
                    <span className="block text-sm">{active ? '🔥' : '·'}</span>
                    <span className="text-[10px]">{day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-1.5 text-xs">
            <p className="font-extrabold uppercase tracking-wider text-purple-900 flex items-center gap-1.5 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Learner Profile &amp; Credentials</span>
            </p>
            <p className="text-text-light">
              <strong className="text-text">Category:</strong> {student.disabilityCategory || 'GENERAL'}
            </p>
            <p className="text-text-light">
              <strong className="text-text">Verification:</strong> {student.verificationStatus || 'VERIFIED'}
            </p>
            <p className="text-text-light">
              <strong className="text-text">Institution:</strong> {student.institution || 'Independent Learner'}
            </p>
            {student.govtId && (
              <p className="text-text-light font-mono">
                <strong className="text-text font-sans">UDID / Cert:</strong> {student.govtId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Progress & Quizzes Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Lesson Progress */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-teal" />
            <h2 className="font-bold text-text text-base">Lesson Progress</h2>
          </div>
          {progress.length === 0 ? (
            <p className="text-sm text-text-light">No lessons recorded yet for this student.</p>
          ) : (
            <div className="space-y-3">
              {progress.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-border bg-purple-50/30"
                >
                  <div className="flex items-center gap-2.5">
                    {p.completed ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-text">{p.lessonId}</span>
                  </div>
                  <span className={`badge ${p.completed ? 'badge-success' : 'badge-warning'}`}>
                    {p.completed ? 'Mastered' : 'In Progress'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quiz Attempts */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-teal" />
            <h2 className="font-bold text-text text-base">Quiz Assessment History</h2>
          </div>
          {attempts.length === 0 ? (
            <p className="text-sm text-text-light">No quiz attempts submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {attempts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-border bg-purple-50/30"
                >
                  <div className="flex items-center gap-2.5">
                    {a.passed ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-sm font-medium text-text">{a.quizId}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm" style={{ color: a.passed ? '#059669' : '#dc2626' }}>
                      {a.score}%
                    </span>
                    <span className={`badge text-[11px] ${a.passed ? 'badge-success' : 'badge-warning'}`}>
                      {a.passed ? 'Passed' : 'Needs Practice'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
