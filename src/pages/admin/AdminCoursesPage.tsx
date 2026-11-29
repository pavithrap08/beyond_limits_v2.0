import { useEffect, useState } from 'react';
import { BookOpen, Clock, Sparkles, Plus, Trash2, CheckCircle2, X } from 'lucide-react';
import { api } from '../../services/apiClient';
import { courses as fallbackCourses } from '../../data/mockData';
import {
  getCustomCourses,
  addCustomCourse,
  deleteCustomCourse,
  type CustomCourse,
} from '../../utils/adminStore';

export default function AdminCoursesPage() {
  const [backendCourses, setBackendCourses] = useState<CustomCourse[]>([]);
  const [customCourses, setCustomCourses] = useState<CustomCourse[]>(() => getCustomCourses());
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add Course Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [level, setLevel] = useState('Beginner');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [description, setDescription] = useState('');

  useEffect(() => {
    const coreCourses: CustomCourse[] = fallbackCourses.map((c) => ({
      id: c.id,
      title: c.title,
      subject: c.subject,
      level: c.level,
      estimatedMinutes: c.estimatedHours * 60,
      description: c.description,
    }));

    api
      .getCourses()
      .then((data: any) => {
        if (Array.isArray(data) && data.length > 0) {
          const seenIds = new Set(data.map((c: CustomCourse) => c.id));
          const seenTitles = new Set(data.map((c: CustomCourse) => c.title.toLowerCase()));
          const merged = [
            ...data,
            ...coreCourses.filter(
              (c) => !seenIds.has(c.id) && !seenTitles.has(c.title.toLowerCase())
            ),
          ];
          setBackendCourses(merged);
        } else {
          setBackendCourses(coreCourses);
        }
      })
      .catch(() => {
        setBackendCourses(coreCourses);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const created = addCustomCourse({
      title: title.trim(),
      subject,
      level,
      estimatedMinutes: Number(estimatedMinutes) || 30,
      description: description.trim(),
    });
    setCustomCourses((prev) => [created, ...prev]);
    api
      .adminCreateCourse({
        id: created.id,
        title: created.title,
        subject: created.subject,
        level: created.level,
        estimatedMinutes: created.estimatedMinutes,
        description: created.description,
      })
      .catch(() => {});
    setTitle('');
    setDescription('');
    setEstimatedMinutes(30);
    setShowForm(false);
    setToast(`Course "${created.title}" published to curriculum!`);
    setTimeout(() => setToast(null), 3500);
  };

  const handleDeleteCustom = (id: string) => {
    deleteCustomCourse(id);
    setCustomCourses((prev) => prev.filter((c) => c.id !== id));
    api.adminDeleteCourse(id).catch(() => {});
  };

  const allCourses = [...customCourses, ...backendCourses];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-text">Course Curriculum</h1>
            <span className="badge badge-lavender font-mono text-xs">
              {allCourses.length} Active Courses
            </span>
          </div>
          <p className="text-sm text-text-light">
            Add new inclusive courses or review existing modules available to students
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn btn-primary btn-sm self-start sm:self-center flex items-center gap-1.5"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Cancel' : 'Add New Course'}</span>
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-400 text-emerald-950 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Add New Course Form */}
      {showForm && (
        <form onSubmit={handleAddCourse} className="card border-2 border-purple-400 space-y-4">
          <h2 className="text-base font-extrabold text-text flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-600" />
            <span>Create New Inclusive Course</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Course Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Everyday Money & Budgeting"
                className="input"
              />
            </div>

            <div>
              <label className="label">Subject Category</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="input"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English &amp; Literacy</option>
                <option value="Digital Literacy">Digital Literacy</option>
                <option value="Life Skills">Life Skills</option>
                <option value="Creative Arts">Creative Arts</option>
                <option value="Sign Language">Indian Sign Language (ISL)</option>
              </select>
            </div>

            <div>
              <label className="label">Difficulty Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="input"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="label">Estimated Duration (Minutes)</label>
              <input
                type="number"
                min={10}
                max={600}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Course Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will master in bite-sized accessible missions..."
              className="input resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Sparkles className="w-4 h-4" />
              <span>Publish Course</span>
            </button>
          </div>
        </form>
      )}

      {/* Courses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {allCourses.map((course) => (
          <div key={course.id} className="card card-interactive border-border bg-card p-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center text-teal flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-text mb-1">{course.title}</h3>
                  {course.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(course.id)}
                      className="p-1 rounded-lg hover:bg-rose-100 text-text-light hover:text-rose-700 cursor-pointer"
                      title="Delete custom course"
                      aria-label={`Delete ${course.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-text-light line-clamp-2 mb-3">{course.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="badge badge-teal uppercase font-semibold text-[10px]">
                    {course.subject}
                  </span>
                  <span className="badge badge-lavender uppercase font-semibold text-[10px]">
                    {course.level}
                  </span>
                  {course.isCustom && (
                    <span className="badge badge-amber text-[10px]">Admin Added</span>
                  )}
                  <span className="inline-flex items-center gap-1 text-text-light text-[11px]">
                    <Clock className="w-3 h-3" />
                    {course.estimatedMinutes} mins
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
