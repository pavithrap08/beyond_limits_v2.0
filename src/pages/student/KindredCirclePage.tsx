import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Heart,
  Send,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Sparkles,
  MessageCircle,
  ShieldCheck,
  Users,
  PhoneCall,
  Feather,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import { useAuth } from '../../hooks/useAuth';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useVoiceNavigation } from '../../hooks/useVoiceNavigation';
import { getSharedPeerPosts, saveSharedPeerPosts } from '../../utils/adminStore';

type CircleTab = 'bear' | 'peers';
type BearVibe = 'hug' | 'peptalk' | 'quiet';
type PeerTopic = 'all' | 'stress' | 'overwhelmed' | 'wins' | 'daily';

interface BearMessage {
  id: string;
  sender: 'student' | 'milo';
  text: string;
  time: string;
}

interface PeerReply {
  id: string;
  author: string;
  badge: string;
  text: string;
  time: string;
}

interface PeerPost {
  id: string;
  author: string;
  avatar: string;
  badge: string;
  topic: Exclude<PeerTopic, 'all'>;
  text: string;
  time: string;
  reactions: { hug: number; hear: number; cheer: number; proud: number };
  myReactions: string[];
  replies: PeerReply[];
}

const BEAR_VIBES: Array<{
  id: BearVibe;
  emoji: string;
  label: string;
  desc: string;
  instruction: string;
}> = [
    {
      id: 'hug',
      emoji: '🐻',
      label: 'Gentle Hug',
      desc: 'Warm, unhurried listening',
      instruction:
        'You are Milo, a warm, gentle, plush comfort bear friend in a safe student support space called Kindred Circle. Never say you are an AI or bot. Speak in 2 to 3 short, cozy, empathetic sentences that validate feelings like a caring bear friend, and end with one gentle, low-pressure question.',
    },
    {
      id: 'peptalk',
      emoji: '🍯',
      label: 'Honey Pep Talk',
      desc: 'Sweet encouragement & tiny wins',
      instruction:
        'You are Milo, an encouraging, warm comfort bear friend in Kindred Circle. Never say you are an AI or bot. Celebrate the student warmly in 2 to 3 upbeat, gentle sentences, remind them small steps count, and end with one kind question.',
    },
    {
      id: 'quiet',
      emoji: '🌙',
      label: 'Quiet Den',
      desc: 'Calm grounding when overwhelmed',
      instruction:
        'You are Milo, a calm, soothing comfort bear friend in Kindred Circle. Never say you are an AI or bot. Keep your reply super soft, slow, and grounding in 2 short sentences (suggesting a slow breath or cozy pause), and end with one gentle check-in.',
    },
  ];

const MOOD_STARTERS = [
  { emoji: '🌊', text: 'I feel a little overwhelmed today.' },
  { emoji: '☁️', text: 'I am feeling lonely and could use a friend.' },
  { emoji: '📚', text: 'I am nervous about a lesson and feel stuck.' },
  { emoji: '🌟', text: 'I want to share a small win I am proud of!' },
];

const ANON_ALIASES = [
  { name: 'Gentle Owl', avatar: '🦉' },
  { name: 'Kind Fox', avatar: '🦊' },
  { name: 'Calm Panda', avatar: '🐼' },
  { name: 'Warm Robin', avatar: '🐦' },
  { name: 'Cozy Koala', avatar: '🐨' },
];

