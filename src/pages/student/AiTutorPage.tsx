import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Trash2,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Lightbulb,
  HelpCircle,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Award,
  Layers,
  GraduationCap,
  Baby,
  Smile,
  Brain,
  Rocket,
  X,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { lessons } from '../../data/mockData';
import { useProgress } from '../../hooks/useProgress';
import { useAccessibility } from '../../hooks/useAccessibility';
import { analyzeTopicPerformance } from '../../services/recommendationService';
import type { LearningMode, TutorAction, TutorMessage, TutorQuizQuestion } from '../../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ModeOption {
  key: LearningMode;
  label: string;
  badge: string;
  icon: typeof Baby;
  desc: string;
}

const LEARNING_MODES: ModeOption[] = [
  {
    key: 'BEGINNER',
    label: 'Explain Like I\'m 5',
    badge: 'ELI5',
    icon: Baby,
    desc: 'Very simple words, fun analogies, short explanations, zero jargon.',
  },
  {
    key: 'EASY',
    label: 'Easy & Clear',
    badge: 'Simple',
    icon: Smile,
    desc: 'Gentle step-by-step explanations with clear, relatable examples.',
  },
  {
    key: 'INTERMEDIATE',
    label: 'Intermediate',
    badge: 'Standard',
    icon: Brain,
    desc: 'Balanced depth with proper concepts, reasoning, and context.',
  },
  {
    key: 'ADVANCED',
    label: 'Advanced',
    badge: 'Deep Dive',
    icon: Rocket,
    desc: 'Technical precision, underlying theory, nuances, and edge cases.',
  },
];

const SUGGESTED_QUESTIONS = [
  { title: 'Photosynthesis', q: 'How do plants make their own food through photosynthesis?' },
  { title: 'Fractions', q: 'Can you explain how fractions work using a pizza analogy?' },
  { title: 'Gravity', q: 'Why do things fall to the ground? How does gravity work?' },
  { title: 'Computer Code', q: 'How do computers understand code and turn it into programs?' },
  { title: 'Solar System', q: 'What are the planets in our solar system and how are they arranged?' },
  { title: 'Ecosystems', q: 'What is a food web and why is balance important in nature?' },
];

const ACTION_BUTTONS: { type: TutorAction; label: string; icon: typeof Lightbulb }[] = [
  { type: 'SIMPLIFY', label: 'Explain Simpler', icon: Smile },
  { type: 'EXAMPLE', label: 'Give an Example', icon: Lightbulb },
  { type: 'STEP_BY_STEP', label: 'Step by Step', icon: Layers },
  { type: 'SUMMARIZE', label: 'Summarize', icon: GraduationCap },
  { type: 'HINT', label: 'Give Me a Hint', icon: HelpCircle },
  { type: 'QUIZ', label: 'Quiz Me', icon: Award },
];

