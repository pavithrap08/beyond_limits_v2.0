import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ArrowRight,
  Calculator,
  FlaskConical,
  Monitor,
  Heart,
  Palette,
  Sparkles,
  Gamepad2,
  Shuffle,
  Play,
  BarChart3,
  Brain,
  Zap,
  Activity,
  Check,
  Compass,
  Volume2,
  Mic,
  AudioWaveform,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  AlertTriangle,
  Wind,
} from 'lucide-react';
import { useProgress, getLearnerRank } from '../../hooks/useProgress';
import { useAuth } from '../../hooks/useAuth';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useVoiceNavigation } from '../../hooks/useVoiceNavigation';
import { useAgeEducationRecommendations } from '../../hooks/useAgeEducationRecommendations';
import { courses, lessons, defaultUser } from '../../data/mockData';
import CompactThemeSelector from '../../components/CompactThemeSelector';
import BreathingBreakModal from '../../components/BreathingBreakModal';
import SignLanguageBuddy3D from '../../components/SignLanguageBuddy3D';
import SensoryFidgetDrawer from '../../components/SensoryFidgetDrawer';

const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Calculator,
  BookOpen,
  FlaskConical,
  Monitor,
  Heart,
  Palette,
};

// Inspirational Motivational Quotes for Diverse Learners
const MOTIVATIONAL_QUOTES = [
  {
    quote: "Believe in yourself and all that you are. There is something inside you that is greater than any obstacle.",
    author: "Christian D. Larson",
    theme: "Courage & Belief",
  },
  {
    quote: "Your unique way of seeing the world is not a limitation — it is your greatest creative superpower.",
    author: "Beyond Limits Inclusive Voice",
    theme: "Unique Perspectives",
  },
  {
    quote: "Every mind blooms in its own season. There are no limits to what you can understand when you learn in your own way.",
    author: "Dr. Temple Grandin (Advocate & Scientist)",
    theme: "Growth & Individuality",
  },
  {
    quote: "Never let what you cannot do stop you from doing what you can do with pride and passion.",
    author: "John Wooden",
    theme: "Daily Progress",
  },
  {
    quote: "Small steps every day add up to giant leaps tomorrow. Take your time, breathe, and celebrate every win.",
    author: "Inclusive Learning Collective",
    theme: "Gentle Resilience",
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { progress } = useProgress();
  const { user } = useAuth();
  const { settings, updateSettings } = useAccessibility();
  const {
    isListening,
    isSpeaking,
    isThinking,
    transcript,
    error: voiceError,
    startListening,
    stopListening,
    stopSpeaking,
    speakFeedback,
    executeCommand,
    feedback: voiceFeedback,
  } = useVoiceNavigation();

  const isBlindAudioMode = settings.experienceMode === 'blind-audio';
  const isDeafVisualMode = settings.experienceMode === 'deaf-visual';
  const isNeuroCalmMode = !isBlindAudioMode && !isDeafVisualMode;

  const [calmFocusView, setCalmFocusView] = useState(false);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [showFidgetDrawer, setShowFidgetDrawer] = useState(false);
  const [brainBattery, setBrainBattery] = useState<'high' | 'calm' | 'low' | 'overstimulated'>('calm');
  const [activeSign, setActiveSign] = useState<string>('learn');
  const [showSignBuddy3D, setShowSignBuddy3D] = useState(false);

  const BRAIN_BATTERIES = [
    {
      id: 'high' as const,
      emoji: '⚡',
      label: 'High Energy',
      tip: 'Awesome spark! Jump into a gamified lab or try a bonus streak quiz!',
    },
    {
      id: 'calm' as const,
      emoji: '🌿',
      label: 'Calm & Steady',
      tip: 'Smooth sailing — pick one bite-sized mission at your own rhythm.',
    },
    {
      id: 'low' as const,
      emoji: '☁️',
      label: 'Low Battery',
      tip: 'Calm Focus View is ON so the screen feels light — one tiny step is plenty today!',
    },
    {
      id: 'overstimulated' as const,
      emoji: '🌊',
      label: 'Overstimulated',
      tip: 'Quiet Shield ON (Calm Focus + Reduced Motion). Try a quick Breathing Break or Sensory Fidget.',
    },
  ];

  const handleBrainBatterySelect = (id: 'high' | 'calm' | 'low' | 'overstimulated') => {
    setBrainBattery(id);
    if (id === 'overstimulated') {
      setCalmFocusView(true);
      updateSettings({ reducedMotion: true });
    } else if (id === 'low') {
      setCalmFocusView(true);
    } else {
      setCalmFocusView(false);
      if (settings.reducedMotion) {
        updateSettings({ reducedMotion: false });
      }
    }
  };

  const ISL_SIGNS = [
    { id: 'hello', word: 'Hello', emoji: '👋', gesture: 'Bring both flat palms together gently at chest height with a warm bow (Namaste).' },
    { id: 'learn', word: 'Learn', emoji: '📖', gesture: 'Place flat hand on open palm, then lift fingertips toward forehead.' },
    { id: 'help', word: 'Help', emoji: '🙋', gesture: 'Place closed fist (thumb up) on open palm and lift both hands upward.' },
    { id: 'question', word: 'Question', emoji: '❓', gesture: 'Trace a gentle question-mark curve in the air with your index finger.' },
    { id: 'understand', word: 'Understand', emoji: '💡', gesture: 'Hold index finger near temple and flick it upright brightly with a nod.' },
    { id: 'repeat', word: 'Repeat', emoji: '🔁', gesture: 'Arc curved right fingertips smoothly down into your open left palm.' },
    { id: 'correct', word: 'Correct / Yes', emoji: '✅', gesture: 'Nod gently while tapping index finger upward in a crisp check motion.' },
    { id: 'break', word: 'Take a Break', emoji: '🌿', gesture: 'Tap both flat palms lightly on shoulders and breathe out calmly.' },
    { id: 'thanks', word: 'Great Job!', emoji: '👏', gesture: 'Wave both open hands cheerfully with a big smile (Deaf applause!).' },
  ];

  // Quote State
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Age & Education Recommendations
  const { age, tierLabel, rationale, recommendedCourses } = useAgeEducationRecommendations();

  // Neurodiversity Progress Metric Tab State
  const [activeMetricTab, setActiveMetricTab] = useState<'rhythm' | 'galaxy' | 'wins'>('rhythm');
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Cycle Quote
  const nextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  // Find continue-learning lesson
  const lastLessonId = Object.keys(progress.lessonProgress).pop();
  const continueLesson = lastLessonId ? lessons.find((l) => l.id === lastLessonId) : lessons[0];
  const continueCourse = continueLesson ? courses.find((c) => c.id === continueLesson.courseId) : courses[0];

  const speakAudioDashboard = useCallback(() => {
    const name = user?.name || defaultUser.name;
    const msg = `Hi ${name}! Welcome to EchoVerse. Just speak naturally after the chime. You can say: Open my lessons, Start quiz, Explain math, or Help. What would you like to do, Champ?`;
    speakFeedback(msg, true);
  }, [user?.name, speakFeedback]);

  // Quietly start listening ONCE when entering Sound Explorer (no unsolicited yapping!)
  useEffect(() => {
    if (!isBlindAudioMode) return;
    const timer = window.setTimeout(() => {
      startListening();
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBlindAudioMode]);

  // Voice actions + keyboard fallback in Sound Explorer
  useEffect(() => {
    if (!isBlindAudioMode) return;

    const onVoiceAction = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.action === 'repeat' || detail?.action === 'help') {
        e.preventDefault();
        speakAudioDashboard();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isListening) stopListening();
        else startListening();
      } else if (e.key === '1') {
        e.preventDefault();
        stopSpeaking();
        navigate(`/student/lesson/${continueLesson?.id || 'math-1'}`);
      } else if (e.key === '2') {
        e.preventDefault();
        stopSpeaking();
        navigate('/student/ai-tutor');
      } else if (e.key === '3') {
        e.preventDefault();
        stopSpeaking();
        navigate(`/student/quiz/${continueLesson?.quizId || continueCourse?.quizIds[0] || 'quiz-math-1'}`);
      } else if (e.key === '4') {
        e.preventDefault();
        stopSpeaking();
        navigate('/student/kindred-circle?voiceBear=1');
      } else if (e.key === '5') {
        e.preventDefault();
        stopSpeaking();
        navigate('/student/speech-therapy');
      } else if (e.key === '6') {
        e.preventDefault();
        stopSpeaking();
        navigate('/student/settings');
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speakAudioDashboard();
      }
    };

    window.addEventListener('bl-voice-action', onVoiceAction);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('bl-voice-action', onVoiceAction);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isBlindAudioMode, isListening, startListening, stopListening, stopSpeaking, navigate, continueLesson, continueCourse, speakAudioDashboard]);

  // =========================================================================
  // VERSION 1: BLIND AUDIO-FIRST LINEAR DASHBOARD (Zero visual clutter)
  // =========================================================================
  if (isBlindAudioMode) {
    const liveXp = Math.max(progress.totalXp ?? 350, user?.totalPoints ?? 350);
    const rank = getLearnerRank(liveXp);
    const nextQuizId = continueLesson?.quizId || continueCourse?.quizIds[0] || 'quiz-math-1';

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12" role="region" aria-label="Audio-First Student Dashboard">
        <div
          className="rounded-3xl p-6 text-white shadow-xl border-2 border-amber-400/70 space-y-3"
          style={{ background: 'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4c1d95 100%)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              🎧 EchoVerse · Voice-First Learning
            </span>
            <span className="text-xs font-bold text-purple-200">
              {rank.emoji} Lv.{rank.level} {rank.title} · {liveXp} XP
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Welcome back, {user?.name || defaultUser.name}!
          </h1>
          <p className="text-sm text-purple-100 leading-relaxed">
            Just speak naturally after the chime — try <strong>&ldquo;Open my lessons&rdquo;</strong>, <strong>&ldquo;AI&rdquo;</strong>, <strong>&ldquo;Talk to Milo&rdquo;</strong> (Comfort Bear), <strong>&ldquo;Speech Studio&rdquo;</strong>, or <strong>&ldquo;Help&rdquo;</strong>. Press <strong>Spacebar</strong> anytime to interrupt &amp; speak, or use keys <strong>1–6</strong>.
          </p>
          {/* Live Two-Way Voice Companion Status */}
          <div
            role="status"
            aria-live="polite"
            className="p-3 rounded-2xl bg-black/30 border border-white/20 text-xs sm:text-sm space-y-1"
          >
            <div className="font-black text-amber-300">
              {isThinking
                ? '✨ Thinking with Beyond Limits AI...'
                : isListening
                ? '🎙️ Listening — speak naturally now!'
                : isSpeaking
                ? '🔊 Speaking... (Press Spacebar or Esc to interrupt)'
                : '🎧 Ready — press Spacebar or click Speak'}
            </div>
            {transcript && <p className="text-purple-100">You said: &ldquo;{transcript}&rdquo;</p>}
            {voiceFeedback && <p className="text-emerald-200 font-semibold">{voiceFeedback}</p>}
            {voiceError && <p className="text-rose-200 font-bold">{voiceError}</p>}
          </div>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>{isListening ? 'Listening... (Spacebar to Stop)' : 'Press Spacebar to Speak'}</span>
            </button>
            <button
              type="button"
              onClick={speakAudioDashboard}
              className="btn bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Repeat Instructions (R)</span>
            </button>
          </div>
        </div>

        <nav aria-label="Quick numbered actions" className="space-y-3">
          {[
            {
              key: '1',
              title: `1. Continue Audio Lesson: ${continueLesson?.title || 'Understanding Numbers'}`,
              desc: 'Sound-tone & keyboard interactive learning mission (no visual games).',
              to: `/student/lesson/${continueLesson?.id || 'math-1'}`,
            },
            {
              key: '2',
              title: '2. Open AI Tutor (Voice & Spoken Replies)',
              desc: 'Ask any question by voice and hear kind, quick answers aloud.',
              to: '/student/ai-tutor',
            },
            {
              key: '3',
              title: '3. Take Audio Adaptive Quiz',
              desc: 'Questions and choices read aloud automatically — answer with keys 1 to 4.',
              to: `/student/quiz/${nextQuizId}`,
            },
            {
              key: '4',
              title: '4. Talk to Milo the Comfort Bear & Peer Circle',
              desc: 'Cozy emotional support with Milo (voice chat) and encouraging peers.',
              to: '/student/kindred-circle?voiceBear=1',
            },
            {
              key: '5',
              title: '5. Open Speech Studio',
              desc: 'Tap-to-Talk board, calm breath warm-up, and guided sound practice.',
              to: '/student/speech-therapy',
            },
            {
              key: '6',
              title: '6. Accessibility & Mode Settings',
              desc: 'Adjust speech, text size, themes, or switch learning mode.',
              to: '/student/settings',
            },
          ].map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="card card-interactive p-5 border-2 border-border hover:border-purple-500 flex items-center justify-between gap-4 no-underline"
            >
              <div>
                <h2 className="text-base sm:text-lg font-black text-text">{item.title}</h2>
                <p className="text-xs sm:text-sm text-text-light mt-0.5">{item.desc}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-teal shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => updateSettings({ experienceMode: 'deaf-visual', captions: true })}
            className="btn btn-outline btn-sm text-xs font-bold"
          >
            🤟 Try LuminaSign
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ experienceMode: 'neuro-calm' })}
            className="btn btn-outline btn-sm text-xs font-bold"
          >
            🌿 Try NeuroBloom
          </button>
        </div>
      </div>
    );
  }

  const currentQuote = MOTIVATIONAL_QUOTES[quoteIndex];
  const selectedSignObj = ISL_SIGNS.find((s) => s.id === activeSign) || ISL_SIGNS[0];

  return (
    <div className="space-y-5 animate-fade-in pb-10">
      <BreathingBreakModal isOpen={showBreakModal} onClose={() => setShowBreakModal(false)} />

      {/* ============================================================ */}
      {/* 0. ACTIVE LEARNER SPACE BANNER (LuminaSign / NeuroBloom)     */}
      {/* ============================================================ */}
      {isDeafVisualMode ? (
        <section
          aria-label="LuminaSign Visual and Sign-First Mode"
          className="rounded-2xl p-4 text-white shadow-lg border border-blue-400/60 space-y-3"
          style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #0369a1 100%)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
                🤟 LuminaSign · Visual &amp; Sign-First
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                Learn with your eyes, Champ — every step shines on screen ✨
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => updateSettings({ experienceMode: 'blind-audio', screenReaderOptimized: true, textToSpeech: true })}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer border border-white/25"
              >
                🎧 EchoVerse
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ experienceMode: 'neuro-calm' })}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer border border-white/25"
              >
                🌿 NeuroBloom
              </button>
            </div>
          </div>

          {/* Compact Interactive ISL Quick-Sign Bar */}
          <div className="p-3 rounded-xl bg-black/30 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 mr-1">
                🤟 ISL Cues:
              </span>
              {ISL_SIGNS.map((sign) => (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => {
                    setActiveSign(sign.id);
                    setShowSignBuddy3D(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSign === sign.id
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-white/15 text-white hover:bg-white/25 border border-white/15'
                    }`}
                >
                  {sign.emoji} {sign.word}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-blue-50 flex items-center gap-2 flex-1">
                <span className="text-base shrink-0">{selectedSignObj.emoji}</span>
                <span>
                  <strong className="text-amber-300">{selectedSignObj.word}:</strong> {selectedSignObj.gesture}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSignBuddy3D((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow-sm transition-colors"
                title="Open Lumi 3D Sign Language Buddy"
              >
                {showSignBuddy3D ? '🤟 Hide 3D' : '🤟 Watch in 3D'}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label="NeuroBloom Calm Focus and Brain Battery Controls"
          className="rounded-2xl p-4 border-2 border-emerald-400/60 text-white shadow-md space-y-3"
          style={{ background: 'linear-gradient(135deg, #064e3b 0%, #047857 48%, #4c1d95 100%)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
                🌿 NeuroBloom · Calm Focus &amp; Sensory Support
              </span>
              <p className="text-xs sm:text-sm font-bold text-emerald-50">
                Bite-sized missions at your own rhythm — take a breather anytime!
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => setShowFidgetDrawer((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
              >
                <span>{showFidgetDrawer ? '🫧 Hide Fidget' : '🫧 Sensory Fidget'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowBreakModal(true)}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                <span>🌿 Breathing Break</span>
              </button>
              <button
                type="button"
                onClick={() => setCalmFocusView((v) => !v)}
                aria-pressed={calmFocusView}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-extrabold cursor-pointer"
              >
                {calmFocusView ? '✨ Full View' : '🧘 Calm Focus'}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ readingRuler: !settings.readingRuler })}
                aria-pressed={Boolean(settings.readingRuler)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                  settings.readingRuler
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/30'
                }`}
                title="Highlight the line under your cursor to prevent line-skipping"
              >
                📖 {settings.readingRuler ? 'Ruler ON' : 'Reading Ruler'}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ bionicReading: !settings.bionicReading })}
                aria-pressed={Boolean(settings.bionicReading)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                  settings.bionicReading
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/30'
                }`}
                title="Bold word beginnings to anchor eyes faster (Dyslexia support)"
              >
                ✨ {settings.bionicReading ? 'Bionic ON' : 'Bionic Focus'}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ experienceMode: 'blind-audio', screenReaderOptimized: true, textToSpeech: true })}
                className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold cursor-pointer"
                title="Switch to EchoVerse (Voice-First)"
                aria-label="Switch to EchoVerse, voice-first learning"
              >
                🎧
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ experienceMode: 'deaf-visual', captions: true })}
                className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold cursor-pointer"
                title="Switch to LuminaSign (Visual & Sign-First)"
                aria-label="Switch to LuminaSign, visual and sign-first learning"
              >
                🤟
              </button>
            </div>
          </div>

          {/* Brain Battery Check-In Bar (auto-adapts UI to learner's energy) */}
          <div className="p-2.5 rounded-xl bg-black/30 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 mr-1">
                🔋 Brain Battery:
              </span>
              {BRAIN_BATTERIES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleBrainBatterySelect(b.id)}
                  aria-pressed={brainBattery === b.id}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    brainBattery === b.id
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-white/15 text-white hover:bg-white/25 border border-white/15'
                  }`}
                >
                  {b.emoji} {b.label}
                </button>
              ))}
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-emerald-50 flex items-center justify-between gap-2 flex-1">
              <span>
                <strong className="text-amber-300">
                  {BRAIN_BATTERIES.find((b) => b.id === brainBattery)?.emoji}{' '}
                  {BRAIN_BATTERIES.find((b) => b.id === brainBattery)?.label}:
                </strong>{' '}
                {BRAIN_BATTERIES.find((b) => b.id === brainBattery)?.tip}
              </span>
              {brainBattery === 'overstimulated' && (
                <button
                  type="button"
                  onClick={() => setShowFidgetDrawer(true)}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black shrink-0 cursor-pointer"
                >
                  🫧 Open Fidget
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 1. MOTIVATIONAL QUOTE BANNER — Hidden in ADHD Calm Focus View*/}
      {/* ============================================================ */}
      {!(isNeuroCalmMode && calmFocusView) && (
        <section
          aria-label="Daily Motivational Inspiration"
          className="relative overflow-hidden rounded-2xl px-5 py-4 sm:px-6 sm:py-5 shadow-lg border border-purple-300/30"
          style={{
            background: 'linear-gradient(135deg, #2b0754 0%, #4a148c 50%, #6a1b9a 100%)',
          }}
        >
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold text-purple-100">
                  <Sparkles className="w-3 h-3 text-amber-300 sparkle-icon" />
                  {currentQuote.theme}
                </span>
                <span className="text-[11px] text-purple-200 font-medium">Daily Inspiration</span>
              </div>

              <p
                className="font-times-italic text-lg sm:text-xl lg:text-2xl text-white leading-snug font-normal tracking-wide"
                style={{
                  fontFamily: "'Times New Roman', Times, 'Playfair Display', Georgia, serif",
                  fontStyle: 'italic',
                }}
              >
                &ldquo;{currentQuote.quote}&rdquo;
              </p>
              <p className="text-xs font-medium text-purple-200 flex items-center gap-2">
                <span className="w-4 h-0.5 bg-purple-300 rounded-full inline-block"></span>
                <span>{currentQuote.author}</span>
              </p>
            </div>

            {/* Shuffle button to discover another motivational quote */}
            <div className="flex-shrink-0">
              <button
                onClick={nextQuote}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-95 text-white border border-white/25 font-semibold text-xs transition-all shadow-md cursor-pointer"
                title="Read another inspiring thought"
              >
                <Shuffle className="w-4 h-4 text-purple-200" />
                <span>Inspire Me Again</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 1.5. VERIFICATION STATUS BANNER (IF PENDING)                 */}
      {/* ============================================================ */}
      {user?.verificationStatus === 'PENDING_VERIFICATION' && (
        <section
          aria-label="Account Verification Status"
          className="p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-400 text-text flex items-start gap-4 shadow-sm animate-fade-in"
        >
          <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 flex items-center justify-center flex-shrink-0 shadow-inner">
            <AlertTriangle className="w-6 h-6 animate-pulse text-amber-600" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-amber-950 dark:text-amber-200">
                Institutional Credential Verification in Progress
              </h2>
              <span className="badge badge-amber text-[10px] font-black px-2.5 py-0.5">
                Admin Review Queued
              </span>
            </div>
            <p className="text-xs text-text-light leading-relaxed">
              Welcome, <strong>{user.name}</strong>! Your account has been registered with classification{' '}
              <strong className="text-purple-700 dark:text-purple-300">
                {user.disabilityCategory === 'BLIND'
                  ? 'Blind (Voice First)'
                  : user.disabilityCategory === 'DEAF_HARD_OF_HEARING'
                    ? 'Deaf (Captions & Visuals)'
                    : user.disabilityCategory === 'NEURODIVERGENT'
                      ? 'Neurodivergent'
                      : user.disabilityCategory || 'Standard'}
              </strong>
              . While our administration verifies your profile, you have complete access to the recommended foundational courses and sensory games below.
            </p>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 2. LEARNER WELCOME & QUICK METRICS                           */}
      {/* ============================================================ */}
      <section aria-labelledby="welcome-heading" className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 id="welcome-heading" className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
                Welcome back, {user?.name || defaultUser.name}! 👋
              </h1>
              {user?.verificationStatus === 'VERIFIED' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Divyangjan</span>
                </span>
              )}
            </div>
            <p className="text-text-light text-sm mt-0.5">
              Here is your personal space for lessons, creative art, and educational games.
            </p>
          </div>

          {/* Compact Theme Selector Toolbar */}
          <div className="flex-shrink-0">
            <CompactThemeSelector />
          </div>
        </div>

        {/* Horizontal Rank / Streak / XP Pills — never squished vertically */}
        <div className="flex items-center gap-2 flex-wrap">
          {(() => {
            const liveXp = Math.max(progress.totalXp ?? 350, user?.totalPoints ?? 350);
            const rank = getLearnerRank(liveXp);
            return (
              <>
                <span className="badge badge-amber px-3 py-1 text-xs font-black shadow-xs whitespace-nowrap">
                  {rank.emoji} Lv.{rank.level} {rank.title}
                </span>
                <span className="badge badge-teal px-3 py-1 text-xs font-semibold shadow-xs whitespace-nowrap">
                  🔥 {progress.streakDays}-Day Streak
                </span>
                <span className="badge badge-lavender px-3 py-1 text-xs font-semibold shadow-xs whitespace-nowrap">
                  ⭐ {liveXp} XP
                </span>
              </>
            );
          })()}
        </div>
      </section>

      {/* Quick stats strip */}
      <section aria-label="Learning Progress Overview" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card card-interactive p-4 border-border bg-card flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 text-teal flex items-center justify-center flex-shrink-0 shadow-xs">
            <BookOpen className="w-6 h-6 text-teal" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-light uppercase tracking-wider">Lessons Mastered</p>
            <p className="text-2xl font-black text-teal mt-0.5">{progress.completedLessons.length}</p>
            <p className="text-[11px] text-text-light">Bite-sized steps</p>
          </div>
        </div>
        <div className="card card-interactive p-4 border-border bg-card flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Check className="w-6 h-6 text-purple-700" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-light uppercase tracking-wider">Checkpoints Passed</p>
            <p className="text-2xl font-black text-purple-700 mt-0.5">{progress.quizAttempts.length}</p>
            <p className="text-[11px] text-text-light">Quizzes celebrated</p>
          </div>
        </div>
        <div className="card card-interactive p-4 border-border bg-card flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-700 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Zap className="w-6 h-6 text-fuchsia-700" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-light uppercase tracking-wider">Learning Time</p>
            <p className="text-2xl font-black text-fuchsia-700 mt-0.5">{progress.totalLearningMinutes} min</p>
            <p className="text-[11px] text-text-light">Paced at comfort</p>
          </div>
        </div>
        <div className="card card-interactive p-4 border-border bg-card flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Palette className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-light uppercase tracking-wider">Creative Hub</p>
            <p className="text-2xl font-black text-emerald-700 mt-0.5">Ready</p>
            <p className="text-[11px] text-text-light">Art & Games unlocked</p>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2.5. NEURO-EMPOWERMENT GRAPH METRICS & FOCUS RHYTHM          */}
      {/* ============================================================ */}
      <section aria-labelledby="neuro-metrics-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="neuro-metrics-heading" className="text-xl font-bold text-text flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-teal" aria-hidden="true" />
                Growth & Focus Rhythm
              </h2>
              <span className="badge badge-lavender text-xs flex items-center gap-1 font-semibold">
                <Brain className="w-3.5 h-3.5 text-teal" />
                Neurodiversity Paced
              </span>
            </div>
            <p className="text-xs text-text-light mt-0.5">
              Visual, non-punitive progress tracking designed to support ADHD, Autism, and sensory learning styles.
            </p>
          </div>

          {/* Interactive Metric View Switcher */}
          <div
            role="tablist"
            aria-label="Progress Metric Views"
            className="inline-flex p-1 rounded-xl bg-purple-50 border border-border text-xs font-semibold"
          >
            <button
              role="tab"
              aria-selected={activeMetricTab === 'rhythm'}
              onClick={() => setActiveMetricTab('rhythm')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeMetricTab === 'rhythm'
                ? 'bg-white text-purple-900 shadow-xs font-bold'
                : 'text-text-light hover:text-text'
                }`}
            >
              📅 Focus Rhythm
            </button>
            <button
              role="tab"
              aria-selected={activeMetricTab === 'galaxy'}
              onClick={() => setActiveMetricTab('galaxy')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeMetricTab === 'galaxy'
                ? 'bg-white text-purple-900 shadow-xs font-bold'
                : 'text-text-light hover:text-text'
                }`}
            >
              🌌 Concept Confidence
            </button>
            <button
              role="tab"
              aria-selected={activeMetricTab === 'wins'}
              onClick={() => setActiveMetricTab('wins')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeMetricTab === 'wins'
                ? 'bg-white text-purple-900 shadow-xs font-bold'
                : 'text-text-light hover:text-text'
                }`}
            >
              🏆 Cognitive Wins
            </button>
          </div>
        </div>

        {/* METRIC TAB 1: WEEKLY FOCUS RHYTHM GRAPH (Visual Bars) */}
        {activeMetricTab === 'rhythm' && (
          <div className="card border-border bg-card p-6 animate-fade-in space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-text font-semibold">
                  <span className="w-3 h-3 rounded-md bg-purple-600 inline-block"></span>
                  Comfortable Learning Minutes
                </span>
                <span className="text-text-light">•</span>
                <span className="text-text-light">
                  Target: 15–25 min/day (Optimal Executive Function Window)
                </span>
              </div>
              <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                ✨ Steady Positive Rhythm
              </span>
            </div>

            {/* Visual Bar Chart */}
            <figure
              role="img"
              aria-label="Bar chart showing weekly focus minutes: Monday 20 min, Tuesday 15 min, Wednesday 25 min, Thursday 10 min, Friday 30 min, Saturday 15 min, and Sunday 20 min."
              className="pt-4 pb-2"
            >
              <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 px-2 sm:px-6 border-b border-border">
                {[
                  { day: 'Mon', mins: 20, state: 'Calm Focus', tag: '1 Lesson', icon: '⭐' },
                  { day: 'Tue', mins: 15, state: 'Gentle Pacing', tag: '1 Lesson', icon: '⭐' },
                  { day: 'Wed', mins: 25, state: 'Flow State', tag: '2 Lessons', icon: '🎨' },
                  { day: 'Thu', mins: 10, state: 'Rest & Play', tag: 'Mini-Game', icon: '🧩' },
                  { day: 'Fri', mins: 30, state: 'Deep Curiosity', tag: 'Quiz Passed', icon: '⭐' },
                  { day: 'Sat', mins: 15, state: 'Sensory Art', tag: 'Art Studio', icon: '🎨' },
                  { day: 'Sun', mins: 20, state: 'Checkpoint Win', tag: 'Today', icon: '🌟' },
                ].map((item, idx) => {
                  const heightPercent = Math.min(Math.round((item.mins / 35) * 100), 100);
                  const isHovered = hoveredDay === idx;
                  const isToday = item.day === 'Sun';

                  return (
                    <div
                      key={item.day}
                      className="flex flex-col items-center gap-2 group cursor-pointer relative"
                      onMouseEnter={() => setHoveredDay(idx)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onFocus={() => setHoveredDay(idx)}
                      onBlur={() => setHoveredDay(null)}
                      tabIndex={0}
                      aria-label={`${item.day}: ${item.mins} minutes of ${item.state}`}
                    >
                      {/* Interactive Tooltip on hover/focus */}
                      {isHovered && (
                        <div className="absolute -top-16 bg-purple-950 text-white text-[11px] px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap z-30 pointer-events-none animate-fade-in border border-purple-400/30">
                          <p className="font-bold">{item.day} — {item.mins} mins</p>
                          <p className="text-purple-200 text-[10px]">{item.state} • {item.tag}</p>
                        </div>
                      )}

                      {/* Sparkle badge on top of bar */}
                      <span className="text-xs select-none transition-transform group-hover:scale-125">
                        {item.icon}
                      </span>

                      {/* Bar Track */}
                      <div className="w-full max-w-[42px] h-32 bg-purple-50 rounded-xl flex items-end p-1 overflow-hidden border border-purple-100">
                        <div
                          className={`w-full rounded-lg transition-all duration-500 ${isToday
                            ? 'bg-gradient-to-t from-purple-700 via-purple-600 to-fuchsia-500 shadow-md'
                            : 'bg-gradient-to-t from-purple-500 to-purple-400 group-hover:from-purple-600 group-hover:to-purple-500'
                            }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>

                      {/* Day Label */}
                      <span
                        className={`text-xs font-semibold ${isToday ? 'text-teal font-bold' : 'text-text-light'
                          }`}
                      >
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </figure>

            {/* Neurodiversity Guidance Footer */}
            <div className="rounded-xl p-3 bg-purple-50/70 border border-purple-200/60 flex items-start gap-2.5 text-xs text-text-light">
              <Zap className="w-4 h-4 text-teal mt-0.5 flex-shrink-0" />
              <div>
                <strong className="text-text">Executive Function Insight:</strong>{' '}
                Short, predictable 15-minute intervals prevent cognitive overload and sensory exhaustion.
                Your learning streak respects rest days—progress is never lost!
              </div>
            </div>
          </div>
        )}

        {/* METRIC TAB 2: CONCEPT CONFIDENCE GALAXY */}
        {activeMetricTab === 'galaxy' && (
          <div className="card border-border bg-card p-6 animate-fade-in space-y-4">
            <p className="text-xs text-text-light">
              Demonstrated mastery across core subjects without time-based testing pressure:
            </p>

            <div className="space-y-4">
              {[
                {
                  subject: 'Introduction to Algebra & Logic',
                  pct: 85,
                  tag: 'Strong Foundation',
                  detail: 'Variables, expressions, and inverse operations understood intuitively',
                  color: '#7c3aed',
                  bg: '#f3e8ff',
                },
                {
                  subject: 'The Solar System & Planetary Science',
                  pct: 70,
                  tag: 'Steady Discovery',
                  detail: 'Inner rocky planets and the Sun explored with descriptive guides',
                  color: '#059669',
                  bg: '#d1fae5',
                },
                {
                  subject: 'Digital Literacy & Online Safety',
                  pct: 80,
                  tag: 'High Confidence',
                  detail: 'Account security and strong password creation mastered',
                  color: '#2563eb',
                  bg: '#dbeafe',
                },
                {
                  subject: 'Sensory Art & Creative Focus',
                  pct: 95,
                  tag: 'Creative Flow',
                  detail: 'Art studio exploration and color expression actively embraced',
                  color: '#d97706',
                  bg: '#fef3c7',
                },
              ].map((domain) => (
                <div key={domain.subject} className="p-3.5 rounded-xl border border-border bg-purple-50/20 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-text text-sm block">{domain.subject}</span>
                      <span className="text-[11px] text-text-light">{domain.detail}</span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-black text-sm" style={{ color: domain.color }}>
                        {domain.pct}%
                      </span>
                      <span className="badge ml-2 text-[10px]" style={{ background: domain.bg, color: domain.color }}>
                        {domain.tag}
                      </span>
                    </div>
                  </div>

                  {/* Accessible Progress Meter */}
                  <div
                    className="w-full bg-border rounded-full h-2.5 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={domain.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${domain.subject}: ${domain.pct}% mastery`}
                  >
                    <div
                      className="h-2.5 rounded-full transition-all duration-700"
                      style={{ width: `${domain.pct}%`, backgroundColor: domain.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* METRIC TAB 3: EXECUTIVE FUNCTION WINS */}
        {activeMetricTab === 'wins' && (
          <div className="card border-border bg-card p-6 animate-fade-in">
            <p className="text-xs text-text-light mb-4">
              Celebrating healthy learning strategies and cognitive self-advocacy:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  title: 'Sensory Pacing Champion',
                  desc: 'Maintained focused learning blocks under 25 minutes to protect energy.',
                  icon: Activity,
                  color: '#7c3aed',
                },
                {
                  title: 'Multi-Modal Reader',
                  desc: 'Activated Text-to-Speech support to reinforce comprehension.',
                  icon: Volume2,
                  color: '#059669',
                },
                {
                  title: 'Creative Reset Explorer',
                  desc: 'Used the Art Studio to decompress between checkpoint quizzes.',
                  icon: Palette,
                  color: '#d97706',
                },
                {
                  title: 'Curiosity Adventurer',
                  desc: 'Explored 3 distinct subject modules without feeling rushed.',
                  icon: Compass,
                  color: '#2563eb',
                },
              ].map((win) => {
                const Icon = win.icon;
                return (
                  <div
                    key={win.title}
                    className="p-4 rounded-xl border border-purple-200/80 bg-purple-50/40 flex items-start gap-3"
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs"
                      style={{ background: `${win.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: win.color }} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-text">{win.title}</h4>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      </div>
                      <p className="text-xs text-text-light mt-0.5">{win.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* 2.7. VOICE NAVIGATION COMMAND CENTER (Hidden in Deaf & Calm) */}
      {/* ============================================================ */}
      {!isDeafVisualMode && !calmFocusView && (
        <section
          aria-label="Voice Navigation Assistant"
          className="card border-2 border-purple-400/50 bg-gradient-to-br from-[#240542] via-[#3a0c6d] to-[#1a0433] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden space-y-6"
        >
          {/* Ambient background sparkles & soundwaves */}
          <div className="absolute top-4 right-6 pointer-events-none opacity-40">
            <Sparkles className="w-8 h-8 text-amber-300 sparkle-icon" />
          </div>
          <div className="absolute bottom-3 right-12 pointer-events-none opacity-20">
            <AudioWaveform className="w-20 h-20 text-purple-300" />
          </div>

          {/* Top Header Row with High-Visibility Mic Button & Action Title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              {/* Prominent High-Contrast Mic Button */}
              <div className="flex flex-col items-center flex-shrink-0">
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center transition-all cursor-pointer shadow-xl ${isListening
                    ? 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-rose-500/50 ring-8 ring-pink-300 animate-pulse scale-105'
                    : 'bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-100 text-purple-950 shadow-amber-400/30 ring-4 ring-amber-300/40 hover:scale-105 active:scale-95'
                    }`}
                  aria-label={isListening ? 'Click to stop listening' : 'Click to activate voice navigation'}
                  title={isListening ? 'Listening... click to stop' : 'Tap to speak a voice command (or press Alt + V)'}
                >
                  <Mic className="w-9 h-9 sm:w-10 sm:h-10 text-purple-950 stroke-[2.4]" />
                </button>
                <span className={`text-[11px] font-black uppercase tracking-wider mt-2 ${isListening ? 'text-pink-300 animate-pulse' : 'text-amber-300'}`}>
                  {isListening ? 'Listening...' : 'Tap to Speak'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-black text-xl sm:text-2xl text-white tracking-tight">
                    Voice-Guided Navigation
                  </h3>
                  <span className="badge badge-teal text-xs font-bold uppercase tracking-wide px-2.5 py-0.5">
                    🎙️ Hands-Free
                  </span>
                  <span className="badge badge-lavender text-xs font-bold px-2.5 py-0.5">
                    ⌨️ Press Alt + V
                  </span>
                </div>
                <p className="text-sm text-purple-200 font-medium max-w-xl leading-relaxed">
                  Empowered navigation for blind learners and hands-free study. Speak any command below to jump directly!
                </p>
              </div>
            </div>

            {/* Quick Hub Jump Buttons for Art & Games */}
            <div className="flex items-center gap-3 sm:self-center flex-shrink-0">
              <Link
                to="/student/art"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 active:scale-95 text-white border border-purple-300/40 font-bold text-sm transition-all shadow-sm"
                title="Open Art Ability Studio"
              >
                <Palette className="w-4 h-4 text-amber-300" />
                <span>🎨 Art Studio</span>
              </Link>
              <Link
                to="/student/games"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 active:scale-95 text-white border border-indigo-300/40 font-bold text-sm transition-all shadow-sm"
                title="Open Sensory Games"
              >
                <Gamepad2 className="w-4 h-4 text-emerald-300" />
                <span>🎮 Games</span>
              </Link>
              <Link
                to="/student/opportunities"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 active:scale-95 text-white border border-amber-300/40 font-bold text-sm transition-all shadow-sm"
                title="Open Govt Schemes & Jobs"
              >
                <Briefcase className="w-4 h-4 text-amber-300" />
                <span>💼 Govt Schemes & Jobs</span>
              </Link>
            </div>
          </div>

          {/* High-Visibility "SAY" Command Callout Box */}
          <div className="bg-purple-950/80 border-2 border-amber-400/50 rounded-2xl p-4 sm:p-5 shadow-inner relative z-10 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-800/70 pb-3">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-5 h-5 text-amber-300 animate-pulse flex-shrink-0" />
                <span className="text-base sm:text-lg font-black text-amber-300 uppercase tracking-wide">
                  {isListening ? 'Listening to You Now...' : 'Say Aloud Any Command:'}
                </span>
              </div>
              {isListening ? (
                <span className="text-sm font-bold text-pink-300 animate-pulse flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-400 animate-ping inline-block"></span>
                  Speak your destination now (e.g. &ldquo;Continue Learning&rdquo;)
                </span>
              ) : voiceFeedback ? (
                <span className="text-sm font-bold text-emerald-300 bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-500/40">
                  ✨ {voiceFeedback}
                </span>
              ) : (
                <span className="text-xs font-semibold text-purple-200">
                  Click any button or speak aloud into your microphone
                </span>
              )}
            </div>

            {/* Bold, prominent Voice Commands list */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 pt-1">
              {[
                { label: 'Learn Courses', icon: BookOpen, phrase: 'i wanna learn course today', hint: 'Interactive subject picker' },
                { label: 'Math Lessons', icon: Calculator, phrase: 'i wanna learn math today', hint: 'Understanding Numbers' },
                { label: 'Science World', icon: FlaskConical, phrase: 'i wanna learn science today', hint: 'Our Planet Earth' },
                { label: 'Sensory Games', icon: Gamepad2, phrase: 'games', hint: 'Memory & Sound Chimes' },
                { label: 'Govt Schemes', icon: Briefcase, phrase: 'jobs', hint: '4% quota & ADIP aids' },
                { label: 'Continue Lesson', icon: Play, phrase: 'continue learning', hint: 'Resume active lesson' },
                { label: 'Where Am I?', icon: Compass, phrase: 'where am i', hint: 'Spoken orientation' },
              ].map((cmd) => {
                const CmdIcon = cmd.icon;
                return (
                  <button
                    key={cmd.phrase}
                    onClick={() => executeCommand(cmd.phrase)}
                    className="p-3.5 rounded-xl bg-white text-purple-950 hover:bg-amber-300 hover:text-purple-950 active:scale-95 transition-all text-left shadow-md border-2 border-purple-200/60 cursor-pointer group flex flex-col justify-between gap-1.5"
                    title={`Click or say: "${cmd.phrase}"`}
                  >
                    <div className="flex items-center justify-between">
                      <CmdIcon className="w-5 h-5 text-purple-700 group-hover:text-purple-950 transition-colors" />
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-800 uppercase tracking-wider">
                        Say
                      </span>
                    </div>
                    <div>
                      <span className="font-black text-sm block leading-snug group-hover:text-purple-950">
                        &ldquo;{cmd.label}&rdquo;
                      </span>
                      <span className="text-[11px] text-purple-700 block font-medium mt-0.5">
                        {cmd.hint}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 2.8. AGE & EDUCATION RECOMMENDED COURSES SHELF               */}
      {/* ============================================================ */}
      <section aria-labelledby="recommended-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="recommended-heading" className="text-xl font-bold text-text flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                Recommended for Your Age & Education
              </h2>
              <span className="badge badge-purple text-xs font-bold px-2.5 py-0.5">
                Age {age} • {tierLabel}
              </span>
            </div>
            <p className="text-xs text-text-light mt-1">
              {rationale}
            </p>
          </div>
          <Link
            to="/student/learn"
            className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 sm:self-center"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendedCourses.slice(0, 3).map((item) => {
            const course = item.course;
            return (
              <div
                key={course.id}
                className="card border-2 border-border hover:border-purple-500 bg-card rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl group"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                    <img
                      src={course.imageUrl}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-400 text-slate-950 shadow-md">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{item.ageTag}</span>
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="text-xs text-amber-300 font-bold uppercase tracking-wider">{course.subject}</p>
                      <h3 className="text-base font-black truncate">{course.title}</h3>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3">
                    <p className="text-xs text-text-light leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                    <div className="p-3 rounded-2xl bg-surface border border-border text-[11px] text-text-light space-y-0.5">
                      <span className="font-bold text-purple-700 dark:text-purple-300 block">Learning Focus:</span>
                      <span>{item.learningFocus}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 pt-0">
                  <Link
                    to="/student/learn"
                    className="btn btn-primary w-full text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Start Course</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. YOUR LESSONS & COURSES                                    */}
      {/* ============================================================ */}
      <section aria-labelledby="lessons-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="lessons-heading" className="text-xl font-bold text-text flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal" />
            Your Lessons
          </h2>
          <Link
            to="/student/learn"
            className="btn btn-sm btn-ghost text-teal hover:bg-purple-100/50 inline-flex items-center gap-1 font-semibold"
          >
            <span>All Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Continue Learning Spotlight Card */}
        {continueLesson && (
          <div className="card card-sparkle border-purple-200 bg-card p-6 shadow-md shadow-purple-500/5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="badge badge-teal text-[11px] font-bold">CONTINUE WHERE YOU LEFT OFF</span>
                  <span className="text-xs text-text-light">{continueCourse?.title}</span>
                </div>
                <h3 className="text-xl font-bold text-text">{continueLesson.title}</h3>
                <p className="text-xs text-text-light max-w-xl">
                  {continueCourse?.description || 'Pick up your bite-sized lesson right from your last checkpoint.'}
                </p>
                <div className="flex items-center gap-4 text-xs text-text-light pt-1">
                  <span>⏱️ ~{continueLesson.estimatedMinutes} minutes</span>
                  <span>•</span>
                  <span>🎧 Text-to-Speech Ready</span>
                  <span>•</span>
                  <span>✨ Step-by-Step Guidance</span>
                </div>
              </div>

              <div className="flex-shrink-0 w-full sm:w-auto">
                <Link
                  to={`/student/lesson/${continueLesson.id}`}
                  className="btn btn-primary btn-lg w-full sm:w-auto shadow-md shadow-purple-500/20 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Continue Lesson</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {courses.slice(0, 3).map((course) => {
            const Icon = iconMap[course.icon] || BookOpen;
            return (
              <div key={course.id} className="card card-interactive border-2 border-purple-200/70 hover:border-purple-400 bg-card rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm group">
                <div className="relative h-36 w-full overflow-hidden bg-purple-950 flex-shrink-0">
                  {course.imageUrl && (
                    <img
                      src={course.imageUrl}
                      alt={`${course.title} — ${course.subject}`}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-950/80 via-transparent to-black/30 pointer-events-none" />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 flex items-center gap-1">
                      <Icon className="w-3 h-3 text-teal" />
                      <span>{course.subject}</span>
                    </span>
                  </div>
                  {course.badge && (
                    <div className="absolute bottom-2 left-2.5 text-[11px] font-bold text-amber-300 bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-400/30">
                      {course.badge}
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col justify-between flex-1 gap-2">
                  <div>
                    <h4 className="font-bold text-base text-text group-hover:text-purple-700 transition-colors mb-1 line-clamp-1">{course.title}</h4>
                    <p className="text-xs text-text-light line-clamp-2 leading-relaxed">{course.description}</p>
                  </div>

                  <div className="mt-2 pt-2.5 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-text-light font-medium">{course.lessonCount} lessons · ~{course.estimatedHours}h</span>
                    <Link
                      to={`/student/learn`}
                      className="text-xs font-bold text-teal hover:underline inline-flex items-center gap-1"
                    >
                      View Lessons <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. CREATIVE & SENSORY EXPLORATION LAUNCHPAD                  */}
      {/* ============================================================ */}
      <section aria-labelledby="creative-launchpad-heading" className="space-y-4">
        <div>
          <h2 id="creative-launchpad-heading" className="text-xl font-bold text-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal" />
            Creative & Sensory Spaces
          </h2>
          <p className="text-xs text-text-light">
            Dedicated spaces designed to nurture self-expression, cognitive recall, and sensory grounding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 0: BEYOND LIFE – REAL WORLD SIMULATOR */}
          <div className="card card-interactive border-2 border-teal-400/70 hover:border-teal-500 bg-card rounded-2xl overflow-hidden flex flex-col justify-between shadow-md group transition-all duration-300">
            <div
              className="relative h-44 sm:h-48 w-full overflow-hidden flex flex-col justify-between p-4 text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0f766e 55%, #4c1d95 100%)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                  🏙️ NEW · 3D Simulator
                </span>
                <span className="text-2xl">🐻</span>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-teal-200 uppercase tracking-wider">
                  Real-World Life Skills Town
                </p>
                <p className="text-lg font-black leading-tight text-white">
                  Beyond Life – Real World Simulator
                </p>
              </div>
              <div className="text-[11px] font-bold text-amber-300 bg-black/35 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/15 w-fit">
                🚦 Crossings · 🛒 Supermarket · 🐻 Milo Guide
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between flex-1 gap-4">
              <div className="space-y-2">
                <h3 className="text-lg font-black text-text group-hover:text-teal-700 transition-colors">
                  Beyond Life 3D Town
                </h3>
                <p className="text-xs sm:text-sm text-text-light leading-relaxed line-clamp-2">
                  Explore a calm, low-poly 3D town with Milo — practice road safety at pedestrian crossings and visit Beyond Fresh Mart with accessible controls.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                  <span className="badge badge-teal">🚦 Road Safety</span>
                  <span className="badge badge-amber">🛒 Supermarket</span>
                  <span className="badge badge-lavender">♿ Quick-Travel</span>
                </div>
              </div>

              <Link
                to="/student/games?tab=beyond-life"
                className="btn btn-primary w-full py-2.5 flex items-center justify-center gap-2 font-semibold text-sm shadow-md"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Launch Beyond Life 3D</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          {/* Card 1: Art Ability Studio Button & Info */}
          <div className="card card-interactive border-2 border-purple-200/70 hover:border-purple-400 bg-card rounded-2xl overflow-hidden flex flex-col justify-between shadow-md group transition-all duration-300">
            {/* Visual Hero Image */}
            <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-purple-950 flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80"
                alt="Colorful artist paint palette and creative canvas"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-950/85 via-transparent to-black/30 pointer-events-none" />
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-bold border border-white/20 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-300" />
                  <span>Freeform Studio</span>
                </span>
              </div>
              <div className="absolute bottom-2.5 left-3 text-[11px] font-bold text-amber-300 bg-purple-900/85 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-purple-400/30">
                🎨 Sensory Mood Palettes
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between flex-1 gap-4">
              <div className="space-y-2">
                <h3 className="text-lg font-black text-text group-hover:text-purple-700 transition-colors">
                  Art Ability & Creative Canvas
                </h3>
                <p className="text-xs sm:text-sm text-text-light leading-relaxed line-clamp-2">
                  Explore calming mood palettes (Lavender Peace, Forest Calm, Cosmic Nebula), draw without right or wrong answers, and save your artworks.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                  <span className="badge badge-teal">🎨 Sensory Palettes</span>
                  <span className="badge badge-lavender">✨ Tactile Grounding</span>
                  <span className="badge badge-success">🖼️ Art Gallery</span>
                </div>
              </div>

              <Link
                to="/student/art"
                className="btn btn-primary w-full py-2.5 flex items-center justify-center gap-2 font-semibold text-sm shadow-md shadow-purple-500/20"
              >
                <Palette className="w-4 h-4" />
                <span>Open Art Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 2: Sensory & Learning Games Button & Info */}
          <div className="card card-interactive border-2 border-indigo-200/70 hover:border-indigo-400 bg-card rounded-2xl overflow-hidden flex flex-col justify-between shadow-md group transition-all duration-300">
            {/* Visual Hero Image */}
            <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-indigo-950 flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80"
                alt="Glowing cosmic constellation stars and sensory games"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/85 via-transparent to-black/30 pointer-events-none" />
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-bold border border-white/20 flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Inclusive Play</span>
                </span>
              </div>
              <div className="absolute bottom-2.5 left-3 text-[11px] font-bold text-amber-300 bg-indigo-900/85 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-indigo-400/30">
                ⭐ Zero-Pressure Games
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between flex-1 gap-4">
              <div className="space-y-2">
                <h3 className="text-lg font-black text-text group-hover:text-indigo-700 transition-colors">
                  Educational & Sensory Games
                </h3>
                <p className="text-xs sm:text-sm text-text-light leading-relaxed line-clamp-2">
                  Enjoy low-pressure cognitive play: Constellation Memory Challenge, Sensory Sound Harmonizer, and literacy adventures without stressful countdown timers.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                  <span className="badge badge-teal">⭐ Constellation Match</span>
                  <span className="badge badge-lavender">🎵 Audio Harmonizer</span>
                  <span className="badge badge-success">🔤 Word Sparks</span>
                </div>
              </div>

              <Link
                to="/student/games"
                className="btn btn-outline w-full py-2.5 flex items-center justify-center gap-2 font-semibold text-sm hover:bg-purple-700 hover:text-white transition-colors"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Play Sensory Games</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* Pop-up 3D Sign Language Buddy (Lumi) for LuminaSign */}
      <SignLanguageBuddy3D
        isOpen={isDeafVisualMode && showSignBuddy3D}
        onClose={() => setShowSignBuddy3D(false)}
        signs={ISL_SIGNS}
        activeSignId={activeSign}
        onSelectSign={(id) => setActiveSign(id)}
      />

      {/* Pop-up Sensory Fidget Calm Corner for NeuroBloom */}
      <SensoryFidgetDrawer
        isOpen={isNeuroCalmMode && showFidgetDrawer}
        onClose={() => setShowFidgetDrawer(false)}
      />
    </div>
  );
}
