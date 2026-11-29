import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Award,
  TrendingUp,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Trophy,
  Download,
  Flame,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { useAuth } from '../../hooks/useAuth';
import { downloadCsv } from '../../utils/adminStore';

interface Stats {
  totalUsers: number;
  totalStudents: number;
  totalLessonsCompleted: number;
  averageQuizScore: number;
}

interface StudentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  streakDays: number;
  totalPoints: number;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, usersData] = await Promise.all([
          api.adminGetStats(),
          api.adminGetAllUsers(),
        ]);
        setStats(statsData);
        setStudents((usersData as StudentUser[]).filter((u: StudentUser) => u.role === 'student'));
      } catch (err: any) {
        setError('Failed to load live admin data from Spring Boot backend.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = stats
    ? [
        { label: 'Total Students', value: stats.totalStudents, icon: Users, color: '#7c3aed', bg: '#f3e8ff' },
        { label: 'Lessons Completed', value: stats.totalLessonsCompleted, icon: BookOpen, color: '#059669', bg: '#d1fae5' },
        { label: 'Avg Quiz Score', value: `${stats.averageQuizScore}%`, icon: Award, color: '#9333ea', bg: '#fae8ff' },
        { label: 'Platform Users', value: stats.totalUsers, icon: TrendingUp, color: '#2563eb', bg: '#dbeafe' },
      ]
    : [];

  const leaderboard = useMemo(
    () =>
      [...students].sort(
        (a, b) => (b.totalPoints || 0) - (a.totalPoints || 0) || (b.streakDays || 0) - (a.streakDays || 0)
      ),
    [students]
  );

  const maxPoints = Math.max(100, leaderboard[0]?.totalPoints || 100);

  const handleExportLeaderboardCsv = () => {
    downloadCsv(
      `beyond-limits-students-leaderboard-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Rank', 'Student ID', 'Name', 'Email', 'Learning Streak (Days)', 'Total XP Points'],
      leaderboard.map((s, idx) => [idx + 1, s.id, s.name, s.email, s.streakDays, s.totalPoints])
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-text-light text-sm">Connecting to Admin API…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white relative overflow-hidden shadow-lg shadow-purple-900/10">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-purple-200" />
            Administrator Control Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || 'Administrator'}
          </h1>
          <p className="text-purple-200 text-sm mt-1 max-w-xl">
            Monitor student accessibility engagement, quiz mastery scores, and system-wide adaptive learning progression.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card card-interactive border-border bg-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-text-light">{card.label}</p>
                    <p className="text-2xl sm:text-3xl font-bold text-text mt-1">{card.value}</p>
                  </div>
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: card.bg }}
                  >
                    <Icon className="w-5 h-5" style={{ color: card.color }} aria-hidden="true" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Leaderboard (Ranked by XP & Learning Streak) */}
      <div className="card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Student Leaderboard</span>
              <span className="badge badge-amber text-[11px]">Top Learners by XP &amp; Streak</span>
            </h2>
            <p className="text-xs text-text-light">
              Live ranking of students by learning points and daily consistency
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleExportLeaderboardCsv}
              disabled={leaderboard.length === 0}
              className="btn btn-sm btn-outline flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <Link
              to="/admin/students"
              className="btn btn-sm btn-primary flex items-center gap-1.5"
            >
              <span>All Students</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <div className="text-center py-8 text-text-light">
            <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No students registered in database yet.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {leaderboard.slice(0, 8).map((student, idx) => {
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
              const pct = Math.max(8, Math.round(((student.totalPoints || 0) / maxPoints) * 100));
              return (
                <div
                  key={student.id}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    idx === 0
                      ? 'bg-amber-50/70 border-amber-300'
                      : idx < 3
                        ? 'bg-purple-50/50 border-purple-200'
                        : 'bg-card border-border/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-8 text-center font-black text-base shrink-0">{medal}</span>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-700 to-fuchsia-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {student.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-text truncate">{student.name}</span>
                        <span className="text-[11px] font-mono text-text-light truncate">
                          {student.email}
                        </span>
                      </div>
                      <div className="mt-1.5 w-full max-w-xs h-2 rounded-full bg-purple-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-600 to-amber-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="badge badge-teal inline-flex items-center gap-1">
                      <Flame className="w-3 h-3 text-amber-500" />
                      {student.streakDays}d Streak
                    </span>
                    <span className="badge badge-amber font-black">
                      ⭐ {student.totalPoints} XP
                    </span>
                    <Link
                      to={`/admin/students/${student.id}`}
                      className="btn btn-sm btn-ghost text-teal hover:bg-purple-100"
                    >
                      Report →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Students Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-text flex items-center gap-2">
              <Users className="w-5 h-5 text-teal" />
              Registered Students
            </h2>
            <p className="text-xs text-text-light">Students actively learning on Beyond Limits</p>
          </div>
          <Link
            to="/admin/students"
            className="btn btn-sm btn-outline flex items-center gap-1.5"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {students.length === 0 ? (
          <div className="text-center py-10 text-text-light">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No students registered in database yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 font-semibold text-text-light">Learner</th>
                  <th className="pb-3 font-semibold text-text-light">Email</th>
                  <th className="pb-3 font-semibold text-text-light">Streak</th>
                  <th className="pb-3 font-semibold text-text-light">Points</th>
                  <th className="pb-3 font-semibold text-text-light text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {students.slice(0, 5).map((student) => (
                  <tr key={student.id} className="hover:bg-purple-50/50 transition-colors">
                    <td className="py-3 font-medium text-text">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-700 to-fuchsia-600 text-white font-bold text-xs flex items-center justify-center">
                          {student.name.charAt(0)}
                        </div>
                        <span>{student.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-text-light font-mono text-xs">{student.email}</td>
                    <td className="py-3">
                      <span className="badge badge-teal">🔥 {student.streakDays}d</span>
                    </td>
                    <td className="py-3 font-semibold text-teal">{student.totalPoints} pts</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="btn btn-sm btn-ghost text-teal hover:bg-purple-100"
                      >
                        Inspect Progress
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Information Note */}
      <div className="rounded-xl p-4 bg-purple-50 border border-purple-200 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-teal mt-0.5 flex-shrink-0" />
        <div className="text-xs text-text-light">
          <strong className="text-text block mb-0.5">Two-Level Role Protection Active</strong>
          Students have secured access to interactive lessons, quizzes, and accessibility adjustments.
          Administrators maintain continuous access to learner records, performance diagnostics, and system analytics.
        </div>
      </div>
    </div>
  );
}
