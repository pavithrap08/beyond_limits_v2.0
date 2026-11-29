import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock,
  BookOpen,
  Calculator,
  FlaskConical,
  Monitor,
  Heart,
  Palette,
  CheckCircle2,
  Filter,
  X,
  Play,
  ArrowRight,
  Sparkles,
  Volume2,
  Mic,
} from 'lucide-react';
import { courses, lessons } from '../../data/mockData';
import { useProgress } from '../../hooks/useProgress';
import { useAgeEducationRecommendations } from '../../hooks/useAgeEducationRecommendations';
import { useVoiceNavigation } from '../../hooks/useVoiceNavigation';
import { getCustomCourses } from '../../utils/adminStore';

const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Calculator,
  BookOpen,
  FlaskConical,
  Monitor,
  Heart,
  Palette,
};

// Rich Visual subject fallback and category metadata (Amazon-style visual showcase)
const courseVisuals: Record<string, { image: string; tag: string; emoji: string }> = {
  'math-foundations': {
    image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    tag: 'Numbers & Spatial Logic',
    emoji: '📐',
  },
  'english-communication': {
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    tag: 'Reading & Expression',
    emoji: '📖',
  },
  'science-world': {
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
    tag: 'Nature & Discovery',
    emoji: '🔬',
  },
  'digital-literacy': {
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    tag: 'Computers & Web Safety',
    emoji: '💻',
  },
  'life-skills': {
    image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80',
    tag: 'Daily Living & Planning',
    emoji: '🌱',
  },
  'creative-arts': {
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    tag: 'Sensory Art & Colors',
    emoji: '🎨',
  },
};

