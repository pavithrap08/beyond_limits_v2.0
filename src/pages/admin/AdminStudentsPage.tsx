import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Building2,
  Phone,
  GraduationCap,
  Calendar,
  AlertTriangle,
  Filter,
  Download,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { downloadCsv } from '../../utils/adminStore';

interface StudentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  age?: number;
  highestEducation?: string;
  disabilityCategory?: string;
  govtId?: string;
  institution?: string;
  verificationStatus?: string; // 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED'
  streakDays: number;
  totalPoints: number;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('all');
  const [search, setSearch] = useState('');
  const [disabilityFilter, setDisabilityFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchStudents = () => {
    api
      .adminGetAllUsers()
      .then((data: any) => {
        setStudents(data.filter((u: StudentUser) => u.role === 'student'));
      })
      .catch(() => setError('Failed to load students.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleVerify = async (userId: number, status: 'VERIFIED' | 'REJECTED') => {
    setProcessingId(userId);
    try {
      await api.adminVerifyUser(userId, status);
      setStudents((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, verificationStatus: status } : s))
      );
      setActionSuccessMessage(
        status === 'VERIFIED'
          ? `Student successfully verified and granted full access!`
          : `Student registration marked as rejected.`
      );
      setTimeout(() => setActionSuccessMessage(null), 3500);
    } catch {
      setError('Failed to update verification status.');
    } finally {
      setProcessingId(null);
    }
  };

  // Helper labels
  const getEducationLabel = (tier?: string) => {
    if (!tier) return 'Classes 6–12';
    if (tier.includes('PRIMARY')) return 'Classes 1–5 (Primary)';
    if (tier.includes('SECONDARY')) return 'Classes 6–12 (Secondary)';
    if (tier.includes('UNDERGRADUATE')) return 'UG College / Diploma';
    if (tier.includes('POSTGRADUATE')) return 'Postgraduate / PG';
    return 'Lifelong Learner';
  };

  const getDisabilityBadge = (disability?: string) => {
    switch (disability) {
      case 'BLIND':
        return { icon: '👁️', label: 'Blind (Voice First)', color: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/80 dark:text-purple-300' };
      case 'LOW_VISION':
        return { icon: '🔍', label: 'Low Vision', color: 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/80 dark:text-indigo-300' };
      case 'DEAF_HARD_OF_HEARING':
        return { icon: '🦻', label: 'Deaf / Captions', color: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/80 dark:text-blue-300' };
      case 'LOCOMOTOR_MOTOR':
        return { icon: '🦽', label: 'Locomotor / Motor', color: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/80 dark:text-teal-300' };
      case 'NEURODIVERGENT':
        return { icon: '🧠', label: 'Neurodivergent', color: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300' };
      default:
        return { icon: '🌟', label: 'General Support', color: 'bg-slate-100 text-slate-900 border-slate-300 dark:bg-slate-900 dark:text-slate-300' };
    }
  };

  const pendingCount = useMemo(
    () => students.filter((s) => s.verificationStatus === 'PENDING_VERIFICATION').length,
    [students]
  );

  const filtered = useMemo(() => {
    return students.filter((s) => {
      // Tab filter
      if (activeTab === 'pending' && s.verificationStatus !== 'PENDING_VERIFICATION') {
        return false;
      }
      // Disability category filter
      if (disabilityFilter !== 'all' && s.disabilityCategory !== disabilityFilter) {
        return false;
      }
      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const inName = s.name.toLowerCase().includes(q);
        const inEmail = s.email.toLowerCase().includes(q);
        const inPhone = s.phone?.toLowerCase().includes(q);
        const inUdid = s.govtId?.toLowerCase().includes(q);
        const inInst = s.institution?.toLowerCase().includes(q);
        if (!inName && !inEmail && !inPhone && !inUdid && !inInst) {
          return false;
        }
      }
      return true;
    });
  }, [students, activeTab, disabilityFilter, search]);

  const handleExportCsv = () => {
    const rowsToExport = filtered.length > 0 ? filtered : students;
    downloadCsv(
      `beyond-limits-students-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Student ID',
        'Full Name',
        'Email',
        'Phone',
        'Age',
        'Education Tier',
        'Disability Category',
        'Verification Status',
        'Govt UDID / Cert No',
        'Institution',
        'Learning Streak (Days)',
        'Total XP Points',
      ],
      rowsToExport.map((s) => [
        s.id,
        s.name,
        s.email,
        s.phone || '',
        s.age ?? '',
        getEducationLabel(s.highestEducation),
        s.disabilityCategory || 'GENERAL',
        s.verificationStatus || 'VERIFIED',
        s.govtId || '',
        s.institution || '',
        s.streakDays ?? 0,
        s.totalPoints ?? 0,
      ])
    );
    setActionSuccessMessage(`Exported ${rowsToExport.length} student records to CSV!`);
    setTimeout(() => setActionSuccessMessage(null), 3500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              Student Management & Verification
            </h1>
            <span className="badge badge-purple font-mono text-xs font-bold">
              {students.length} Total Registered
            </span>
          </div>
          <p className="text-sm text-text-light">
            Review student credentials, verify Government UDID / Disability certificates, and manage accessibility classifications.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={students.length === 0}
          className="btn btn-primary btn-sm self-start sm:self-center flex items-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Students CSV ({filtered.length})</span>
        </button>
      </div>

      {/* Notifications */}
      {actionSuccessMessage && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-400 text-emerald-800 dark:text-emerald-300 rounded-2xl text-sm font-semibold flex items-center gap-3 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Navigation Tabs (All vs Pending Queue) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'all'
                ? 'bg-purple-700 text-white shadow-md'
                : 'bg-card text-text-light hover:text-text border border-border'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All Students ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 relative ${
              activeTab === 'pending'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400'
                : 'bg-card text-text-light hover:text-text border border-border'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verification Queue</span>
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-rose-600 text-white animate-pulse">
                {pendingCount} Pending
              </span>
            )}
          </button>
        </div>

        {/* Disability filter dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <select
            value={disabilityFilter}
            onChange={(e) => setDisabilityFilter(e.target.value)}
            className="input h-10 text-xs font-semibold px-3 py-1 cursor-pointer"
          >
            <option value="all">All Disabilities</option>
            <option value="BLIND">Blind (Voice First)</option>
            <option value="LOW_VISION">Low Vision</option>
            <option value="DEAF_HARD_OF_HEARING">Deaf / Captions</option>
            <option value="LOCOMOTOR_MOTOR">Locomotor / Motor</option>
            <option value="NEURODIVERGENT">Neurodivergent</option>
            <option value="GENERAL">General Support</option>
          </select>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" aria-hidden="true" />
        <input
          type="search"
          className="input pl-10 bg-card border-border shadow-xs h-11"
          placeholder="Filter students by name, email, phone, UDID, or school..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search students"
        />
      </div>

      {/* Student Cards / Table */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <Users className="w-12 h-12 mx-auto text-text-muted opacity-40" />
          <p className="text-text font-bold text-base">
            {activeTab === 'pending'
              ? 'No pending accounts waiting for verification!'
              : 'No students found matching your search criteria.'}
          </p>
          <p className="text-text-muted text-xs">
            {activeTab === 'pending'
              ? 'All registered students have been reviewed and approved.'
              : 'Try clearing your search or disability filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((student) => {
            const badge = getDisabilityBadge(student.disabilityCategory);
            const isPending = student.verificationStatus === 'PENDING_VERIFICATION';
            const isRejected = student.verificationStatus === 'REJECTED';
            const isVerified = student.verificationStatus === 'VERIFIED' || !student.verificationStatus;
            const isProcessing = processingId === student.id;

            return (
              <div
                key={student.id}
                className={`card p-5 sm:p-6 border-2 transition-all rounded-3xl space-y-4 ${
                  isPending
                    ? 'border-amber-400 bg-amber-50/20 dark:bg-amber-950/20 shadow-md'
                    : isRejected
                    ? 'border-rose-300 bg-rose-50/20 dark:bg-rose-950/20'
                    : 'border-border bg-card hover:border-purple-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Student Main Info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-black text-text">{student.name}</span>

                      {/* Status Badge */}
                      {isPending && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-900 dark:text-amber-200 animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Pending Admin Verification</span>
                        </span>
                      )}
                      {isVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-900 dark:text-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Verified Learner</span>
                        </span>
                      )}
                      {isRejected && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-900 dark:text-rose-200">
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Verification Rejected</span>
                        </span>
                      )}

                      {/* Disability Tag */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.color}`}
                      >
                        <span aria-hidden="true">{badge.icon}</span>
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Contact & Demographics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs text-text-light pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-text-muted">Email:</span>
                        <span className="font-semibold text-text truncate">{student.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-text-muted" />
                        <span>{student.phone || 'Not provided'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-text-muted" />
                        <span>
                          Age <strong>{student.age ?? 16}</strong> yrs
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-text-muted" />
                        <span>{getEducationLabel(student.highestEducation)}</span>
                      </div>
                    </div>

                    {/* Credibility & Institutional Row */}
                    <div className="flex flex-wrap items-center gap-4 text-xs pt-1 border-t border-border/60">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-purple-600" />
                        <span className="text-text-muted">Govt UDID / Cert:</span>
                        {student.govtId ? (
                          <span className="font-mono font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-md border border-purple-200 dark:border-purple-800">
                            {student.govtId}
                          </span>
                        ) : (
                          <span className="text-text-muted italic">Not provided (Manual review)</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-text-muted" />
                        <span className="text-text-muted">Institution:</span>
                        <span className="font-medium text-text">
                          {student.institution || 'Independent Learner'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="badge badge-teal text-[11px] font-semibold">
                          🔥 {student.streakDays}-Day Streak
                        </span>
                        <span className="badge badge-lavender text-[11px] font-semibold">
                          ⭐ {student.totalPoints} Points
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Admin Actions */}
                  <div className="flex items-center gap-2 sm:self-center flex-shrink-0 pt-2 lg:pt-0">
                    {isPending ? (
                      <>
                        <button
                          onClick={() => handleVerify(student.id, 'VERIFIED')}
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                          title="Verify student and activate tailored disability accommodations"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve & Verify</span>
                        </button>

                        <button
                          onClick={() => handleVerify(student.id, 'REJECTED')}
                          disabled={isProcessing}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-300 font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                          title="Reject or flag incomplete credentials"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </>
                    ) : (
                      <>
                        {isRejected ? (
                          <button
                            onClick={() => handleVerify(student.id, 'VERIFIED')}
                            disabled={isProcessing}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Re-Approve</span>
                          </button>
                        ) : (
                          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-200 dark:border-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Active & Verified</span>
                          </span>
                        )}
                      </>
                    )}

                    <Link
                      to={`/admin/students/${student.id}`}
                      className="btn btn-outline text-xs px-3 py-2 rounded-xl flex items-center gap-1"
                      title="View full student progress details"
                    >
                      <span>Progress</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
