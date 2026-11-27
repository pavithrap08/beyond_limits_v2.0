import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  RotateCcw,
  Trash2,
  Delete,
  Sparkles,
  CheckCircle2,
  Wind,
  MessageSquare,
  Play,
  Square,
  Star,
  Send,
} from 'lucide-react';

type StudioTab = 'aac' | 'breath' | 'practice' | 'roleplay';
type AacCategory = 'starters' | 'classroom' | 'feelings' | 'needs';

interface AacTile {
  id: string;
  label: string;
  emoji: string;
  category: AacCategory;
  colorClass: string;
}

const AAC_TILES: AacTile[] = [
  // Starters (amber/gold)
  { id: 'i-want', label: 'I want', emoji: '👉', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },
  { id: 'i-need', label: 'I need', emoji: '🙋', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },
  { id: 'i-feel', label: 'I feel', emoji: '💛', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },
  { id: 'can-you', label: 'Can you', emoji: '🤝', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },
  { id: 'please', label: 'Please', emoji: '🙏', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },
  { id: 'thank-you', label: 'Thank you', emoji: '🌟', category: 'starters', colorClass: 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200' },

  // Classroom (sky/blue)
  { id: 'help', label: 'Help', emoji: '🆘', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },
  { id: 'question', label: 'a question', emoji: '❓', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },
  { id: 'repeat', label: 'repeat that', emoji: '🔁', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },
  { id: 'slower', label: 'go slower', emoji: '🐢', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },
  { id: 'understand', label: 'I understand', emoji: '💡', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },
  { id: 'finished', label: 'I am done', emoji: '✅', category: 'classroom', colorClass: 'bg-sky-100 border-sky-400 text-sky-950 hover:bg-sky-200' },

  // Feelings (purple/rose)
  { id: 'happy', label: 'happy', emoji: '😊', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },
  { id: 'calm', label: 'calm', emoji: '😌', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },
  { id: 'excited', label: 'excited', emoji: '🤩', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },
  { id: 'tired', label: 'tired', emoji: '😴', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },
  { id: 'confused', label: 'confused', emoji: '🤔', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },
  { id: 'overwhelmed', label: 'a quiet moment', emoji: '🌿', category: 'feelings', colorClass: 'bg-purple-100 border-purple-400 text-purple-950 hover:bg-purple-200' },

  // Daily Needs (emerald)
  { id: 'water', label: 'water', emoji: '💧', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
  { id: 'break', label: 'a break', emoji: '🧘', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
  { id: 'restroom', label: 'the restroom', emoji: '🚪', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
  { id: 'teacher', label: 'my teacher', emoji: '👩‍🏫', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
  { id: 'friend', label: 'a friend', emoji: '🤗', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
  { id: 'music', label: 'calm music', emoji: '🎵', category: 'needs', colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200' },
];

const QUICK_PHRASES = [
  { label: 'Yes', emoji: '✅' },
  { label: 'No', emoji: '✋' },
  { label: 'Help please', emoji: '🙋' },
  { label: 'I need a break', emoji: '🌿' },
  { label: 'Please repeat', emoji: '🔁' },
  { label: 'Thank you!', emoji: '💛' },
];

interface ArticulationCard {
  id: string;
  word: string;
  syllables: string;
  level: 'Lip Sounds' | 'Vowel Flow' | 'Everyday Words';
  emoji: string;
  mouthCue: string;
  mouthShape: string;
  tip: string;
}

const ARTICULATION_CARDS: ArticulationCard[] = [
  {
    id: 'mama',
    word: 'Ma-Ma',
    syllables: 'MA · MA',
    level: 'Lip Sounds',
    emoji: '💋',
    mouthCue: 'Press both lips softly together, hum gently through your nose, then open wide for "Ah".',
    mouthShape: 'Closed Lips → Open Circle',
    tip: 'Place two fingers lightly on your cheek to feel the warm hum.',
  },
  {
    id: 'papa',
    word: 'Pa-Pa',
    syllables: 'PA · PA',
    level: 'Lip Sounds',
    emoji: '🫧',
    mouthCue: 'Close lips gently, build a tiny puff of air, and pop them open cleanly.',
    mouthShape: 'Soft Press → Gentle Pop',
    tip: 'Hold your palm in front of your mouth to feel the soft breeze on "P".',
  },
  {
    id: 'baba',
    word: 'Ba-Ba',
    syllables: 'BA · BA',
    level: 'Lip Sounds',
    emoji: '🎈',
    mouthCue: 'Close both lips and turn your voice ON as you open into a smooth "Bah".',
    mouthShape: 'Voiced Lips → Wide Open',
    tip: 'Just like "Pa", but with a gentle hum in your throat.',
  },
  {
    id: 'ah-oo',
    word: 'Ahhh - Oooo',
    syllables: 'AHHH → OOOO',
    level: 'Vowel Flow',
    emoji: '🌊',
    mouthCue: 'Open your jaw wide for a relaxed "Ahhh", then round your lips like a straw for "Oooo".',
    mouthShape: 'Wide Open → Round O',
    tip: 'Take a calm breath first and glide smoothly between the two shapes.',
  },
  {
    id: 'hello',
    word: 'Hello',
    syllables: 'HEL · LO',
    level: 'Everyday Words',
    emoji: '👋',
    mouthCue: 'Start with a soft warm sigh ("H"), lift tongue tip behind upper teeth ("L"), finish with a round "O".',
    mouthShape: 'Soft Sigh → Tongue Up → Round O',
    tip: 'Smile gently while saying it — it makes the sound brighter!',
  },
  {
    id: 'water',
    word: 'Water',
    syllables: 'WA · TER',
    level: 'Everyday Words',
    emoji: '💧',
    mouthCue: 'Round your lips tight for "W", open to "Ah", then tap tongue tip lightly for "Ter".',
    mouthShape: 'Round W → Open Ah → Soft Tap',
    tip: 'Go slow and celebrate each clear syllable.',
  },
  {
    id: 'thankyou',
    word: 'Thank you',
    syllables: 'THANK · YOU',
    level: 'Everyday Words',
    emoji: '🌟',
    mouthCue: 'Rest tongue tip gently between teeth for a soft breeze "Th", then glide into "You".',
    mouthShape: 'Gentle Breeze → Round You',
    tip: 'No rush — breaking into two beats makes it super clear.',
  },
  {
    id: 'helpme',
    word: 'Help me',
    syllables: 'HELP · ME',
    level: 'Everyday Words',
    emoji: '🤝',
    mouthCue: 'Soft breath "H", quick lip pop "P", then press lips together for a humming "M" into "Ee".',
    mouthShape: 'Soft H → Lip Pop → Smile Ee',
    tip: 'A super empowering phrase to practice with either voice or AAC!',
  },
];

interface RoleplayScenario {
  id: string;
  title: string;
  emoji: string;
  partnerName: string;
  prompt: string;
  options: { label: string; emoji: string; reply: string }[];
}

const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'teacher-help',
    title: 'Asking a Teacher for Help',
    emoji: '👩‍🏫',
    partnerName: 'Ms. Priya (Teacher)',
    prompt: 'Hi Champ! I noticed you paused on this math step. How can I support you right now?',
    options: [
      { label: 'Can you please explain this step slowly?', emoji: '🐢', reply: 'Of course! Let us go through it one small step at a time together.' },
      { label: 'I need a short breathing break first.', emoji: '🌿', reply: 'Great self-advocacy! Take all the calm breaths you need, then we will continue.' },
      { label: 'I understand now, thank you!', emoji: '💡', reply: 'Wonderful! You are doing an amazing job today!' },
    ],
  },
  {
    id: 'greeting-friend',
    title: 'Greeting a Classmate',
    emoji: '🤗',
    partnerName: 'Aarav (Classmate)',
    prompt: 'Hey! Good morning! Are you ready for Art Studio today?',
    options: [
      { label: 'Hello! Yes, I feel excited!', emoji: '🤩', reply: 'Awesome! Let us paint something cool side by side!' },
      { label: 'Hi! I feel a little quiet today.', emoji: '😌', reply: 'Totally cool! We can just sit near each other and draw peacefully.' },
      { label: 'Can you show me what we are making?', emoji: '🎨', reply: 'Sure thing! I will show you the colors and brushes right now.' },
    ],
  },
  {
    id: 'sensory-break',
    title: 'Requesting a Sensory Break',
    emoji: '🧘',
    partnerName: 'Coach Sam',
    prompt: 'The classroom got a little noisy just now. How are you feeling?',
    options: [
      { label: 'I need a quiet space for 5 minutes please.', emoji: '🌿', reply: 'Thank you for telling me clearly! Head right over to the calm corner.' },
      { label: 'I want water and a quick stretch.', emoji: '💧', reply: 'Smart choice! Hydrate and stretch — I will save your spot.' },
      { label: 'I feel calm and ready to keep learning.', emoji: '😊', reply: 'Love that! Let us jump right back into your next mission.' },
    ],
  },
];

export default function SpeechTherapyPage() {
  const [activeTab, setActiveTab] = useState<StudioTab>('aac');

  // --- Shared Speech Synthesis Helper ---
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [isSpeakingNow, setIsSpeakingNow] = useState(false);

  const speakText = useCallback(
    (text: string, rateOverride?: number) => {
      if (!text.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = rateOverride ?? speechRate;
        utter.pitch = 1.05;
        utter.onstart = () => setIsSpeakingNow(true);
        utter.onend = () => setIsSpeakingNow(false);
        utter.onerror = () => setIsSpeakingNow(false);
        window.speechSynthesis.speak(utter);
      } catch {
        setIsSpeakingNow(false);
      }
    },
    [speechRate]
  );

  // --- Tab 1: AAC Tap-to-Talk State ---
  const [aacCategory, setAacCategory] = useState<AacCategory>('starters');
  const [sentenceTiles, setSentenceTiles] = useState<AacTile[]>([]);
  const [autoSpeakTile, setAutoSpeakTile] = useState(true);
  const [customPhrase, setCustomPhrase] = useState('');

  const handleTileTap = (tile: AacTile) => {
    setSentenceTiles((prev) => [...prev, tile]);
    if (autoSpeakTile) {
      speakText(tile.label);
    }
  };

  const fullSentence = sentenceTiles.map((t) => t.label).join(' ');

  // --- Tab 2: Breath & Live Mic Bubble State ---
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale Slowly' | 'Hold Gently' | 'Hum "Mmmm"' | 'Relax'>('Inhale Slowly');
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [breathStars, setBreathStars] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const steadyFramesRef = useRef(0);

  // Guided breathing timer
  useEffect(() => {
    if (!breathRunning) return;
    const phases: Array<{ name: typeof breathPhase; ms: number }> = [
      { name: 'Inhale Slowly', ms: 4000 },
      { name: 'Hold Gently', ms: 2000 },
      { name: 'Hum "Mmmm"', ms: 4000 },
      { name: 'Relax', ms: 2000 },
    ];
    let idx = 0;
    setBreathPhase(phases[0].name);
    let timerId = 0;

    const next = () => {
      idx = (idx + 1) % phases.length;
      setBreathPhase(phases[idx].name);
      if (idx === 0) setBreathStars((s) => s + 1);
      timerId = window.setTimeout(next, phases[idx].ms);
    };
    timerId = window.setTimeout(next, phases[0].ms);
    return () => window.clearTimeout(timerId);
  }, [breathRunning]);

  const stopMicBubble = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    setMicActive(false);
    setMicLevel(0);
  }, []);

  const startMicBubble = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      steadyFramesRef.current = 0;

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const normalized = Math.min(1, rms * 5.5);
        setMicLevel(normalized);

        if (normalized > 0.16) {
          steadyFramesRef.current += 1;
          if (steadyFramesRef.current === 70) {
            setBreathStars((s) => s + 1);
            steadyFramesRef.current = 0;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicError('Microphone not available right now — you can still use the Guided Breath Pacer below!');
      stopMicBubble();
    }
  };

  useEffect(() => {
    return () => {
      stopMicBubble();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopMicBubble]);

  // --- Tab 3: Articulation Practice State ---
  const [selectedCardId, setSelectedCardId] = useState(ARTICULATION_CARDS[0].id);
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [isCheckingSpeech, setIsCheckingSpeech] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<string | null>(null);

  const activeCard = ARTICULATION_CARDS.find((c) => c.id === selectedCardId) || ARTICULATION_CARDS[0];

  const markPracticed = (id: string, message: string) => {
    setPracticedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setPracticeFeedback(message);
  };

  const handleTrySpeakingCard = () => {
    interface BrowserSpeechRec {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRec;
      webkitSpeechRecognition?: new () => BrowserSpeechRec;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      markPracticed(
        activeCard.id,
        `Great practice! Speech mic check isn't supported in this browser, so we celebrated your effort right away! ⭐`
      );
      return;
    }

    try {
      window.speechSynthesis?.cancel();
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 3;
      setIsCheckingSpeech(true);
      setPracticeFeedback('Listening calmly... take your time and say the word whenever ready 🎤');

      rec.onresult = (event) => {
        const heard = event.results?.[0]?.[0]?.transcript?.trim() || '';
        const targetClean = activeCard.word.toLowerCase().replace(/[^a-z]/g, '');
        const heardClean = heard.toLowerCase().replace(/[^a-z]/g, '');
        setIsCheckingSpeech(false);
        if (heardClean.includes(targetClean) || targetClean.includes(heardClean)) {
          markPracticed(activeCard.id, `🌟 Crystal clear! I heard "${heard}" — amazing articulation!`);
        } else {
          markPracticed(
            activeCard.id,
            `⭐ Awesome try! I heard "${heard || 'your voice'}" — every practice builds stronger speech muscles!`
          );
        }
      };

      rec.onerror = () => {
        setIsCheckingSpeech(false);
        setPracticeFeedback('No pressure! Tap "Listen Slowly" again or tap "I Practiced This ⭐" anytime.');
      };

      rec.onend = () => setIsCheckingSpeech(false);
      rec.start();
    } catch {
      setIsCheckingSpeech(false);
    }
  };

  // --- Tab 4: Roleplay State ---
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedReply, setSelectedReply] = useState<{ label: string; reply: string } | null>(null);
  const activeScenario = ROLEPLAY_SCENARIOS[scenarioIdx];

  const bubbleScale = micActive
    ? 1 + micLevel * 0.65
    : breathRunning
      ? breathPhase === 'Inhale Slowly' || breathPhase === 'Hold Gently'
        ? 1.38
        : 0.92
      : 1;

  return (
    <div className="space-y-5 pb-10">
      {/* Hero Header */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-teal-400/50"
        style={{ background: 'linear-gradient(135deg, #134e4a 0%, #0f766e 48%, #4c1d95 100%)' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              🗣️ Speech &amp; AAC Studio · Non-Speaking &amp; Speech Therapy Support
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Your Voice, Your Way — Tap, Breathe, or Speak ✨
            </h1>
            <p className="text-xs sm:text-sm text-teal-50 max-w-2xl">
              Whether you communicate by tapping picture tiles, warming up your breath, or practicing sounds at your own gentle pace, every way of expressing yourself is celebrated here.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-bold text-white flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-300" />
              <span>{practicedIds.length}/{ARTICULATION_CARDS.length} Sounds Practiced</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-bold text-white flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-teal-200" />
              <span>{breathStars} Calm Breath Stars</span>
            </span>
          </div>
        </div>
      </section>

      {/* Studio Mode Tabs */}
      <div
        role="tablist"
        aria-label="Speech and AAC Studio sections"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {[
          { id: 'aac' as const, emoji: '🗣️', title: 'Tap-to-Talk AAC', desc: 'Build & speak sentences' },
          { id: 'breath' as const, emoji: '🫧', title: 'Breath Warm-Up', desc: 'Calm voice bubble' },
          { id: 'practice' as const, emoji: '👄', title: 'Sound Practice', desc: 'Mouth cues & gentle check' },
          { id: 'roleplay' as const, emoji: '💬', title: 'Daily Roleplay', desc: 'Tap or speak replies' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-purple-800 text-white border-purple-500 shadow-md'
                  : 'bg-card border-border/60 text-text hover:border-purple-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{tab.emoji}</span>
                <span className="font-extrabold text-sm">{tab.title}</span>
              </div>
              <p className={`text-xs mt-1 ${active ? 'text-purple-100' : 'text-text-light'}`}>
                {tab.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* ============================================================ */}
      {/* TAB 1: TAP-TO-TALK AAC COMMUNICATION BOARD                   */}
      {/* ============================================================ */}
      {activeTab === 'aac' && (
        <div className="space-y-4">
          {/* Sentence Strip */}
          <div className="card space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-text flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                <span>My Sentence Strip</span>
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-light cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSpeakTile}
                    onChange={(e) => setAutoSpeakTile(e.target.checked)}
                    className="rounded accent-purple-700"
                  />
                  <span>Speak each tile on tap</span>
                </label>
                <div className="flex items-center gap-1 bg-sage/60 px-2 py-1 rounded-xl border border-border/40 text-xs">
                  <span className="font-bold text-text-light">Speed:</span>
                  {[
                    { label: 'Slow', val: 0.72 },
                    { label: 'Normal', val: 0.92 },
                    { label: 'Crisp', val: 1.08 },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSpeechRate(s.val)}
                      className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                        speechRate === s.val ? 'bg-purple-700 text-white' : 'text-text hover:bg-white/60'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Sentence Box */}
            <div className="min-h-[76px] p-3 rounded-2xl bg-sage/40 border-2 border-dashed border-purple-400/60 flex flex-wrap items-center gap-2">
              {sentenceTiles.length === 0 ? (
                <span className="text-sm text-text-light italic">
                  Tap picture tiles below to build a sentence (for example: &ldquo;I need&rdquo; + &ldquo;help&rdquo; + &ldquo;please&rdquo;)...
                </span>
              ) : (
                sentenceTiles.map((tile, idx) => (
                  <span
                    key={`${tile.id}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-700 text-white text-sm font-bold shadow-xs"
                  >
                    <span>{tile.emoji}</span>
                    <span>{tile.label}</span>
                  </span>
                ))
              )}
            </div>

            {/* Sentence Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={sentenceTiles.length === 0}
                onClick={() => speakText(fullSentence)}
                className="btn btn-primary text-sm font-extrabold"
              >
                <Volume2 className="w-4 h-4" />
                <span>{isSpeakingNow ? 'Speaking...' : 'Speak Sentence Aloud'}</span>
              </button>
              <button
                type="button"
                disabled={sentenceTiles.length === 0}
                onClick={() => setSentenceTiles((prev) => prev.slice(0, -1))}
                className="btn btn-outline btn-sm"
              >
                <Delete className="w-4 h-4" />
                <span>Undo Last</span>
              </button>
              <button
                type="button"
                disabled={sentenceTiles.length === 0}
                onClick={() => setSentenceTiles([])}
                className="btn btn-ghost btn-sm"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Instant 1-Tap Essential Phrases */}
          <div className="card space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-text-light">
              ⚡ Instant One-Tap Speak
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PHRASES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => speakText(p.label)}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-transform active:scale-95"
                >
                  <span>{p.emoji}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter + AAC Picture Tiles */}
          <div className="card space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'starters' as const, label: '👉 Sentence Starters' },
                { id: 'classroom' as const, label: '📚 Classroom' },
                { id: 'feelings' as const, label: '💛 Feelings' },
                { id: 'needs' as const, label: '🌿 Daily Needs' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setAacCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                    aacCategory === cat.id
                      ? 'bg-purple-800 text-white border-purple-500 shadow-sm'
                      : 'bg-card text-text border-border/50 hover:border-purple-400'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {AAC_TILES.filter((t) => t.category === aacCategory).map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTileTap(tile)}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 text-center shadow-xs transition-all active:scale-95 cursor-pointer ${tile.colorClass}`}
                >
                  <span className="text-3xl" aria-hidden="true">{tile.emoji}</span>
                  <span className="text-sm font-extrabold leading-tight">{tile.label}</span>
                </button>
              ))}
            </div>

            {/* Custom Type-to-Speak Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (customPhrase.trim()) speakText(customPhrase.trim());
              }}
              className="pt-2 border-t border-border/30 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="Or type anything you want spoken aloud..."
                className="input flex-1"
                aria-label="Type a custom phrase to speak aloud"
              />
              <button
                type="submit"
                disabled={!customPhrase.trim()}
                className="btn btn-primary"
              >
                <Send className="w-4 h-4" />
                <span>Speak Typed Text</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: BREATH & VOICE WARM-UP BUBBLE                         */}
      {/* ============================================================ */}
      {activeTab === 'breath' && (
        <div className="card max-w-3xl mx-auto text-center space-y-5 py-7">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-text">🫧 Calm Breath &amp; Voice Bubble</h2>
            <p className="text-sm text-text-light max-w-lg mx-auto">
              Warm up your breath before speaking! Use the <strong>Guided Pacer</strong>, or turn on the <strong>Live Mic Bubble</strong> and gently hum (&ldquo;Mmmmm&rdquo;) or blow to inflate the glowing orb.
            </p>
          </div>

          {/* Animated Bubble Stage */}
          <div className="h-60 flex items-center justify-center relative">
            <div
              className="w-36 h-36 rounded-full flex flex-col items-center justify-center text-white font-extrabold shadow-2xl border-4 border-sky-300/80 transition-transform duration-300 ease-out"
              style={{
                transform: `scale(${bubbleScale})`,
                background: 'radial-gradient(circle at 30% 30%, #38bdf8, #4f46e5 65%, #312e81 100%)',
                boxShadow: '0 0 40px rgba(56, 189, 248, 0.45)',
              }}
            >
              <span className="text-2xl mb-1">{micActive ? '🎤' : '🫧'}</span>
              <span className="text-xs px-2 text-center leading-tight">
                {micActive
                  ? micLevel > 0.16
                    ? 'Great steady breath!'
                    : 'Hum or blow gently...'
                  : breathRunning
                    ? breathPhase
                    : 'Ready when you are'}
              </span>
            </div>
          </div>

          {micError && (
            <p className="text-xs font-semibold text-amber-700 bg-amber-100 border border-amber-300 rounded-xl px-3 py-2 inline-block">
              {micError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (micActive) stopMicBubble();
                setBreathRunning((r) => !r);
              }}
              className="btn btn-primary"
            >
              {breathRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{breathRunning ? 'Stop Guided Pacer' : 'Start Guided Breath Pacer'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBreathRunning(false);
                if (micActive) stopMicBubble();
                else startMicBubble();
              }}
              className={`btn ${micActive ? 'bg-rose-600 text-white hover:bg-rose-700' : 'btn-outline'}`}
            >
              {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{micActive ? 'Stop Live Mic Bubble' : 'Try Live Mic Bubble'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: GUIDED SOUND & ARTICULATION PRACTICE                  */}
      {/* ============================================================ */}
      {activeTab === 'practice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Card Picker List */}
          <div className="lg:col-span-5 card space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-text-light">
              Choose a Sound or Word ({practicedIds.length}/{ARTICULATION_CARDS.length})
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {ARTICULATION_CARDS.map((card) => {
                const isSelected = card.id === activeCard.id;
                const done = practicedIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedCardId(card.id);
                      setPracticeFeedback(null);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-800 text-white border-purple-500 shadow-md'
                        : 'bg-card text-text border-border/50 hover:border-purple-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{card.emoji}</span>
                      {done && <CheckCircle2 className={`w-4 h-4 ${isSelected ? 'text-amber-300' : 'text-emerald-600'}`} />}
                    </div>
                    <p className="font-extrabold text-sm mt-1">{card.word}</p>
                    <p className={`text-[11px] ${isSelected ? 'text-purple-200' : 'text-text-light'}`}>
                      {card.level}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Articulation Coach Card */}
          <div className="lg:col-span-7 card space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-lavender">{activeCard.level}</span>
                <span className="badge badge-amber">👄 {activeCard.mouthShape}</span>
              </div>

              <div className="text-center py-4 rounded-2xl bg-sage/50 border border-border/40 space-y-1">
                <span className="text-4xl block">{activeCard.emoji}</span>
                <h3 className="text-3xl sm:text-4xl font-black text-text tracking-wide">
                  {activeCard.word}
                </h3>
                <p className="text-sm font-extrabold tracking-widest text-purple-700">
                  {activeCard.syllables}
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950">
                  <p className="font-extrabold text-xs uppercase tracking-wider mb-1">👄 Mouth &amp; Lip Placement</p>
                  <p>{activeCard.mouthCue}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                  <p className="font-extrabold text-xs uppercase tracking-wider mb-1">✨ Therapist Tip</p>
                  <p>{activeCard.tip}</p>
                </div>
              </div>

              {practiceFeedback && (
                <div className="p-3.5 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-950 text-sm font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{practiceFeedback}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => speakText(activeCard.word, 0.68)}
                className="btn btn-primary"
              >
                <Volume2 className="w-4 h-4" />
                <span>Listen Slowly (0.7×)</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(activeCard.word, 0.95)}
                className="btn btn-secondary"
              >
                <Volume2 className="w-4 h-4" />
                <span>Normal Speed</span>
              </button>
              <button
                type="button"
                disabled={isCheckingSpeech}
                onClick={handleTrySpeakingCard}
                className="btn btn-outline"
              >
                <Mic className="w-4 h-4" />
                <span>{isCheckingSpeech ? 'Listening...' : 'Try Saying It'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  markPracticed(
                    activeCard.id,
                    `⭐ Celebrated! Practicing "${activeCard.word}" at your own pace counts 100%!`
                  )
                }
                className="btn btn-ghost text-xs font-extrabold"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>I Practiced This ⭐</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: EVERYDAY CONVERSATION ROLEPLAY                        */}
      {/* ============================================================ */}
      {activeTab === 'roleplay' && (
        <div className="card max-w-3xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{activeScenario.emoji}</span>
              <div>
                <h2 className="text-lg font-extrabold text-text">{activeScenario.title}</h2>
                <p className="text-xs text-text-light">
                  Tap an AAC reply below to speak it aloud — zero pressure, practice as many times as you like.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {ROLEPLAY_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setScenarioIdx(i);
                    setSelectedReply(null);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer border ${
                    i === scenarioIdx
                      ? 'bg-purple-800 text-white border-purple-500'
                      : 'bg-card text-text border-border/50 hover:border-purple-400'
                  }`}
                >
                  {sc.emoji} #{i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Partner Prompt Bubble */}
          <div className="p-4 rounded-2xl bg-purple-100 border border-purple-300 text-purple-950 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {activeScenario.partnerName}
              </span>
              <button
                type="button"
                onClick={() => speakText(activeScenario.prompt)}
                className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white text-purple-900 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Read Prompt</span>
              </button>
            </div>
            <p className="text-sm sm:text-base font-semibold">&ldquo;{activeScenario.prompt}&rdquo;</p>
          </div>

          {/* Tap-to-Reply Options */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-text-light">
              Choose your reply (tapping speaks it aloud):
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {activeScenario.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setSelectedReply(opt);
                    speakText(opt.label);
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    selectedReply?.label === opt.label
                      ? 'bg-amber-400 text-slate-950 border-amber-500 font-extrabold shadow-sm'
                      : 'bg-card text-text border-border/50 hover:border-purple-400 font-semibold'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm">
                    <span className="text-xl">{opt.emoji}</span>
                    <span>{opt.label}</span>
                  </span>
                  <Volume2 className="w-4 h-4 shrink-0 opacity-75" />
                </button>
              ))}
            </div>
          </div>

          {/* Partner Warm Response */}
          {selectedReply && (
            <div className="p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider">
                  🌟 {activeScenario.partnerName} replies:
                </span>
                <button
                  type="button"
                  onClick={() => speakText(selectedReply.reply)}
                  className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white text-emerald-900 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm font-bold">&ldquo;{selectedReply.reply}&rdquo;</p>
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setScenarioIdx((i) => (i + 1) % ROLEPLAY_SCENARIOS.length);
                    setSelectedReply(null);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Next Scenario</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