const subjects = ['All', ...new Set(courses.map((c) => c.subject))];
const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function LearnPage() {
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [level, setLevel] = useState('All');
  const { progress } = useProgress();
  const { age, recommendedCourses } = useAgeEducationRecommendations();
  const { isListening, startListening, stopListening, dialogueState } = useVoiceNavigation();

  const allCourses = useMemo(() => {
    const customMapped = getCustomCourses().map((c) => ({
      id: c.id,
      title: c.title,
      subject: c.subject,
      level: (c.level as 'Beginner' | 'Intermediate' | 'Advanced') || 'Beginner',
      description: c.description,
      estimatedHours: Math.max(1, Math.round((c.estimatedMinutes || 30) / 60)),
      lessonCount: 1,
      lessons: ['math-1'],
      quizIds: ['quiz-math-1'],
      icon: 'BookOpen',
      color: '#7c3aed',
      imageUrl: undefined,
      badge: 'New Admin Course',
    }));
    return [...customMapped, ...courses];
  }, []);

  const filtered = useMemo(() => {
    return allCourses.filter((course) => {
      const matchesSearch =
        !search ||
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.description.toLowerCase().includes(search.toLowerCase()) ||
        course.subject.toLowerCase().includes(search.toLowerCase());
      const matchesSubject = subject === 'All' || course.subject === subject;
      const matchesLevel = level === 'All' || course.level === level;
      return matchesSearch && matchesSubject && matchesLevel;
    });
  }, [allCourses, search, subject, level]);

  return (
    <div className="space-y-7 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-teal" />
            <span>My Lessons & Courses</span>
          </h1>
          <p className="text-text-light text-sm sm:text-base mt-1">
            Visual, bite-sized learning designed for self-paced accessibility and neurodivergent minds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-teal px-3 py-1.5 text-xs font-bold shadow-xs">
            ✨ {allCourses.length} Available Subjects
          </span>
        </div>
      </div>

      {/* Interactive Voice Subject Prompt Banner */}
      <div
        className={`p-4 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all ${
          dialogueState === 'awaiting_subject'
            ? 'bg-gradient-to-r from-purple-900 via-fuchsia-900 to-indigo-900 border-amber-300 ring-2 ring-amber-300/60 text-white'
            : 'bg-gradient-to-r from-purple-950 to-indigo-950 border-purple-400/40 text-white'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
              isListening
                ? 'bg-gradient-to-tr from-pink-500 to-fuchsia-500 animate-pulse ring-4 ring-pink-300'
                : 'bg-white/15'
            }`}
          >
            <Mic className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1.5">
              <span>{isListening ? 'Listening for your subject...' : 'Voice Subject Picker Ready'}</span>
              {dialogueState === 'awaiting_subject' && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-purple-950 font-black text-[10px]">
                  Awaiting Subject
                </span>
              )}
            </p>
            <p className="text-sm font-semibold text-purple-100">
              Say: &ldquo;Math&rdquo;, &ldquo;Science&rdquo;, &ldquo;English&rdquo;, &ldquo;Digital Literacy&rdquo;, or &ldquo;Life Skills&rdquo; to open a lesson hands-free
            </p>
          </div>
        </div>
        <button
          onClick={isListening ? stopListening : startListening}
          className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto ${
            isListening
              ? 'bg-pink-500 hover:bg-pink-600 text-white animate-pulse'
              : 'bg-amber-400 hover:bg-amber-300 text-purple-950'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>{isListening ? 'Listening... Tap to Stop' : 'Speak Subject'}</span>
        </button>
      </div>

      {/* Search and Filters with Separated, Non-Colliding Layout */}
      <div className="card p-5 space-y-4 border-purple-200/60 bg-card shadow-sm">
        {/* Search Bar with Guaranteed Padding & Clear Spacing */}
        <div className="relative flex items-center">
          <div className="absolute left-4 pointer-events-none flex items-center justify-center text-teal z-10">
            <Search className="w-5 h-5 text-teal" aria-hidden="true" />
          </div>
          <input
            type="search"
            className="input w-full text-sm sm:text-base transition-all rounded-xl border-2 border-border focus:border-teal focus:ring-3 focus:ring-purple-400/20"
            style={{
              paddingLeft: '3.25rem',
              paddingRight: search ? '2.75rem' : '1rem',
              paddingTop: '0.75rem',
              paddingBottom: '0.75rem',
            }}
            placeholder="Search courses by title, subject, or keyword (e.g. math, space, art)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search courses"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 p-1 rounded-lg text-text-light hover:text-text hover:bg-purple-100 transition-colors"
              aria-label="Clear search input"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Subject Chips Filter (Amazon-style category pills) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
          <span className="text-xs font-bold text-text-light uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5 text-teal" />
            Subject:
          </span>
          {subjects.map((s) => {
            const isSelected = subject === s;
            return (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-700 to-teal text-white shadow-sm scale-105'
                    : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200/60'
                }`}
              >
                {s === 'All' ? '🌟 All Subjects' : s}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="level-filter" className="sr-only">Filter by level</label>
            <select
              id="level-filter"
              className="input w-auto py-1.5 px-3 text-xs font-semibold rounded-xl border border-border"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l === 'All' ? '🎯 All Levels' : `Level: ${l}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-text-light font-medium px-1">
        <span>
          Showing <strong className="text-text">{filtered.length}</strong> of {courses.length} courses
        </span>
        {(search || subject !== 'All' || level !== 'All') && (
          <button
            onClick={() => {
              setSearch('');
              setSubject('All');
              setLevel('All');
            }}
            className="text-teal hover:underline font-bold"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Results Grid — Amazon E-Commerce Style Visual Cards */}
      {filtered.length === 0 ? (
        <div className="card text-center py-14 space-y-3 border-dashed border-2 border-border">
          <p className="text-text font-bold text-lg">No matching courses found</p>
          <p className="text-text-light text-sm max-w-md mx-auto">
            Try adjusting your search terms or selecting &ldquo;All Subjects&rdquo; to browse all available lessons.
          </p>
          <button
            className="btn btn-primary mt-2"
            onClick={() => {
              setSearch('');
              setSubject('All');
              setLevel('All');
            }}
          >
            Show All Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const courseLessons = lessons.filter((l) => l.courseId === course.id);
            const completedCount = courseLessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;
            const progressPct = progress.courseProgress[course.id] || 0;
            const Icon = iconMap[course.icon] || BookOpen;
            const isComplete = progressPct >= 100;
            const visual = courseVisuals[course.id] || {
              image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
              tag: course.subject,
              emoji: '📚',
            };
            const rec = recommendedCourses.find((r) => r.course.id === course.id);
            const isTopPick = rec && rec.relevanceScore >= 90;

            return (
              <div
                key={course.id}
                className="card card-interactive overflow-hidden flex flex-col justify-between border-2 border-purple-200/70 hover:border-purple-400/80 bg-card rounded-2xl shadow-md transition-all duration-300 group"
              >
                {/* 1. VISUAL HERO IMAGE (Amazon-style Product Thumbnail) */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-purple-950 flex-shrink-0">
                  <img
                    src={course.imageUrl || visual.image}
                    alt={`${course.title} — ${course.subject}`}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />

                  {/* Gradient shadow for text overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-950/80 via-transparent to-black/40 pointer-events-none" />

                  {/* Top Floating Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none gap-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white border border-white/25 text-xs font-bold shadow-md">
                      <span className="text-sm">{visual.emoji}</span>
                      <span>{course.subject}</span>
                    </span>

                    {isTopPick ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-400 text-slate-950 shadow-md">
                        <Sparkles className="w-3 h-3" />
                        <span>Age {age} Recommended</span>
                      </span>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-md ${
                        isComplete
                          ? 'bg-emerald-600 text-white flex items-center gap-1'
                          : 'bg-white/90 backdrop-blur-sm text-purple-950 border border-purple-200'
                      }`}>
                        {isComplete ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Finished</span>
                          </>
                        ) : (
                          course.level
                        )}
                      </span>
                    )}
                  </div>

                  {/* Bottom Image Overlay Tag */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs font-bold pointer-events-none">
                    <span className="bg-purple-900/85 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-purple-400/30 text-[11px] text-purple-100 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      {course.badge || visual.tag}
                    </span>
                    <span className="bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-md text-[11px] text-white">
                      ⏱️ ~{course.estimatedHours} hrs
                    </span>
                  </div>
                </div>

                {/* 2. CARD CONTENT & METRICS (Amazon Product Style) */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2">
                    {/* Small category tag + Icon */}
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${course.color}20` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: course.color }} aria-hidden="true" />
                      </div>
                      <span className="text-xs font-bold text-teal tracking-wide uppercase">
                        {course.subject} Module
                      </span>
                    </div>

                    {/* Course Title */}
                    <h2 className="text-lg font-black text-text group-hover:text-purple-700 transition-colors leading-snug">
                      {course.title}
                    </h2>

                    {/* Course Description */}
                    <p className="text-text-light text-xs sm:text-sm line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  {/* Visual Accessibility Feature Badges (Amazon Bullet Highlights) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 font-semibold border border-purple-100">
                      <Volume2 className="w-3 h-3 text-teal" />
                      Read Aloud
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100">
                      <Clock className="w-3 h-3 text-emerald-700" />
                      {course.lessonCount} Lessons
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-semibold border border-amber-100">
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      Self-Paced
                    </span>
                  </div>

                  {/* 3. PROGRESS METER & ACTION BUTTON */}
                  <div className="space-y-2.5 pt-1">
                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-text-light">
                          {progressPct > 0 ? `${completedCount} of ${courseLessons.length} finished` : 'Ready to begin'}
                        </span>
                        <span className="font-bold text-teal">{progressPct}%</span>
                      </div>
                      <div className="w-full bg-purple-100/70 rounded-full h-2 overflow-hidden border border-purple-200/50">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-teal to-purple-600 transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                          role="progressbar"
                          aria-valuenow={progressPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${course.title} progress`}
                        />
                      </div>
                    </div>

                    {/* Prominent Action Button */}
                    <Link
                      to={`/student/lesson/${courseLessons[0]?.id || course.lessons[0]}`}
                      className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 ${
                        progressPct > 0 && progressPct < 100
                          ? 'bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white shadow-purple-500/20'
                          : progressPct >= 100
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                            : 'btn-primary'
                      }`}
                    >
                      {progressPct > 0 && progressPct < 100 ? (
                        <>
                          <Play className="w-4 h-4 fill-white" />
                          <span>Continue Lesson</span>
                        </>
                      ) : progressPct >= 100 ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Review Completed Course</span>
                        </>
                      ) : (
                        <>
                          <span>Start Learning</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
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
