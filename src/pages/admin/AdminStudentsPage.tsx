import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, ArrowRight, TrendingUp } from 'lucide-react';
import { api } from '../../services/apiClient';

interface StudentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  streakDays: number;
  totalPoints: number;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.adminGetAllUsers()
      .then((data: any) => {
        setStudents(data.filter((u: StudentUser) => u.role === 'student'));
      })
      .catch(() => setError('Failed to load students.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-text">All Students</h1>
            <span className="badge badge-lavender font-mono text-xs">{students.length} Total</span>
          </div>
          <p className="text-sm text-text-light">
            View student learning progress, quiz attempts, and personalized achievements
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" aria-hidden="true" />
        <input
          type="search"
          className="input pl-10 bg-card border-border shadow-xs"
          placeholder="Filter students by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search students"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-12 h-12 mx-auto mb-3 text-text-light/40" />
          <p className="text-text-light text-sm">
            {search ? 'No students found matching your criteria.' : 'No students found in the database.'}
          </p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-purple-50/70 border-b border-border">
                <tr className="text-left text-xs uppercase tracking-wider text-text-light">
                  <th className="px-5 py-3.5 font-bold">Student Name</th>
                  <th className="px-5 py-3.5 font-bold">Email Address</th>
                  <th className="px-5 py-3.5 font-bold">Streak</th>
                  <th className="px-5 py-3.5 font-bold">Total Points</th>
                  <th className="px-5 py-3.5 font-bold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-purple-50/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-700 to-fuchsia-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-text">{student.name}</p>
                          <p className="text-[11px] text-text-light">User ID #{student.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-text-light">{student.email}</td>
                    <td className="px-5 py-4">
                      <span className="badge badge-teal">🔥 {student.streakDays} days</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 font-semibold text-teal">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{student.totalPoints} pts</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="btn btn-sm btn-outline inline-flex items-center gap-1"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