export default function AiTutorPage() {
  const { lessonId } = useParams<{ lessonId?: string }>();
  const [searchParams] = useSearchParams();
  const { settings } = useAccessibility();
  const voiceTutorRequested = searchParams.get('voiceTutor') === '1';
  const [interactiveTutorMode, setInteractiveTutorMode] = useState<boolean>(
    () => settings.experienceMode === 'blind-audio' || voiceTutorRequested
  );
  const isAudioFirst = settings.experienceMode === 'blind-audio' || interactiveTutorMode;

  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [learningMode, setLearningMode] = useState<LearningMode>('EASY');
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(() => isAudioFirst);
  const [isListening, setIsListening] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | undefined>(lessonId);

  // Activate Interactive Spoken Tutor Mode when triggered via "AI" voice command or Audio-First mode
  useEffect(() => {
    if (settings.experienceMode === 'blind-audio' || voiceTutorRequested) {
      setInteractiveTutorMode(true);
      setTtsEnabled(true);
    }
  }, [settings.experienceMode, voiceTutorRequested]);

  useEffect(() => {
    const onTutorModeOn = () => {
      setInteractiveTutorMode(true);
      setTtsEnabled(true);
    };
    window.addEventListener('bl-tutor-mode-on', onTutorModeOn);
    return () => window.removeEventListener('bl-tutor-mode-on', onTutorModeOn);
  }, []);

  // Quiz state map: messageId -> { questionIndex -> selectedOptionIndex }
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<number, number>>>({});

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  const { progress } = useProgress();

  // Compute live adaptive mastery profile from recent quiz attempts
  const adaptiveInsight = useMemo(() => {
    const perf = analyzeTopicPerformance(progress.quizAttempts);
    if (perf.length === 0) return null;
    const sorted = [...perf].sort((a, b) => a.percentage - b.percentage);
    const weakest = sorted[0];
    const strongest = sorted[sorted.length - 1];
    return {
      needsPractice: weakest && weakest.percentage < 75 ? weakest : null,
      mastered: strongest && strongest.percentage >= 80 ? strongest : null,
    };
  }, [progress.quizAttempts]);

  // Lesson context info
  const currentLesson = useMemo(() => {
    if (!activeLessonId) return null;
    return lessons.find((l) => l.id === activeLessonId) || null;
  }, [activeLessonId]);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessageRef = useRef<any>(null);
  const isAudioFirstRef = useRef(isAudioFirst);
  isAudioFirstRef.current = isAudioFirst;
  const loadingRef = useRef(loading);
  loadingRef.current = loading;
  const autoRearmTimerRef = useRef<any>(null);
  const silenceSendTimerRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>('');
  const hasSentCurrentTurnRef = useRef<boolean>(false);

  const startMicCleanly = useCallback(() => {
    if (!recognitionRef.current || loadingRef.current) return;
    // Instant barge-in: stop ongoing TTS before opening mic
    window.speechSynthesis?.cancel();
    if (autoRearmTimerRef.current) {
      clearTimeout(autoRearmTimerRef.current);
      autoRearmTimerRef.current = null;
    }
    if (silenceSendTimerRef.current) {
      clearTimeout(silenceSendTimerRef.current);
      silenceSendTimerRef.current = null;
    }
    liveTranscriptRef.current = '';
    hasSentCurrentTurnRef.current = false;

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      try {
        recognitionRef.current.abort();
        setTimeout(() => {
          if (loadingRef.current) return;
          try {
            recognitionRef.current?.start();
            setIsListening(true);
          } catch {
            setIsListening(false);
          }
        }, 160);
      } catch {
        setIsListening(false);
      }
    }
  }, []);

  // Speech Recognition setup (Web Speech API) — buffers the ENTIRE sentence & waits 1.5s silence before sending ONCE!
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        if (hasSentCurrentTurnRef.current || loadingRef.current) return;

        let fullFinal = '';
        let fullInterim = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            fullFinal += res[0].transcript + ' ';
          } else {
            fullInterim += res[0].transcript + ' ';
          }
        }

        const fullSentence = (fullFinal + fullInterim).replace(/\s+/g, ' ').trim();
        if (!fullSentence) return;

        liveTranscriptRef.current = fullSentence;
        // Show the growing sentence cleanly in the input box (never spamming partial chat bubbles!)
        setInputText(fullSentence);

        if (silenceSendTimerRef.current) {
          clearTimeout(silenceSendTimerRef.current);
        }

        // Wait 1.5s of silence after the student finishes speaking, then send ONE complete message
        if (isAudioFirstRef.current) {
          silenceSendTimerRef.current = setTimeout(() => {
            const finalToSend = liveTranscriptRef.current.trim();
            if (!finalToSend || hasSentCurrentTurnRef.current || loadingRef.current) return;

            hasSentCurrentTurnRef.current = true;
            silenceSendTimerRef.current = null;
            try {
              recognition.abort();
            } catch {}
            setIsListening(false);
            setInputText('');
            liveTranscriptRef.current = '';
            sendMessageRef.current?.(finalToSend);
          }, 1500);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        if (!silenceSendTimerRef.current) {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (autoRearmTimerRef.current) clearTimeout(autoRearmTimerRef.current);
      if (silenceSendTimerRef.current) clearTimeout(silenceSendTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Quietly open the microphone ONCE on load in Audio-First / Interactive Tutor mode (never overlapping intro speech!)
  useEffect(() => {
    if (!isAudioFirst) return;
    let cancelled = false;
    const waitAndStartMic = () => {
      if (cancelled) return;
      if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) {
        window.setTimeout(waitAndStartMic, 300);
        return;
      }
      startMicCleanly();
    };
    const t = window.setTimeout(waitAndStartMic, voiceTutorRequested ? 650 : 400);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [isAudioFirst, voiceTutorRequested, startMicCleanly]);

  // Global Spacebar (barge-in & speak) + Esc (stop speech) in Audio-First mode
  useEffect(() => {
    if (!isAudioFirst) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        window.speechSynthesis?.cancel();
        try {
          recognitionRef.current?.abort();
        } catch {}
        setIsListening(false);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (isListening) {
          try {
            recognitionRef.current?.stop();
          } catch {}
          setIsListening(false);
        } else {
          startMicCleanly();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAudioFirst, isListening, startMicCleanly]);

  // Text to speech helper — pauses mic before speaking & auto-rearms mic cleanly after!
  const speakText = useCallback(
    (text: string) => {
      if (!('speechSynthesis' in window)) return;
      if (autoRearmTimerRef.current) {
        clearTimeout(autoRearmTimerRef.current);
        autoRearmTimerRef.current = null;
      }
      // Pause mic while AI Tutor speaks (zero audio overlap!)
      try {
        recognitionRef.current?.abort();
      } catch {}
      setIsListening(false);
      window.speechSynthesis.cancel();

      // Clean markdown tags for natural, crystal-clear speech
      const clean = text
        .replace(/```[\s\S]*?```/g, ' code example ')
        .replace(/[*_#`[\]()~>]/g, ' ')
        .replace(/\n+/g, '. ')
        .replace(/\s+/g, ' ')
        .trim();

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => {
        if (isAudioFirstRef.current) {
          autoRearmTimerRef.current = setTimeout(() => {
            startMicCleanly();
          }, 550);
        }
      };
      window.speechSynthesis.speak(utterance);
    },
    [startMicCleanly]
  );

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      startMicCleanly();
    }
  };

  const sendMessage = async (
    textToSend?: string,
    actionType?: TutorAction,
    overrideHistory?: TutorMessage[]
  ) => {
    const messageContent = (textToSend !== undefined ? textToSend : inputText).trim();
    if (!messageContent && !actionType) return;

    const baseHistory = overrideHistory || messages;

    // Create user message
    const userMsgId = 'user-' + Date.now();
    const newUserMsg: TutorMessage = {
      id: userMsgId,
      role: 'user',
      content: actionType
        ? `[${actionType.replace('_', ' ')}] ${messageContent}`
        : messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...baseHistory, newUserMsg];
    setMessages(updatedMessages);
    if (!textToSend) setInputText('');
    setLoading(true);

    // Prepare history payload for API (up to last 8 turns)
    const historyPayload = baseHistory
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    try {
      // In Interactive Spoken Tutor Mode, ask Gemini to teach clearly AND end with 1 fun interactive question!
      const apiUserMessage = isAudioFirstRef.current
        ? `${messageContent}\n\n[Interactive Spoken Tutor Mode: Teach clearly and warmly in 2 to 4 short sentences with zero markdown symbols. Then ask 1 short, fun check-in question to keep our conversation interactive!]`
        : messageContent;

      const response = await api.tutorChat({
        userMessage: apiUserMessage,
        conversationHistory: historyPayload,
        learningMode,
        lessonTitle: currentLesson?.title,
        lessonContent: currentLesson?.sections?.map((s) => s.content).join(' '),
        actionType,
      });

      const aiMsgId = 'ai-' + Date.now();
      const newAiMsg: TutorMessage = {
        id: aiMsgId,
        role: 'model',
        content: response.aiMessage || '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isQuiz: response.isQuiz,
        quizQuestions: response.quizQuestions,
      };

      setMessages((prev) => [...prev, newAiMsg]);

      if ((ttsEnabled || isAudioFirst) && response.aiMessage) {
        speakText(response.aiMessage);
      }
    } catch (err: any) {
      console.error('Tutor chat failed:', err);
      const fallbackText =
        err.message ||
        'Sorry Champ! I had trouble connecting to the AI Tutor right now. Please try asking again.';
      const errorMsg: TutorMessage = {
        id: 'err-' + Date.now(),
        role: 'model',
        content: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
      if (ttsEnabled || isAudioFirst) {
        speakText(fallbackText);
      }
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };
  sendMessageRef.current = sendMessage;

  const handleActionClick = (actionType: TutorAction, lastAiMessage?: string) => {
    const topic = lastAiMessage || currentLesson?.title || 'this topic';
    sendMessage(topic, actionType);
  };

  const handleRetry = (failedIndex: number) => {
    const failedMsg = messages[failedIndex];
    if (!failedMsg) return;

    // Find the last user message before or at this point
    const prevHistory = messages.slice(0, failedIndex);
    const lastUser = [...prevHistory].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      sendMessage(lastUser.content, undefined, prevHistory.filter((m) => m.id !== lastUser.id));
    }
  };

  const handleNewChat = () => {
    window.speechSynthesis?.cancel();
    setMessages([]);
    setQuizAnswers({});
  };

  const handleSelectQuizOption = (messageId: string, qIndex: number, optIndex: number) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [messageId]: {
        ...(prev[messageId] || {}),
        [qIndex]: optIndex,
      },
    }));
  };

  const currentModeObj = LEARNING_MODES.find((m) => m.key === learningMode) || LEARNING_MODES[1];

  return (
    <div className="max-w-5xl mx-auto space-y-4 animate-fade-in pb-12">
      {/* Top Banner */}
      <div
        className="p-5 sm:p-7 rounded-3xl text-white shadow-xl relative overflow-hidden border-2 border-purple-950"
        style={{
          background: 'linear-gradient(135deg, #1e0538 0%, #3b0764 50%, #2e0854 100%)',
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-inner flex-shrink-0">
              <Bot className="w-7 h-7 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-xs">Beyond Limits AI Tutor</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-xs font-black shadow-xs flex items-center gap-1.5 border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-900 animate-ping" />
                  Gemini Powered
                </span>
              </div>
              <p className="text-xs sm:text-sm text-purple-100 font-semibold mt-1">
                Your kindest, most motivating AI mentor. Quick, punchy explanations with zero fluff!
              </p>
            </div>
          </div>

          {/* Quick Chat Actions */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => {
                const next = !ttsEnabled;
                setTtsEnabled(next);
                if (!next) window.speechSynthesis?.cancel();
              }}
              className={`btn btn-sm font-bold shadow-xs transition-all ${
                ttsEnabled
                  ? 'bg-amber-400 text-purple-950 hover:bg-amber-300 border border-amber-300'
                  : 'bg-white/20 text-white hover:bg-white/30 border border-white/40 backdrop-blur-xs'
              }`}
              title={ttsEnabled ? 'Disable Voice Reading' : 'Enable Voice Reading (TTS)'}
            >
              {ttsEnabled ? <Volume2 className="w-4 h-4 text-purple-950" /> : <VolumeX className="w-4 h-4 text-white" />}
              <span>{ttsEnabled ? 'Voice: ON' : 'Voice: OFF'}</span>
            </button>

            <button
              onClick={handleNewChat}
              className="btn btn-sm bg-white/20 text-white hover:bg-white/30 border border-white/40 font-bold shadow-xs backdrop-blur-xs transition-all"
              title="Start a fresh conversation"
            >
              <RefreshCw className="w-4 h-4" />
              <span>New Chat</span>
            </button>

            {messages.length > 0 && (
              <button
                onClick={handleNewChat}
                className="btn btn-sm bg-rose-600/40 text-white hover:bg-rose-600/60 border border-rose-300/50 font-bold shadow-xs backdrop-blur-xs transition-all"
                title="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* High-Contrast Lesson Context Card if active */}
        {currentLesson && (
          <div className="mt-4 p-3.5 rounded-2xl bg-purple-950/90 text-white shadow-lg border-2 border-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 text-purple-950 font-black text-xs uppercase tracking-wide shadow-xs flex-shrink-0">
                <BookOpen className="w-4 h-4 text-purple-950" />
                Active Lesson
              </span>
              <span className="font-black text-sm sm:text-base text-white truncate">
                &ldquo;{currentLesson.title}&rdquo;
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
              <Link
                to={`/student/lesson/${currentLesson.id}`}
                className="btn btn-sm bg-amber-400 hover:bg-amber-300 text-purple-950 font-black px-3.5 py-1.5 rounded-xl shadow-xs flex items-center gap-1.5 text-xs transition-all hover:scale-102"
              >
                <span>View Lesson</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => setActiveLessonId(undefined)}
                className="p-1.5 rounded-xl bg-white/20 hover:bg-rose-500 text-white transition-colors border border-white/30"
                title="Remove lesson context"
                aria-label="Remove lesson context"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Learning Mode Selector Bar */}
      <div className="p-4 rounded-2xl bg-white shadow-sm border-2 border-purple-300">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-black text-purple-950 uppercase tracking-wider flex items-center gap-1.5">
            <currentModeObj.icon className="w-4 h-4 text-purple-700" />
            Learning Mode:
            <span className="text-purple-700 font-black">{currentModeObj.label}</span>
          </span>
          <span className="text-xs text-purple-900 font-bold hidden sm:inline">{currentModeObj.desc}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {LEARNING_MODES.map((mode) => {
            const Icon = mode.icon;
            const isSelected = learningMode === mode.key;
            return (
              <button
                key={mode.key}
                onClick={() => setLearningMode(mode.key)}
                className={`p-3 rounded-xl border-2 text-left transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'border-purple-800 bg-purple-900 text-white shadow-md'
                    : 'border-purple-200 bg-purple-50/70 hover:border-purple-500 hover:bg-purple-100/80 text-purple-950'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? 'text-amber-300' : 'text-purple-700'
                    }`}
                  />
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isSelected
                        ? 'bg-amber-400 text-purple-950'
                        : 'bg-purple-200/80 text-purple-950'
                    }`}
                  >
                    {mode.badge}
                  </span>
                </div>
                <div className={`font-black text-xs ${isSelected ? 'text-white' : 'text-purple-950'}`}>
                  {mode.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div
        role="log"
        aria-live="polite"
        aria-label="AI Tutor conversation messages"
        className="card p-4 sm:p-6 bg-slate-50/80 min-h-[420px] max-h-[600px] overflow-y-auto space-y-4 border-2 border-purple-200/90 shadow-inner"
      >
        {/* Welcome State when no messages */}
        {messages.length === 0 && (
          <div className="py-6 text-center max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="w-16 h-16 rounded-3xl bg-purple-100 border-2 border-purple-300 flex items-center justify-center mx-auto shadow-sm text-purple-800">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black text-purple-950">Welcome, Champ! What are we conquering today? 🚀</h2>
              <p className="text-sm font-medium text-slate-700">
                Ask me any question you want to understand. I will give you quick, kind, and crystal-clear explanations with zero boring over-explaining!
              </p>
            </div>

            {/* Adaptive Tutor Coach Card (Synced with Quiz Topic Mastery) */}
            {adaptiveInsight && (adaptiveInsight.needsPractice || adaptiveInsight.mastered) && (
              <div className="p-4 rounded-2xl border-2 border-purple-400 bg-purple-950 text-white text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                    ⚡ Adaptive AI Coach
                  </span>
                  {adaptiveInsight.needsPractice ? (
                    <p className="text-xs sm:text-sm font-bold text-white">
                      Hey Champ! I noticed{' '}
                      <span className="text-amber-300 capitalize">
                        {adaptiveInsight.needsPractice.topic.replace(/-/g, ' ')}
                      </span>{' '}
                      was a bit tricky ({adaptiveInsight.needsPractice.percentage}%). Want a fun 30-second warm-up?
                    </p>
                  ) : (
                    <p className="text-xs sm:text-sm font-bold text-white">
                      You&apos;re crushing{' '}
                      <span className="text-emerald-300 capitalize">
                        {adaptiveInsight.mastered!.topic.replace(/-/g, ' ')}
                      </span>{' '}
                      ({adaptiveInsight.mastered!.percentage}%)! Ready for a fun Boss-Level challenge?
                    </p>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (adaptiveInsight.needsPractice) {
                      const topicName = adaptiveInsight.needsPractice.topic.replace(/-/g, ' ');
                      sendMessage(`Give me a super short, fun, encouraging 2-step warm-up to master ${topicName}!`);
                    } else if (adaptiveInsight.mastered) {
                      const topicName = adaptiveInsight.mastered.topic.replace(/-/g, ' ');
                      sendMessage(`Give me 1 exciting Boss-Level challenge puzzle on ${topicName}!`);
                    }
                  }}
                  className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shrink-0 cursor-pointer"
                >
                  {adaptiveInsight.needsPractice ? '⚡ Start 30s Warm-Up' : '🚀 Boss Challenge!'}
                </button>
              </div>
            )}

            {/* Suggested Starter Questions */}
            <div className="text-left space-y-2 pt-2">
              <p className="text-xs font-black text-purple-950 uppercase tracking-wider">
                Try asking one of these:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUGGESTED_QUESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(item.q)}
                    className="p-3.5 rounded-xl bg-purple-100/70 border-2 border-purple-300 hover:border-purple-800 hover:bg-purple-200/80 text-left transition-all flex items-start gap-2.5 group cursor-pointer shadow-xs"
                  >
                    <div className="w-7 h-7 rounded-lg bg-purple-900 text-amber-300 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform border border-purple-950">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-purple-950">
                        {item.title}
                      </div>
                      <div className="text-xs font-bold text-purple-900 line-clamp-1">{item.q}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Render Conversation Messages */}
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          const answersForThisQuiz = quizAnswers[msg.id] || {};

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
            >
              <div className={`flex items-start gap-2.5 max-w-[92%] sm:max-w-[80%]`}>
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-purple-800 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-1 border border-purple-900">
                    <Bot className="w-4 h-4 text-amber-300" />
                  </div>
                )}

                <div
                  className={`rounded-2xl p-4 text-sm leading-relaxed ${
                    isUser
                      ? 'text-white rounded-br-xs font-semibold shadow-md'
                      : msg.isError
                      ? 'bg-rose-100 border-2 border-rose-400 text-rose-950 rounded-bl-xs font-bold'
                      : 'bg-white border-2 border-purple-300 text-purple-950 rounded-bl-xs shadow-xs'
                  }`}
                  style={
                    isUser
                      ? { background: 'linear-gradient(135deg, #3b0764 0%, #1e0538 100%)' }
                      : undefined
                  }
                >
                  {/* Message content */}
                  {isUser ? (
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  ) : msg.isError ? (
                    <div className="whitespace-pre-wrap break-words text-rose-950">{msg.content}</div>
                  ) : (
                    <div className="markdown-content text-purple-950 leading-relaxed font-normal">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => (
                            <h1 className="text-base sm:text-lg font-black text-purple-950 mt-3 mb-1.5 border-b-2 border-purple-200 pb-1">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="text-sm sm:text-base font-black text-purple-950 mt-2.5 mb-1">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-xs sm:text-sm font-black text-purple-950 mt-2 mb-1">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => (
                            <p className="mb-2 last:mb-0 leading-relaxed text-sm text-purple-950 font-normal">
                              {children}
                            </p>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-black text-purple-950 bg-purple-100/90 px-1 py-0.5 rounded">
                              {children}
                            </strong>
                          ),
                          em: ({ children }) => (
                            <em className="italic text-purple-950 font-medium">
                              {children}
                            </em>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc list-outside pl-5 mb-2.5 space-y-1 text-sm text-purple-950">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal list-outside pl-5 mb-2.5 space-y-1 text-sm text-purple-950">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="leading-relaxed pl-0.5 text-purple-950 font-normal">
                              {children}
                            </li>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-purple-700 pl-3 py-1.5 my-2 bg-purple-100/70 rounded-r-md text-purple-950 font-semibold text-xs sm:text-sm">
                              {children}
                            </blockquote>
                          ),
                          code: ({ className, children, ...props }: any) => {
                            const match = /language-(\w+)/.exec(className || '');
                            const isBlock = Boolean(match) || String(children).includes('\n');
                            if (!isBlock) {
                              return (
                                <code
                                  className="px-1.5 py-0.5 mx-0.5 text-xs font-mono font-medium rounded-md bg-purple-100/80 text-purple-900 border border-purple-200"
                                  {...props}
                                >
                                  {children}
                                </code>
                              );
                            }
                            return (
                              <pre className="my-2 p-3 rounded-xl bg-gray-900 text-gray-100 font-mono text-xs overflow-x-auto leading-normal shadow-inner border border-gray-800">
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              </pre>
                            );
                          },
                          pre: ({ children }) => <>{children}</>,
                          table: ({ children }) => (
                            <div className="overflow-x-auto my-3 rounded-lg border border-purple-200">
                              <table className="min-w-full text-xs text-left divide-y divide-purple-200">
                                {children}
                              </table>
                            </div>
                          ),
                          thead: ({ children }) => (
                            <thead className="bg-purple-100/70 text-purple-950 font-bold">
                              {children}
                            </thead>
                          ),
                          tbody: ({ children }) => (
                            <tbody className="divide-y divide-purple-100 bg-white">
                              {children}
                            </tbody>
                          ),
                          tr: ({ children }) => <tr>{children}</tr>,
                          th: ({ children }) => (
                            <th className="px-3 py-2 font-black text-purple-950">
                              {children}
                            </th>
                          ),
                          td: ({ children }) => (
                            <td className="px-3 py-2 text-purple-950 font-medium">
                              {children}
                            </td>
                          ),
                          a: ({ href, children }) => (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-800 underline font-bold hover:text-purple-950 transition-colors"
                            >
                              {children}
                            </a>
                          ),
                          hr: () => <hr className="my-3 border-2 border-purple-200" />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}

                  {/* Dynamic Quiz Card if message contains quiz questions */}
                  {msg.isQuiz && msg.quizQuestions && msg.quizQuestions.length > 0 && (
                    <div className="mt-4 pt-4 border-t-2 border-purple-200 space-y-4">
                      <div className="flex items-center justify-between text-xs font-black text-purple-950">
                        <span className="flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-500" />
                          Interactive Practice Quiz ({msg.quizQuestions.length} Questions)
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-950 font-black border border-purple-300">
                          {Object.keys(answersForThisQuiz).length} / {msg.quizQuestions.length} answered
                        </span>
                      </div>

                      {msg.quizQuestions.map((q: TutorQuizQuestion, qIdx: number) => {
                        const selectedOpt = answersForThisQuiz[qIdx];
                        const isAnswered = selectedOpt !== undefined;
                        const isCorrect = selectedOpt === q.correctOptionIndex;

                        return (
                          <div
                            key={qIdx}
                            className="p-4 rounded-xl bg-purple-50/80 border-2 border-purple-200 space-y-3"
                          >
                            <p className="font-black text-sm text-purple-950">
                              {qIdx + 1}. {q.question}
                            </p>

                            <div className="space-y-2">
                              {q.options.map((opt: string, optIdx: number) => {
                                const isThisSelected = selectedOpt === optIdx;
                                const isThisCorrect = optIdx === q.correctOptionIndex;

                                let optStyle = 'border-2 border-purple-200 bg-white text-purple-950 font-bold hover:border-purple-600 hover:bg-purple-50';
                                if (isAnswered) {
                                  if (isThisCorrect) {
                                    optStyle = 'border-2 border-emerald-600 bg-emerald-100 text-emerald-950 font-black';
                                  } else if (isThisSelected && !isThisCorrect) {
                                    optStyle = 'border-2 border-rose-600 bg-rose-100 text-rose-950 font-black';
                                  } else {
                                    optStyle = 'border border-purple-200 bg-purple-50/60 text-purple-900 font-medium';
                                  }
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    disabled={isAnswered}
                                    onClick={() => handleSelectQuizOption(msg.id, qIdx, optIdx)}
                                    className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between cursor-pointer ${optStyle}`}
                                  >
                                    <span>{opt}</span>
                                    {isAnswered && isThisCorrect && (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                                    )}
                                    {isAnswered && isThisSelected && !isThisCorrect && (
                                      <XCircle className="w-4 h-4 text-rose-700 flex-shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Explanation revealed once answered */}
                            {isAnswered && (
                              <div
                                className={`text-xs p-3 rounded-xl flex items-start gap-2 border-2 ${
                                  isCorrect
                                    ? 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold'
                                    : 'bg-amber-100 text-amber-950 border-amber-300 font-bold'
                                }`}
                              >
                                <span className="font-black flex-shrink-0">
                                  {isCorrect ? '✅ Well done!' : '💡 Explanation:'}
                                </span>
                                <span>{q.explanation}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Message Footer: timestamp + actions */}
                  <div
                    className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-3 text-xs font-semibold ${
                      isUser ? 'border-white/20 text-purple-200' : 'border-purple-100 text-slate-600'
                    }`}
                  >
                    <span>{msg.timestamp}</span>

                    {!isUser && !msg.isError && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => speakText(msg.content)}
                          className="hover:text-purple-900 p-1 rounded-md transition-colors text-slate-600 hover:bg-purple-100"
                          title="Read aloud"
                          aria-label="Read aloud"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {msg.isError && (
                      <button
                        onClick={() => handleRetry(index)}
                        className="btn btn-xs bg-rose-600 text-white hover:bg-rose-700 flex items-center gap-1 font-bold"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Retry
                      </button>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-indigo-700 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-1 text-xs font-black">
                    You
                  </div>
                )}
              </div>

              {/* Follow-up Quick Action Chips after AI response */}
              {!isUser && !msg.isError && index === messages.length - 1 && (
                <div className="pl-10 flex items-center gap-2 flex-wrap pt-1.5">
                  <span className="text-xs font-black text-purple-950 uppercase tracking-wide mr-1">
                    Follow-up:
                  </span>
                  {ACTION_BUTTONS.map((act) => {
                    const ActIcon = act.icon;
                    return (
                      <button
                        key={act.type}
                        onClick={() => handleActionClick(act.type, msg.content)}
                        disabled={loading}
                        className="px-3 py-1.5 rounded-full text-xs font-bold bg-white border-2 border-purple-300 text-purple-950 hover:bg-purple-100 hover:border-purple-600 transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <ActIcon className="w-3.5 h-3.5 text-purple-700" />
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Thinking Indicator */}
        {loading && (
          <div className="flex items-start gap-2.5 max-w-[80%]">
            <div className="w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center flex-shrink-0 shadow-xs animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-purple-200 rounded-2xl rounded-bl-xs p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-medium text-purple-800">
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                <span>AI Tutor is thinking...</span>
                <span className="flex gap-1 ml-1">
                  <span className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  />
                  <span
                    className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"
                    style={{ animationDelay: '0.4s' }}
                  />
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Composer Box */}
      <div className="card p-3.5 sm:p-4 bg-white border-2 border-purple-300 shadow-md space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-end gap-2.5"
        >
          {/* Speech-to-text Mic button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`btn btn-icon ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse border-2 border-rose-700'
                : 'bg-purple-100 text-purple-900 hover:bg-purple-200 border-2 border-purple-300'
            }`}
            title={isListening ? 'Listening... click to stop' : 'Click to speak your question'}
          >
            {isListening ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-purple-950" />}
          </button>

          {/* Text Area */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                isListening
                  ? 'Listening to you speak...'
                  : currentLesson
                  ? `Ask anything about "${currentLesson.title}", Champ!...`
                  : 'Ask me anything, Champ!... (Enter to send)'
              }
              disabled={loading}
              className="w-full resize-none rounded-xl border-2 border-purple-300 px-3.5 py-2.5 text-sm font-bold text-purple-950 placeholder:text-purple-600 focus:border-purple-800 focus:ring-2 focus:ring-purple-300 transition-all outline-hidden bg-white shadow-2xs"
            />
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="btn btn-primary h-11 px-5 flex items-center gap-1.5 bg-purple-900 hover:bg-purple-950 disabled:opacity-50 text-white font-black rounded-xl shadow-sm cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>

        <div className="flex items-center justify-between text-xs font-bold text-purple-950 px-1">
          <span>
            {isListening ? (
              <span className="text-rose-700 font-black animate-pulse">
                🎙️ Listening... Speak clearly into your microphone
              </span>
            ) : (
              'Press Enter to send, Shift+Enter for new line'
            )}
          </span>
          <span className="hidden sm:inline">
            Active Mode: <strong className="text-purple-900 font-black">{currentModeObj.label}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