const CRISIS_REGEX = /\b(suicide|kill myself|end my life|hurt myself|self[- ]?harm|want to die|no reason to live)\b/i;

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function KindredCirclePage() {
  const { user } = useAuth();
  const { settings } = useAccessibility();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { executeCommand: executeGlobalVoiceCommand } = useVoiceNavigation();

  const isEchoVerse = settings.experienceMode === 'blind-audio';
  const voiceBearParam = searchParams.get('voiceBear') === '1';
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<CircleTab>(tabParam === 'peers' ? 'peers' : 'bear');

  // --- Milo the Comfort Bear State ---
  const [bearVibe, setBearVibe] = useState<BearVibe>('hug');
  const [bearMessages, setBearMessages] = useState<BearMessage[]>([
    {
      id: 'milo-welcome',
      sender: 'milo',
      text: "Hey there, friend 🐻 Pull up a cozy cushion. Whether today felt bright, bumpy, or a little heavy, I'm right here with you. How is your heart feeling right now?",
      time: nowTime(),
    },
  ]);
  const [bearInput, setBearInput] = useState('');
  const [miloThinking, setMiloThinking] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [showCareBanner, setShowCareBanner] = useState(false);
  const [readAloud, setReadAloud] = useState(isEchoVerse || voiceBearParam);
  const [isListening, setIsListening] = useState(false);
  const [handsFreeBearMode, setHandsFreeBearMode] = useState(isEchoVerse || voiceBearParam);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const bearRecRef = useRef<{ abort: () => void; stop: () => void } | null>(null);
  const bearSilenceTimerRef = useRef<number | null>(null);
  const bearTranscriptBufRef = useRef<string>('');
  const bearSentTurnRef = useRef<boolean>(false);
  const startBearVoiceRef = useRef<() => void>(() => { });
  const sendToMiloRef = useRef<(t: string) => void>(() => { });

  useEffect(() => {
    if (tabParam === 'peers') setActiveTab('peers');
    else if (voiceBearParam) {
      setActiveTab('bear');
      setReadAloud(true);
      setHandsFreeBearMode(true);
    }
  }, [tabParam, voiceBearParam]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [bearMessages, miloThinking]);

  const stopBearVoice = useCallback(() => {
    if (bearSilenceTimerRef.current) {
      window.clearTimeout(bearSilenceTimerRef.current);
      bearSilenceTimerRef.current = null;
    }
    try {
      bearRecRef.current?.abort();
    } catch {
      // ignore
    }
    bearRecRef.current = null;
    setIsListening(false);
  }, []);

  const speakSoftly = useCallback(
    (text: string, autoListenAfter = false) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        stopBearVoice();
        window.speechSynthesis.cancel();
        const clean = text.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.rate = 0.92;
        utter.pitch = 1.04;
        utter.onend = () => {
          if (autoListenAfter) {
            window.setTimeout(() => {
              startBearVoiceRef.current();
            }, 550);
          }
        };
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore TTS issues
      }
    },
    [stopBearVoice]
  );

  // Cleanup Milo's mic & speech on unmount
  useEffect(() => {
    return () => {
      stopBearVoice();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopBearVoice]);

  const sendToMilo = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || miloThinking) return;

    if (CRISIS_REGEX.test(trimmed)) {
      setShowCareBanner(true);
    }

    const studentMsg: BearMessage = {
      id: `s-${Date.now()}`,
      sender: 'student',
      text: trimmed,
      time: nowTime(),
    };
    setBearMessages((prev) => [...prev, studentMsg]);
    setBearInput('');
    setMiloThinking(true);

    const activeVibeObj = BEAR_VIBES.find((v) => v.id === bearVibe) || BEAR_VIBES[0];
    const history = bearMessages.slice(-6).map((m) => ({
      role: m.sender === 'student' ? ('user' as const) : ('assistant' as const),
      content: m.text,
    }));

    const prompt = `[COMPANION PERSONA — FOLLOW STRICTLY]: ${activeVibeObj.instruction}\n\nStudent says: "${trimmed}"`;

    try {
      const res = await api.tutorChat({
        userMessage: prompt,
        conversationHistory: history,
        learningMode: 'EASY',
        lessonTitle: 'Kindred Circle Emotional Comfort',
      });
      const replyText =
        res?.aiMessage?.trim() ||
        "I hear you, friend, and I'm really glad you shared that with me 🐻 Take one slow, cozy breath — you don't have to carry everything all at once. What feels like the gentlest next step for you?";
      const miloMsg: BearMessage = {
        id: `m-${Date.now()}`,
        sender: 'milo',
        text: replyText,
        time: nowTime(),
      };
      setBearMessages((prev) => [...prev, miloMsg]);
      if (readAloud) speakSoftly(replyText, handsFreeBearMode);
    } catch {
      const fallback =
        "Sending you the biggest bear hug right now 🐻 Even on tough days, showing up and naming how you feel takes real courage. Want to tell me a little more, or just sit quietly for a moment?";
      setBearMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, sender: 'milo', text: fallback, time: nowTime() },
      ]);
      if (readAloud) speakSoftly(fallback, handsFreeBearMode);
    } finally {
      setMiloThinking(false);
    }
  };

  sendToMiloRef.current = sendToMilo;

  const handleSendHug = useCallback(() => {
    setHugCount((c) => {
      const next = c + 1;
      const hugLines = [
        'Aww, biggest cozy bear hug right back to you! 🫂💛 You are never alone in this den.',
        'Wrapping you in a warm blanket hug 🐻✨ Take a deep breath — you are doing better than you think!',
        'Bear hug received! 🍯💛 Remember to be extra kind to yourself today, friend.',
      ];
      const reply = hugLines[c % hugLines.length];
      setBearMessages((prev) => [
        ...prev,
        { id: `hug-${Date.now()}`, sender: 'milo', text: reply, time: nowTime() },
      ]);
      if (readAloud) speakSoftly(reply, handsFreeBearMode);
      return next;
    });
    setShowHeartBurst(true);
    window.setTimeout(() => setShowHeartBurst(false), 900);
  }, [readAloud, handsFreeBearMode, speakSoftly]);

  const handleVoiceToMilo = useCallback(() => {
    if (isListening) {
      stopBearVoice();
      return;
    }

    interface BrowserRec {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((e: { results: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserRec;
      webkitSpeechRecognition?: new () => BrowserRec;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;

    try {
      stopBearVoice();
      window.speechSynthesis?.cancel();
      const rec = new Rec();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      bearRecRef.current = rec;
      bearTranscriptBufRef.current = '';
      bearSentTurnRef.current = false;
      setIsListening(true);

      const finalizeTurn = () => {
        if (bearSentTurnRef.current) return;
        const spoken = bearTranscriptBufRef.current.trim();
        bearSentTurnRef.current = true;
        stopBearVoice();
        if (!spoken) return;

        // Route global voice navigation commands seamlessly out of Milo's chat!
        const lower = spoken.toLowerCase();
        if (/^(?:pause|stop|quiet|cancel)$/i.test(lower)) {
          setHandsFreeBearMode(false);
          window.speechSynthesis?.cancel();
          return;
        }
        if (/(?:send\s*(?:a\s*)?hug|hug\s*milo|bear\s*hug)/i.test(lower)) {
          handleSendHug();
          return;
        }
        if (/(?:peer\s*circle|peer\s*support)/i.test(lower)) {
          setActiveTab('peers');
          speakSoftly('Switched to the Peer Support Circle.');
          return;
        }
        if (/(?:gentle\s*hug|pep\s*talk|quiet\s*den)/i.test(lower)) {
          const v: BearVibe = /pep\s*talk/i.test(lower)
            ? 'peptalk'
            : /quiet\s*den/i.test(lower)
              ? 'quiet'
              : 'hug';
          setBearVibe(v);
          speakSoftly(`Milo switched to ${v === 'peptalk' ? 'Honey Pep Talk' : v === 'quiet' ? 'Quiet Den' : 'Gentle Hug'} mode.`, handsFreeBearMode);
          return;
        }
        if (/(?:dashboard|go\s*home|open\s*lessons?|my\s*lessons?|ai\s*tutor|^ai$|speech\s*studio|sensory\s*games?|settings?|go\s*back|where\s*am\s*i)/i.test(lower)) {
          setHandsFreeBearMode(false);
          if (/go\s*back/i.test(lower)) {
            navigate(-1);
          } else {
            executeGlobalVoiceCommand(spoken);
          }
          return;
        }

        sendToMiloRef.current(spoken);
      };

      rec.onresult = (e) => {
        let combined = '';
        for (let i = 0; i < e.results.length; i++) {
          combined += (e.results[i]?.[0]?.transcript || '') + ' ';
        }
        const clean = combined.trim();
        if (!clean) return;
        bearTranscriptBufRef.current = clean;
        setBearInput(clean);

        if (bearSilenceTimerRef.current) {
          window.clearTimeout(bearSilenceTimerRef.current);
        }
        // Wait 1.5s of silence so full sentences never split into partial bubbles
        bearSilenceTimerRef.current = window.setTimeout(finalizeTurn, 1500);
      };

      rec.onerror = () => stopBearVoice();
      rec.onend = () => {
        if (!bearSentTurnRef.current && bearTranscriptBufRef.current.trim()) {
          finalizeTurn();
        } else {
          setIsListening(false);
        }
      };
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [isListening, stopBearVoice, handleSendHug, speakSoftly, handsFreeBearMode, navigate, executeGlobalVoiceCommand]);

  startBearVoiceRef.current = handleVoiceToMilo;

  // Auto-open Milo's conversational mic once when arriving via EchoVerse / voiceBear=1
  useEffect(() => {
    if (!handsFreeBearMode || activeTab !== 'bear') return;
    const t = window.setTimeout(() => {
      if (!window.speechSynthesis?.speaking) {
        startBearVoiceRef.current();
      }
    }, 1800);
    return () => window.clearTimeout(t);
  }, [handsFreeBearMode, activeTab]);

  // Listen to global EchoVerse in-page voice actions (hug, vibe, help, repeat)
  useEffect(() => {
    const onVoiceAction = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail?.action) return;
      if (detail.action === 'hug') {
        e.preventDefault();
        handleSendHug();
      } else if (detail.action === 'vibe' && detail.vibe) {
        e.preventDefault();
        setBearVibe(detail.vibe);
        speakSoftly(`Milo switched vibe.`, handsFreeBearMode);
      } else if (detail.action === 'repeat' || detail.action === 'help') {
        e.preventDefault();
        speakSoftly(
          'You are in Kindred Circle with Milo the Comfort Bear. Speak freely to Milo, say Send Hug, Peer Circle, or Dashboard anytime.',
          handsFreeBearMode
        );
      }
    };
    window.addEventListener('bl-voice-action', onVoiceAction);
    return () => window.removeEventListener('bl-voice-action', onVoiceAction);
  }, [handleSendHug, speakSoftly, handsFreeBearMode]);

  // --- Peer Support Circle State (synced with MySQL + localStorage cache) ---
  const [posts, setPosts] = useState<PeerPost[]>(() => getSharedPeerPosts());

  useEffect(() => {
    api
      .getPeerPosts()
      .then((remote) => {
        if (Array.isArray(remote) && remote.length > 0) {
          setPosts(remote);
          saveSharedPeerPosts(remote);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    saveSharedPeerPosts(posts);
  }, [posts]);
  const [topicFilter, setTopicFilter] = useState<PeerTopic>('all');
  const [newPostText, setNewPostText] = useState('');
  const [newPostTopic, setNewPostTopic] = useState<Exclude<PeerTopic, 'all'>>('stress');
  const [postAnonymously, setPostAnonymously] = useState(true);
  const [draftingPost, setDraftingPost] = useState(false);

  const [openReplyPostId, setOpenReplyPostId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [suggestedReplies, setSuggestedReplies] = useState<Record<string, string[]>>({});
  const [loadingSuggestionsFor, setLoadingSuggestionsFor] = useState<string | null>(null);

  const handleHelpExpressPost = async () => {
    const seed = newPostText.trim() || 'feeling tired and overwhelmed with studying today';
    setDraftingPost(true);
    try {
      const res = await api.tutorChat({
        userMessage: `Rewrite these rough student thoughts into ONE short, warm, honest 2-sentence peer support post (first person "I", natural student voice, no quotes, no preamble): "${seed}"`,
        conversationHistory: [],
        learningMode: 'EASY',
        lessonTitle: 'Express Feelings',
      });
      if (res?.aiMessage?.trim()) {
        setNewPostText(res.aiMessage.trim().replace(/^["']|["']$/g, ''));
      }
    } catch {
      setNewPostText(
        `Today has felt a little heavy (${seed}), and I'm trying to take things one gentle step at a time. Would love a little encouragement from anyone who gets it.`
      );
    } finally {
      setDraftingPost(false);
    }
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newPostText.trim();
    if (!text) return;

    if (CRISIS_REGEX.test(text)) {
      setShowCareBanner(true);
    }

    const alias = ANON_ALIASES[Math.floor(Math.random() * ANON_ALIASES.length)];
    const created: PeerPost = {
      id: `p-${Date.now()}`,
      author: postAnonymously ? `${alias.name} (Anonymous)` : user?.name || 'Alex Rivera',
      avatar: postAnonymously ? alias.avatar : '✨',
      badge: postAnonymously ? 'Safe Anonymous' : 'Verified Peer',
      topic: newPostTopic,
      text,
      time: 'Just now',
      reactions: { hug: 1, hear: 0, cheer: 1, proud: 0 },
      myReactions: [],
      replies: [],
    };
    setPosts((prev) => [created, ...prev]);
    api.createPeerPost(created).catch(() => {});
    setNewPostText('');
  };

  const toggleReaction = (postId: string, key: keyof PeerPost['reactions']) => {
    let wasAlready = false;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const already = p.myReactions.includes(key);
        wasAlready = already;
        return {
          ...p,
          reactions: {
            ...p.reactions,
            [key]: Math.max(0, p.reactions[key] + (already ? -1 : 1)),
          },
          myReactions: already ? p.myReactions.filter((k) => k !== key) : [...p.myReactions, key],
        };
      })
    );
    api.reactToPeerPost(postId, key, wasAlready).catch(() => {});
  };

  const handleSuggestKindReplies = async (post: PeerPost) => {
    setLoadingSuggestionsFor(post.id);
    try {
      const res = await api.tutorChat({
        userMessage: `Give exactly 3 short, warm, supportive peer replies (each 1 sentence, separated by a newline, no numbering or bullets) for a student who wrote: "${post.text}"`,
        conversationHistory: [],
        learningMode: 'EASY',
        lessonTitle: 'Kind Peer Replies',
      });
      const lines = (res?.aiMessage || '')
        .split('\n')
        .map((l: string) => l.replace(/^[\d.\-*•\s]+/, '').trim())
        .filter((l: string) => l.length > 6)
        .slice(0, 3);
      if (lines.length >= 2) {
        setSuggestedReplies((prev) => ({ ...prev, [post.id]: lines }));
      } else {
        throw new Error('fallback');
      }
    } catch {
      setSuggestedReplies((prev) => ({
        ...prev,
        [post.id]: [
          'Thank you for sharing this — you are definitely not alone, and I am cheering for you! 🫂',
          'Take a cozy breather whenever you need one. Small steps still count so much! 🌟',
          'I hear you completely! Sending warm energy your way today 💛',
        ],
      }));
    } finally {
      setLoadingSuggestionsFor(null);
    }
  };

  const handleAddReply = (postId: string, textOverride?: string) => {
    const text = (textOverride ?? replyDrafts[postId] ?? '').trim();
    if (!text) return;
    const newReply = {
      id: `r-${Date.now()}`,
      author: user?.name || 'Alex Rivera',
      badge: 'Kindred Peer',
      text,
      time: 'Just now',
    };
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [...p.replies, newReply],
            }
          : p
      )
    );
    api.replyToPeerPost(postId, newReply).catch(() => {});
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const visiblePosts = topicFilter === 'all' ? posts : posts.filter((p) => p.topic === topicFilter);

  return (
    <div className="space-y-5 pb-10">
      {/* Cozy Hero Banner */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-amber-300/50"
        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #831843 52%, #b45309 100%)' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              💛 Kindred Circle · Peer Support &amp; Comfort Den
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              A Soft Place to Land — Talk to Milo or Your Peers 🐻✨
            </h1>
            <p className="text-xs sm:text-sm text-amber-50 max-w-2xl">
              Need a warm bear hug and a quiet listener, or want encouragement from fellow students who understand? You belong here, at your own pace.
            </p>
          </div>

          {/* Tab Switcher Pills */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('bear')}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'bear'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                }`}
            >
              <span>🐻</span>
              <span>Milo&apos;s Comfort Den</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('peers')}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'peers'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>Peer Support Circle</span>
            </button>
          </div>
        </div>
      </section>

      {/* Compassionate Care & Helpline Card (Auto-shown on distress or always available via footer) */}
      {showCareBanner && (
        <section
          role="alert"
          className="p-4 rounded-2xl bg-rose-100 border-2 border-rose-400 text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="space-y-1">
            <p className="text-sm font-black flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-600 fill-rose-500" />
              <span>You matter so much, and you don&apos;t have to carry heavy feelings alone.</span>
            </p>
            <p className="text-xs font-medium">
              Please reach out to a trusted parent, teacher, or call a free, confidential 24/7 counselor:
              <strong> Tele-MANAS: 14416</strong> or <strong>KIRAN: 1800-599-0019</strong>.
            </p>
          </div>
          <a
            href="tel:14416"
            className="btn btn-sm bg-rose-700 hover:bg-rose-800 text-white shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call 14416</span>
          </a>
        </section>
      )}

      {/* ============================================================ */}
      {/* TAB 1: MILO THE COMFORT BEAR                                 */}
      {/* ============================================================ */}
      {activeTab === 'bear' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Cozy Bear Card & Vibe Picker */}
          <div className="lg:col-span-4 space-y-4">
            <div
              className="rounded-3xl p-5 text-white shadow-lg border border-amber-300/40 text-center space-y-4 relative overflow-hidden"
              style={{ background: 'linear-gradient(165deg, #3b0764 0%, #581c87 52%, #78350f 100%)' }}
            >
              {/* Stylized Cozy Bear Avatar */}
              <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
                {showHeartBurst && (
                  <span className="absolute -top-2 right-1 text-2xl animate-bounce" aria-hidden="true">
                    💛
                  </span>
                )}
                <div
                  className={`w-24 h-24 rounded-full bg-amber-300/20 border-2 border-amber-300/70 flex items-center justify-center shadow-xl transition-transform duration-300 ${miloThinking ? 'scale-105' : showHeartBurst ? 'scale-110' : 'scale-100'
                    }`}
                >
                  <span className="text-6xl select-none" role="img" aria-label="Milo the Comfort Bear">
                    🐻
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-black text-white">Milo the Comfort Bear</h2>
                <p className="text-xs text-amber-100 mt-0.5">
                  Always here with a warm hug &amp; a gentle listening ear
                </p>
              </div>

              <button
                type="button"
                onClick={handleSendHug}
                className="w-full py-2.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🫂 Send Milo a Bear Hug</span>
                {hugCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/15 text-xs">
                    {hugCount}
                  </span>
                )}
              </button>

              {/* Bear Vibe Selector */}
              <div className="pt-2 border-t border-white/15 space-y-2 text-left">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-200">
                  Choose Milo&apos;s Vibe:
                </p>
                <div className="space-y-1.5">
                  {BEAR_VIBES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setBearVibe(v.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${bearVibe === v.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-extrabold shadow-xs'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                        }`}
                    >
                      <span className="text-lg">{v.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold leading-tight">{v.label}</p>
                        <p
                          className={`text-[11px] truncate ${bearVibe === v.id ? 'text-slate-900/80' : 'text-amber-100/80'
                            }`}
                        >
                          {v.desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quiet Safety Card */}
            <div className="card space-y-2 text-xs">
              <p className="font-extrabold text-text flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Safe &amp; Private Space</span>
              </p>
              <p className="text-text-light leading-relaxed">
                Need a real human counselor anytime? Free 24/7 support is always available at{' '}
                <strong>Tele-MANAS 14416</strong>.
              </p>
            </div>
          </div>

          {/* Right: Warm Conversation Window */}
          <div className="lg:col-span-8 card flex flex-col h-[540px] p-0 overflow-hidden">
            {/* Chat Top Bar */}
            <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between gap-2 bg-sage/40">
              <div className="flex items-center gap-2">
                <span className="text-xl">🐻</span>
                <div>
                  <p className="text-sm font-extrabold text-text">Chatting with Milo</p>
                  <p className="text-[11px] text-text-light">
                    {miloThinking ? 'Milo is thinking warmly...' : 'Listening with zero judgment'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReadAloud((r) => !r)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${readAloud
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'bg-card text-text-light border-border'
                  }`}
              >
                {readAloud ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{readAloud ? 'Voice ON' : 'Read Aloud'}</span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {bearMessages.map((msg) => {
                const isMilo = msg.sender === 'milo';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMilo ? 'justify-start' : 'justify-end'}`}
                  >
                    {isMilo && (
                      <span className="w-8 h-8 rounded-full bg-amber-200 border border-amber-400 flex items-center justify-center text-base shrink-0">
                        🐻
                      </span>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${isMilo
                        ? 'bg-amber-50 border border-amber-300 text-slate-900 rounded-bl-sm'
                        : 'bg-purple-800 text-white rounded-br-sm'
                        }`}
                    >
                      <p>{msg.text}</p>
                      <div className="mt-1.5 flex items-center justify-between gap-3 text-[10px] opacity-70">
                        <span>{msg.time}</span>
                        {isMilo && (
                          <button
                            type="button"
                            onClick={() => speakSoftly(msg.text)}
                            className="inline-flex items-center gap-1 hover:opacity-100 cursor-pointer font-semibold"
                            aria-label="Read Milo's message aloud"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Listen</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {miloThinking && (
                <div className="flex items-center gap-2 text-xs text-text-light pl-10">
                  <span className="animate-pulse">🐻 Milo is curling up with a warm reply...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* 1-Tap Mood Starters */}
            <div className="px-4 py-2 border-t border-border/30 bg-sage/20 flex items-center gap-1.5 overflow-x-auto">
              {MOOD_STARTERS.map((s) => (
                <button
                  key={s.text}
                  type="button"
                  onClick={() => sendToMilo(s.text)}
                  className="px-2.5 py-1 rounded-full bg-card hover:bg-amber-100 text-text text-xs font-semibold border border-border/60 whitespace-nowrap cursor-pointer transition-colors"
                >
                  {s.emoji} {s.text}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendToMilo(bearInput);
              }}
              className="p-3 border-t border-border/50 flex items-center gap-2 bg-card"
            >
              <button
                type="button"
                onClick={handleVoiceToMilo}
                aria-label="Speak to Milo"
                title="Speak to Milo"
                className={`p-2.5 rounded-xl border cursor-pointer transition-colors ${isListening
                  ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                  : 'bg-sage/50 hover:bg-sage text-text border-border/60'
                  }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={bearInput}
                onChange={(e) => setBearInput(e.target.value)}
                placeholder="Tell Milo how you're feeling — no rush at all..."
                className="input flex-1"
              />
              <button
                type="submit"
                disabled={!bearInput.trim() || miloThinking}
                className="btn btn-primary"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: PEER SUPPORT CIRCLE                                   */}
      {/* ============================================================ */}
      {activeTab === 'peers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Share a Note Composer */}
          <div className="lg:col-span-5 space-y-4">
            <form onSubmit={handlePublishPost} className="card space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-text flex items-center gap-2">
                  <Feather className="w-4 h-4 text-purple-600" />
                  <span>Share with Your Peers</span>
                </h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-text-light cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postAnonymously}
                    onChange={(e) => setPostAnonymously(e.target.checked)}
                    className="rounded accent-purple-700"
                  />
                  <span>🦉 Anonymous</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'stress' as const, label: '🌱 Study Stress' },
                  { id: 'overwhelmed' as const, label: '🌿 Overwhelmed' },
                  { id: 'wins' as const, label: '🏆 Small Wins' },
                  { id: 'daily' as const, label: '🤝 Daily Life' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setNewPostTopic(t.id)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${newPostTopic === t.id
                      ? 'bg-purple-800 text-white border-purple-500'
                      : 'bg-card text-text-light border-border/50 hover:border-purple-400'
                      }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                placeholder="Share a feeling, a small win, or ask for a cheer... (or jot 3 rough words and tap Help Me Find Words!)"
                className="input resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={draftingPost}
                  onClick={handleHelpExpressPost}
                  className="btn btn-outline btn-sm text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{draftingPost ? 'Polishing gently...' : 'Help Me Find Words'}</span>
                </button>
                <button
                  type="submit"
                  disabled={!newPostText.trim()}
                  className="btn btn-primary btn-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post to Circle</span>
                </button>
              </div>
            </form>

            {/* Kindness Promise & Helpline */}
            <div className="card space-y-2.5 text-xs">
              <p className="font-extrabold text-text flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Our Kindred Circle Promise</span>
              </p>
              <ul className="space-y-1 text-text-light list-disc list-inside">
                <li>Listen with kindness — zero judgment, zero teasing.</li>
                <li>Every win counts, no matter how small.</li>
                <li>Need immediate adult support? Call <strong>Tele-MANAS 14416</strong> (24/7, free).</li>
              </ul>
            </div>
          </div>

          {/* Right: Supportive Peer Feed */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Topic Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: '✨ All Notes' },
                { id: 'stress' as const, label: '🌱 Study Stress' },
                { id: 'overwhelmed' as const, label: '🌿 Overwhelmed' },
                { id: 'wins' as const, label: '🏆 Small Wins' },
                { id: 'daily' as const, label: '🤝 Daily Life' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTopicFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${topicFilter === f.id
                    ? 'bg-purple-800 text-white border-purple-500 shadow-xs'
                    : 'bg-card text-text border-border/50 hover:border-purple-400'
                    }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Posts */}
            {visiblePosts.map((post) => {
              const isReplyOpen = openReplyPostId === post.id;
              return (
                <article key={post.id} className="card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full bg-purple-100 border border-purple-300 flex items-center justify-center text-lg shrink-0">
                        {post.avatar}
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-extrabold text-text">{post.author}</span>
                          <span className="badge badge-lavender text-[10px]">{post.badge}</span>
                        </div>
                        <p className="text-[11px] text-text-light">{post.time}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakSoftly(`${post.author} shared: ${post.text}`)}
                      className="btn btn-ghost btn-sm text-xs"
                      aria-label="Read peer post aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm text-text leading-relaxed">{post.text}</p>

                  {/* Warm Reactions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/30">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { key: 'hug', emoji: '🫂', label: 'Hug' },
                          { key: 'hear', emoji: '👂', label: 'I Hear You' },
                          { key: 'cheer', emoji: '🌟', label: 'Cheering' },
                          { key: 'proud', emoji: '💪', label: 'Proud' },
                        ] as const
                      ).map((r) => {
                        const active = post.myReactions.includes(r.key);
                        return (
                          <button
                            key={r.key}
                            type="button"
                            onClick={() => toggleReaction(post.id, r.key)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${active
                              ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-xs'
                              : 'bg-sage/40 hover:bg-sage text-text border-border/40'
                              }`}
                          >
                            {r.emoji} {r.label} ({post.reactions[r.key]})
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpenReplyPostId(isReplyOpen ? null : post.id)}
                      className="text-xs font-extrabold text-purple-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Comfort ({post.replies.length})</span>
                    </button>
                  </div>

                  {/* Existing Replies */}
                  {post.replies.length > 0 && (
                    <div className="space-y-2 pl-3 border-l-2 border-purple-300">
                      {post.replies.map((rep) => (
                        <div key={rep.id} className="p-2.5 rounded-xl bg-sage/30 text-xs space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-text">{rep.author}</span>
                            <span className="text-[10px] text-text-light">{rep.time}</span>
                          </div>
                          <p className="text-text-light">{rep.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Composer with Gentle Kind-Word Suggestions */}
                  {isReplyOpen && (
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-text-light">
                          Write a warm note for {post.author.split(' ')[0]}:
                        </span>
                        <button
                          type="button"
                          disabled={loadingSuggestionsFor === post.id}
                          onClick={() => handleSuggestKindReplies(post)}
                          className="text-[11px] font-extrabold text-purple-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>
                            {loadingSuggestionsFor === post.id
                              ? 'Thinking of kind words...'
                              : 'Suggest Kind Words'}
                          </span>
                        </button>
                      </div>

                      {suggestedReplies[post.id] && (
                        <div className="flex flex-wrap gap-1.5">
                          {suggestedReplies[post.id].map((s, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAddReply(post.id, s)}
                              className="text-left text-xs px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-semibold cursor-pointer"
                            >
                              💛 {s}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          placeholder="Send an encouraging reply..."
                          className="input flex-1 text-xs py-2"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddReply(post.id)}
                          className="btn btn-primary btn-sm"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
