import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  BookOpen,
  Volume2,
  VolumeX,
  Pause,
  Play,
  ListOrdered,
  Lightbulb,
  Sparkles,
  Gamepad2,
  Bot,
  Wind,
} from 'lucide-react';
import { lessons, courses } from '../../data/mockData';
import { useProgress } from '../../hooks/useProgress';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { useAccessibility } from '../../hooks/useAccessibility';
import CourseGamifiedLab from '../../components/CourseGamifiedLab';
import { BionicText } from '../../components/ReadingSupportOverlay';
import ScienceInteractiveLab from '../../components/ScienceInteractiveLab';
import BreathingBreakModal from '../../components/BreathingBreakModal';

const sectionTypeStyles: Record<string, { bg: string; label: string; border: string }> = {
  text: { bg: 'bg-white', label: 'Reading', border: 'border-border' },
  example: { bg: 'bg-sage/20', label: 'Example', border: 'border-sage-dark/30' },
  activity: { bg: 'bg-lavender/20', label: 'Activity', border: 'border-lavender-dark/30' },
  summary: { bg: 'bg-teal/5', label: 'Summary', border: 'border-teal/20' },
};

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { progress, completeLesson, updateLessonProgress, updateCourseProgress } = useProgress();
  const { settings, updateSettings } = useAccessibility();
  const tts = useTextToSpeech();

  const lesson = useMemo(() => lessons.find((l) => l.id === id), [id]);
  const course = useMemo(
    () => (lesson ? courses.find((c) => c.id === lesson.courseId) : null),
    [lesson]
  );

  const [currentSection, setCurrentSection] = useState(() => {
    if (id && progress.lessonProgress[id] !== undefined) {
      return Math.min(progress.lessonProgress[id], (lesson?.sections.length ?? 1) - 1);
    }
    return 0;
  });
  const [showNav, setShowNav] = useState(false);
  const [simplifiedMode, setSimplifiedMode] = useState(false);
  const [viewMode, setViewMode] = useState<'reading' | 'game'>('game');
  const [showBreakModal, setShowBreakModal] = useState(false);

  const section = lesson?.sections[currentSection];
  const isLastSection = lesson ? currentSection === lesson.sections.length - 1 : false;
  const isCompleted = lesson ? progress.completedLessons.includes(lesson.id) : false;
  const sectionStyle = section ? sectionTypeStyles[section.type] || sectionTypeStyles.text : sectionTypeStyles.text;

  const totalCourseLessons = course ? lessons.filter((l) => l.courseId === course.id).length : 1;
  const completedCourseLessons = course
    ? lessons.filter((l) => l.courseId === course.id && progress.completedLessons.includes(l.id)).length
    : 0;

  const handleNext = useCallback(() => {
    if (!lesson || !course) return;
    if (isLastSection) {
      // Complete lesson
      completeLesson(lesson.id);
      const newCompleted = completedCourseLessons + (isCompleted ? 0 : 1);
      updateCourseProgress(course.id, Math.round((newCompleted / totalCourseLessons) * 100));

      if (lesson.quizId) {
        navigate(`/student/quiz/${lesson.quizId}`);
      } else if (lesson.nextLessonId) {
        navigate(`/student/lesson/${lesson.nextLessonId}`);
      } else {
        navigate('/student/learn');
      }
    } else {
      const next = currentSection + 1;
      setCurrentSection(next);
      updateLessonProgress(lesson.id, next);
      tts.stop();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [
    isLastSection,
    lesson,
    course,
    completedCourseLessons,
    isCompleted,
    totalCourseLessons,
    currentSection,
    completeLesson,
    updateCourseProgress,
    updateLessonProgress,
    navigate,
    tts,
  ]);

  const handlePrev = useCallback(() => {
    if (!lesson) return;
    if (currentSection > 0) {
      const prev = currentSection - 1;
      setCurrentSection(prev);
      updateLessonProgress(lesson.id, prev);
      tts.stop();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentSection, lesson, updateLessonProgress, tts]);

  // Voice In-Lesson Reading Controls (Feature 3 for Blind Accessibility)
  useEffect(() => {
    const onReadSection = () => {
      if (section) {
        tts.speak(`${section.title}. ${section.content}`);
      }
    };

    const onPauseReading = () => {
      tts.pause();
    };

    const onResumeReading = () => {
      tts.resume();
    };

    const onStopReading = () => {
      tts.stop();
    };

    const onNextSection = () => {
      handleNext();
    };

    const onPrevSection = () => {
      handlePrev();
    };

    const onShowGame = () => setViewMode('game');
    const onShowText = () => setViewMode('reading');

    window.addEventListener('bl-voice-read-section', onReadSection);
    window.addEventListener('bl-voice-pause-reading', onPauseReading);
    window.addEventListener('bl-voice-resume-reading', onResumeReading);
    window.addEventListener('bl-voice-stop-reading', onStopReading);
    window.addEventListener('bl-voice-next-section', onNextSection);
    window.addEventListener('bl-voice-prev-section', onPrevSection);
    window.addEventListener('bl-voice-show-video', onShowGame);
    window.addEventListener('bl-voice-show-text', onShowText);

    return () => {
      window.removeEventListener('bl-voice-read-section', onReadSection);
      window.removeEventListener('bl-voice-pause-reading', onPauseReading);
      window.removeEventListener('bl-voice-resume-reading', onResumeReading);
      window.removeEventListener('bl-voice-stop-reading', onStopReading);
      window.removeEventListener('bl-voice-next-section', onNextSection);
      window.removeEventListener('bl-voice-prev-section', onPrevSection);
      window.removeEventListener('bl-voice-show-video', onShowGame);
      window.removeEventListener('bl-voice-show-text', onShowText);
    };
  }, [section, handleNext, handlePrev, tts]);

  if (!lesson || !course || !section) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <h1 className="text-2xl font-bold text-text mb-2">Lesson Not Found</h1>
        <p className="text-text-light mb-6">We could not find this lesson.</p>
        <Link to="/student/learn" className="btn btn-primary">
          Browse Courses
        </Link>
      </div>
    );
  }

  const goToSection = (index: number) => {
    setCurrentSection(index);
    updateLessonProgress(lesson.id, index);
    setShowNav(false);
    tts.stop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <Link
          to="/student/learn"
          className="inline-flex items-center gap-1 text-sm text-text-light hover:text-teal transition-colors mb-3"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back to {course.title}
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-text-light">{course.title}</p>
            <h1 className="text-xl sm:text-2xl font-bold text-text mt-0.5">{lesson.title}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-text-light">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {lesson.estimatedMinutes} min
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                Lesson {lesson.order} of {totalCourseLessons}
              </span>
              {isCompleted && (
                <span className="flex items-center gap-1 text-success">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/student/ai-tutor/${lesson.id}`}
              className="btn btn-sm bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-bold flex items-center gap-1.5"
              title="Open AI Tutor with this lesson's context"
            >
              <Bot className="w-4 h-4 text-purple-700" />
              <span className="hidden sm:inline">Ask AI Tutor</span>
            </Link>

            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowNav(!showNav)}
              aria-expanded={showNav}
              aria-controls="section-nav"
              aria-label="Toggle section navigation"
            >
              <ListOrdered className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sections</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between text-xs text-text-light mb-1.5">
          <span>Section {currentSection + 1} of {lesson.sections.length}</span>
          <span>{Math.round(((currentSection + 1) / lesson.sections.length) * 100)}%</span>
        </div>
        <div className="progress-bar" style={{ height: '6px' }}>
          <div
            className="progress-fill"
            style={{ width: `${((currentSection + 1) / lesson.sections.length) * 100}%` }}
            role="progressbar"
            aria-valuenow={currentSection + 1}
            aria-valuemin={0}
            aria-valuemax={lesson.sections.length}
            aria-label="Lesson progress"
          />
        </div>
      </div>

      {/* Mode-Specific Banner: Deaf Visual-First Sign & Caption Strip */}
      {settings.experienceMode === 'deaf-visual' && (
        <div className="p-3.5 rounded-2xl bg-blue-950 text-white border-2 border-blue-400/60 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-blue-400 text-slate-950 flex items-center justify-center text-lg font-black shrink-0">
              🤟
            </span>
            <div>
              <p className="text-xs sm:text-sm font-black text-white">
                LuminaSign · Visual &amp; Sign-First Mode
              </p>
              <p className="text-[11px] text-blue-200">
                100% visual interactive missions · Audio muted · All steps &amp; feedback shown in crisp text.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
            CC Captions ON
          </span>
        </div>
      )}

      {/* Universal Mode Switcher for All Lessons */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-purple-50 border border-purple-200">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setViewMode('game');
              tts.stop();
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${viewMode === 'game'
              ? 'bg-purple-700 text-white shadow-md'
              : 'text-purple-900 hover:bg-purple-100'
              }`}
          >
            <Gamepad2 className="w-4 h-4 text-amber-300" />
            <span>{lesson.id === 'sci-1' ? '🔬 Interactive Discovery Lab' : '🎮 Gamified Mission Lab'}</span>
            <span className="badge badge-amber text-[10px] ml-0.5">Hands-On</span>
          </button>
          <button
            onClick={() => {
              setViewMode('reading');
              if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${viewMode === 'reading'
              ? 'bg-purple-700 text-white shadow-md'
              : 'text-purple-900 hover:bg-purple-100'
              }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>📖 Quick Steps & Text</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowBreakModal(true)}
            className="px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Take a calm 1-minute breathing break"
          >
            <Wind className="w-3.5 h-3.5" />
            <span>🌿 Breathing Break</span>
          </button>
          <Link
            to={`/student/quiz/${lesson.quizId || course.quizIds[0] || 'quiz-math-1'}`}
            className="text-xs font-bold text-teal hover:underline px-2 flex items-center gap-1"
          >
            <span>⚡ Jump to Adaptive Quiz</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <BreathingBreakModal isOpen={showBreakModal} onClose={() => setShowBreakModal(false)} />

      {/* VIEW MODE 1: GAMIFIED INTERACTIVE MISSION LAB */}
      {viewMode === 'game' ? (
        <div className="space-y-6 animate-fade-in">
          {lesson.id === 'sci-1' ? (
            <ScienceInteractiveLab
              targetQuizUrl={`/student/quiz/${lesson.quizId || course.quizIds[0] || 'quiz-sci-1'}`}
              onComplete={() => {
                completeLesson(lesson.id);
              }}
            />
          ) : (
            <CourseGamifiedLab
              courseId={course.id}
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              targetQuizUrl={`/student/quiz/${lesson.quizId || course.quizIds[0] || 'quiz-math-1'}`}
              onComplete={() => {
                completeLesson(lesson.id);
              }}
            />
          )}
        </div>
      ) : (
        /* VIEW MODE 2: INTERACTIVE READING VIEW */
        <>
          {/* Banner prompting gamified interactive mission */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-900 to-indigo-900 text-white flex items-center justify-between gap-3 shadow-md animate-fade-in">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-purple-950 flex items-center justify-center font-bold text-sm shadow-xs">
                🎮
              </div>
              <div>
                <span className="font-bold text-xs sm:text-sm block text-white">Want to play & learn hands-on?</span>
                <span className="text-[11px] text-purple-200">Complete 3 quick interactive missions and unlock your Adaptive Quiz!</span>
              </div>
            </div>
            <button
              onClick={() => setViewMode('game')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-purple-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer flex-shrink-0"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Play Mission</span>
            </button>
          </div>

          {/* Section Navigation Drawer */}
          {showNav && (
            <nav
              id="section-nav"
              className="card p-3 space-y-1 animate-fade-in"
              aria-label="Lesson sections"
            >
              {lesson.sections.map((s, i) => (
                <button
                  key={s.id}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${i === currentSection
                    ? 'bg-teal text-white font-medium'
                    : 'hover:bg-sage/50 text-text-light'
                    }`}
                  onClick={() => goToSection(i)}
                  aria-current={i === currentSection ? 'step' : undefined}
                >
                  <span className="font-medium mr-2">{i + 1}.</span>
                  {s.title}
                  <span className="ml-2 text-xs opacity-70">
                    ({sectionTypeStyles[s.type]?.label || 'Reading'})
                  </span>
                </button>
              ))}
            </nav>
          )}

          {/* Text-to-Speech Controls */}
          {settings.textToSpeech && tts.isSupported && (
            <div
              className="card p-3 flex items-center gap-2 bg-sage/20"
              role="region"
              aria-label="Text-to-speech controls"
            >
              <Volume2 className="w-4 h-4 text-teal flex-shrink-0" aria-hidden="true" />
              <span className="text-sm text-text-light flex-1">Read aloud</span>
              {!tts.isSpeaking ? (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => tts.speak(section.content)}
                  aria-label="Start reading this section aloud"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Read
                </button>
              ) : (
                <div className="flex gap-1.5">
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={tts.isPaused ? tts.resume : tts.pause}
                    aria-label={tts.isPaused ? 'Resume reading' : 'Pause reading'}
                  >
                    {tts.isPaused ? (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={tts.stop}
                    aria-label="Stop reading"
                  >
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Section Content */}
          <article
            className={`card ${sectionStyle.bg} border ${sectionStyle.border}`}
            aria-label={`Section: ${section.title}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <span className="badge badge-teal">{sectionStyle.label}</span>
                <h2 className="text-lg font-semibold text-text">{section.title}</h2>
              </div>

              {/* Dyslexia & Simplified Reading Toggles */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => updateSettings({ readingRuler: !settings.readingRuler })}
                  className={`text-xs flex items-center gap-1 py-1 px-2.5 rounded-lg border transition-colors cursor-pointer ${
                    settings.readingRuler
                      ? 'bg-amber-400 text-slate-950 border-amber-500 font-extrabold'
                      : 'bg-card text-text-light hover:text-teal border-border'
                  }`}
                  aria-pressed={Boolean(settings.readingRuler)}
                  title="Toggle horizontal Reading Ruler guide"
                >
                  <span>📖 {settings.readingRuler ? 'Ruler ON' : 'Reading Ruler'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ bionicReading: !settings.bionicReading })}
                  className={`text-xs flex items-center gap-1 py-1 px-2.5 rounded-lg border transition-colors cursor-pointer ${
                    settings.bionicReading
                      ? 'bg-amber-400 text-slate-950 border-amber-500 font-extrabold'
                      : 'bg-card text-text-light hover:text-teal border-border'
                  }`}
                  aria-pressed={Boolean(settings.bionicReading)}
                  title="Bold the start of each word for faster eye anchoring"
                >
                  <span>✨ {settings.bionicReading ? 'Bionic ON' : 'Bionic Focus'}</span>
                </button>
                <button
                  onClick={() => setSimplifiedMode(!simplifiedMode)}
                  className={`text-xs flex items-center gap-1.5 py-1 px-2.5 rounded-lg border transition-colors cursor-pointer ${simplifiedMode
                    ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
                    : 'bg-card text-text-light hover:text-teal border-border'
                    }`}
                  aria-pressed={simplifiedMode}
                  title="Toggle bite-sized simplified explanation"
                >
                  <Lightbulb className={`w-3.5 h-3.5 ${simplifiedMode ? 'text-amber-600 fill-amber-500' : 'text-text-light'}`} aria-hidden="true" />
                  <span>{simplifiedMode ? 'Simplified Mode ON' : 'Simplify Concepts'}</span>
                </button>
              </div>
            </div>

            {simplifiedMode && (
              <div className="mb-5 p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-text space-y-2.5 animate-fade-in" role="region" aria-label="Simplified concept breakdown">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  Bite-Sized Summary (Plain Language)
                </div>
                <ul className="space-y-1.5 text-sm text-text-light list-disc list-inside">
                  <li><strong>Big Idea:</strong> {section.title} helps you understand concepts one small step at a time.</li>
                  <li><strong>In Simple Words:</strong> Think of this as a set of easy rules that always work the same way.</li>
                  <li><strong>Key Tip:</strong> Take your time and use the Read Aloud button if listening helps you process faster.</li>
                </ul>
              </div>
            )}
            <div className="prose">
              {section.content.split('\n').map((paragraph, i) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;
                if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
                  return (
                    <p key={i} className="ml-4 mb-1 text-text-light">
                      <BionicText text={trimmed} enabled={Boolean(settings.bionicReading)} />
                    </p>
                  );
                }
                return (
                  <p key={i} className="mb-3 text-text-light leading-relaxed">
                    <BionicText text={trimmed} enabled={Boolean(settings.bionicReading)} />
                  </p>
                );
              })}
            </div>
          </article>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              className="btn btn-ghost"
              onClick={handlePrev}
              disabled={currentSection === 0}
              aria-label="Previous section"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>

            <button
              className="btn btn-primary"
              onClick={handleNext}
              aria-label={
                isLastSection
                  ? lesson.quizId
                    ? 'Complete lesson and take quiz'
                    : lesson.nextLessonId
                      ? 'Complete lesson and go to next'
                      : 'Complete lesson'
                  : 'Next section'
              }
            >
              {isLastSection
                ? lesson.quizId
                  ? 'Complete & Take Quiz'
                  : lesson.nextLessonId
                    ? 'Complete & Next Lesson'
                    : 'Complete Lesson'
                : 'Next'}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
