import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';
import { lessons } from '../data/mockData';
import { api } from '../services/apiClient';
import {
  matchVoiceIntent,
  normalizeSpokenText,
  type DialogueState,
} from '../utils/voiceIntentMatcher';

interface IWindow extends Window {
  webkitSpeechRecognition?: any;
  SpeechRecognition?: any;
  AudioContext?: any;
  webkitAudioContext?: any;
}

export interface VoiceCommandRule {
  keywords: string[];
  description: string;
  destinationName: string;
  path: string;
}

export interface VoiceContextValue {
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  transcript: string;
  feedback: string | null;
  error: string | null;
  isSupported: boolean;
  dialogueState: DialogueState;
  startListening: () => void;
  stopListening: () => void;
  stopSpeaking: () => void;
  executeCommand: (spokenText: string) => boolean;
  speakFeedback: (text: string, autoListenAfter?: boolean) => void;
  resetDialogue: () => void;
  commandRules: VoiceCommandRule[];
}

const VoiceNavigationContext = createContext<VoiceContextValue | null>(null);

// Audio Chimes via Web Audio API (automatically silenced in Deaf Visual-First Mode)
export function playEarcon(type: 'listening' | 'recognized' | 'error') {
  try {
    if (typeof document !== 'undefined' && document.body.classList.contains('mode-deaf-visual')) {
      return;
    }
    const win = window as unknown as IWindow;
    const AudioContextClass = win.AudioContext || win.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === 'listening') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'recognized') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch {
    // Ignore audio autoplay limitations
  }
}

export function VoiceNavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { progress } = useProgress();

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [dialogueState, setDialogueState] = useState<DialogueState>('idle');

  // Single SpeechRecognition instance ref
  const recognitionRef = useRef<any>(null);
  const isSpeakingRef = useRef<boolean>(false);
  const lastSpeechEndTimeRef = useRef<number>(0);
  const lastSpokenAssistantTextRef = useRef<string>('');
  const isManuallyStoppedRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<any>(null);
  const autoListenTimerRef = useRef<any>(null);

  // Persist utterance to prevent Chrome garbage-collection speech-drop bug
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const dialogueStateRef = useRef<DialogueState>('idle');
  dialogueStateRef.current = dialogueState;

  // Active continue lesson
  const lastLessonId = Object.keys(progress.lessonProgress).pop();
  const continueLesson = lastLessonId ? lessons.find((l) => l.id === lastLessonId) : lessons[0];
  const continuePath = continueLesson ? `/student/lesson/${continueLesson.id}` : '/student/learn';
  const continueLessonTitle = continueLesson?.title || 'Active Lesson';

  // Manual reset of dialogue
  const resetDialogue = useCallback(() => {
    setDialogueState('idle');
  }, []);

  // Immediately stop any app audio playback (barge-in / Esc / Pause)
  const stopSpeaking = useCallback(() => {
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    currentUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Stop listening cleanly
  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  // Start listening helper with INSTANT BARGE-IN (stops app speech so user is never blocked!)
  const startListening = useCallback(() => {
    // Cancel any ongoing app speech immediately so user can interrupt anytime without overlap
    if (isSpeakingRef.current || (typeof window !== 'undefined' && window.speechSynthesis?.speaking)) {
      stopSpeaking();
    }

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (autoListenTimerRef.current) {
      clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }

    isManuallyStoppedRef.current = false;
    setError(null);
    setTranscript('');
    setIsListening(true);
    playEarcon('listening');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        try {
          recognitionRef.current.abort();
          setTimeout(() => {
            if (!isSpeakingRef.current && !isManuallyStoppedRef.current) {
              try {
                recognitionRef.current?.start();
              } catch {
                setIsListening(false);
              }
            }
          }, 160);
        } catch {
          setIsListening(false);
        }
      }
    } else {
      setError('Voice recognition is not supported in this browser. Try Chrome or Edge.');
      setIsListening(false);
    }
  }, [stopSpeaking]);

  // Unified half-duplex TTS: ALWAYS pauses mic before speaking, and auto-rearms mic cleanly after!
  const speakFeedback = useCallback(
    (text: string, autoListenAfter: boolean = false) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      if (document.body.classList.contains('mode-deaf-visual')) {
        return;
      }

      if (autoListenTimerRef.current) {
        clearTimeout(autoListenTimerRef.current);
        autoListenTimerRef.current = null;
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      // Stop recognition immediately while assistant is speaking (zero overlap!)
      isSpeakingRef.current = true;
      setIsSpeaking(true);
      lastSpokenAssistantTextRef.current = text.toLowerCase().trim();

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      window.speechSynthesis.cancel();

      if (!text || text.trim() === '') {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      currentUtteranceRef.current = utterance;

      utterance.onstart = () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        lastSpeechEndTimeRef.current = Date.now();
        currentUtteranceRef.current = null;

        // Safe 550ms acoustic echo buffer before opening mic for the student's turn
        if (autoListenAfter && !isManuallyStoppedRef.current) {
          autoListenTimerRef.current = setTimeout(() => {
            if (!isSpeakingRef.current && !isManuallyStoppedRef.current) {
              startListening();
            }
          }, 550);
        }
      };

      utterance.onerror = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        lastSpeechEndTimeRef.current = Date.now();
        currentUtteranceRef.current = null;
      };

      window.speechSynthesis.speak(utterance);
    },
    [startListening]
  );

  // Clean Markdown for clear spoken TTS output (keep full explanation, no abrupt cutoffs)
  const stripMarkdownForSpeech = (md: string) =>
    md
      .replace(/```[\s\S]*?```/g, ' code example ')
      .replace(/[*_`#>~[\]()]/g, ' ')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200);

  // Execute spoken command:
  // Layer 1: In-page active audio controls (repeat, pause, next, skip, back, help, add, share, options 1-4)
  // Layer 2: Reliable local route & dialogue matcher
  // Layer 3: Google Gemini AI natural-language companion fallback
  const executeCommand = useCallback(
    (spokenText: string): boolean => {
      const now = Date.now();
      const isSoundExplorer = document.body.classList.contains('mode-blind-audio');

      // ECHO CANCELLATION GUARD (500ms buffer after app finishes speaking)
      if (now - lastSpeechEndTimeRef.current < 500) {
        return false;
      }

      const cleanHeard = normalizeSpokenText(spokenText);
      const lastSpoken = lastSpokenAssistantTextRef.current;
      if (lastSpoken && cleanHeard.length > 8 && lastSpoken.includes(cleanHeard)) {
        return false;
      }

      // ---- LAYER 1: Universal Audio Controls & Active Mission/Quiz Commands ----
      if (/^(?:pause|stop|quiet|be quiet|silence|shut up|cancel)$/i.test(cleanHeard)) {
        stopSpeaking();
        stopListening();
        setFeedback('Paused. Press Spacebar or click the microphone whenever you are ready.');
        return true;
      }

      // Instant "AI" / "Tutor Mode" voice trigger from anywhere in the app!
      if (/^(?:ai|a i|hey ai|ai tutor|open ai|open ai tutor|tutor|tutor mode|start tutor|turn on tutor)$/i.test(cleanHeard)) {
        playEarcon('recognized');
        const intro = 'Tutor mode ON, Champ! Ask any doubt or tell me any topic you want me to teach you.';
        setFeedback(intro);
        if (location.pathname !== '/student/ai-tutor') {
          navigate('/student/ai-tutor?voiceTutor=1');
        } else {
          window.dispatchEvent(new CustomEvent('bl-tutor-mode-on'));
        }
        // Let AiTutorPage's dedicated conversational mic take over cleanly after intro finishes
        speakFeedback(intro, false);
        return true;
      }

      const dispatchVoiceAction = (action: string, extra?: Record<string, any>): boolean => {
        const evt = new CustomEvent('bl-voice-action', {
          detail: { action, ...extra },
          cancelable: true,
        });
        window.dispatchEvent(evt);
        // Handlers call e.preventDefault() to signal they handled the action!
        return evt.defaultPrevented;
      };

      if (/(?:repeat|say again|say that again|hear again|pardon|what did you say)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('repeat')) {
          setFeedback('Repeating instructions...');
          return true;
        }
      }

      if (/(?:next|skip|move on|continue|forward|next question|next step|next activity)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('next')) {
          setFeedback('Moving to next step...');
          return true;
        }
      }

      if (/(?:go back|previous|back|last section|previous section)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('back')) {
          setFeedback('Going back...');
          return true;
        }
        navigate(-1);
        speakFeedback('Going back to the previous page, Champ.', isSoundExplorer);
        return true;
      }

      if (/^(?:help|help me|i need help|what can i say|stuck|options)$/i.test(cleanHeard)) {
        if (dispatchVoiceAction('help')) {
          setFeedback('Reading help options...');
          return true;
        }
        const helpMsg =
          'Here is what you can say, Champ: Open my lessons, AI for Tutor mode, Talk to Milo for the Comfort Bear, Peer Support, Speech Studio, Start quiz, Go back, Pause, or ask me any topic!';
        setFeedback(helpMsg);
        speakFeedback(helpMsg, true);
        return true;
      }

      // Kindred Circle / Milo Comfort Bear in-page voice actions
      if (/(?:send\s*(?:a\s*)?hug|hug\s*milo|give\s*(?:a\s*)?hug|bear\s*hug)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('hug')) {
          setFeedback('Sending Milo a warm bear hug...');
          return true;
        }
      }
      if (/(?:gentle\s*hug|honey\s*pep\s*talk|pep\s*talk|quiet\s*den)/i.test(cleanHeard)) {
        const vibe = /pep\s*talk/i.test(cleanHeard)
          ? 'peptalk'
          : /quiet\s*den/i.test(cleanHeard)
            ? 'quiet'
            : 'hug';
        if (dispatchVoiceAction('vibe', { vibe })) {
          setFeedback(`Switched Milo's vibe.`);
          return true;
        }
      }

      // Active Mission math voice triggers ("add one", "plus one", "share slice", "minus one")
      if (/(?:add\s*(?:one|1|apple|more)|plus\s*(?:one|1)|more\s*apple)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('add')) {
          setFeedback('Adding 1...');
          return true;
        }
      }
      if (/(?:minus\s*(?:one|1)|subtract|take\s*away|share\s*(?:one|1|a)?\s*slice|eat\s*(?:one|1|a)?\s*slice|remove)/i.test(cleanHeard)) {
        if (dispatchVoiceAction('remove')) {
          setFeedback('Sharing 1...');
          return true;
        }
      }

      // Active Quiz / Mission spoken answer choices ("option 1", "two", "answer b", etc.)
      const optMatch = cleanHeard.match(/(?:option|choice|answer|number|press)?\s*(1|2|3|4|one|two|three|four|first|second|third|fourth|a|b|c|d)$/i);
      if (optMatch) {
        const token = optMatch[1].toLowerCase();
        const map: Record<string, number> = {
          '1': 0, one: 0, first: 0, a: 0,
          '2': 1, two: 1, second: 1, b: 1,
          '3': 2, three: 2, third: 2, c: 2,
          '4': 3, four: 3, fourth: 3, d: 3,
        };
        const idx = map[token];
        if (idx !== undefined && dispatchVoiceAction('option', { index: idx })) {
          setFeedback(`Selected option ${idx + 1}`);
          return true;
        }
      }

      // ---- LAYER 2: Reliable Local Navigation & Dialogue Matcher ----
      const match = matchVoiceIntent(
        spokenText,
        dialogueStateRef.current,
        location.pathname,
        continuePath,
        continueLessonTitle
      );

      setDialogueState(match.nextDialogueState);

      if (match.matched) {
        playEarcon('recognized');
        setFeedback(match.feedbackText);

        if (match.customEvent) {
          window.dispatchEvent(
            new CustomEvent(match.customEvent.name, {
              detail: match.customEvent.detail,
            })
          );
        }

        if (match.destinationPath) {
          const destBase = match.destinationPath.split('?')[0];
          const isNavigatingToNewPage = location.pathname !== destBase;
          if (isNavigatingToNewPage || match.destinationPath.includes('?')) {
            navigate(match.destinationPath);
          }
          // Speak confirmation & auto-listen in EchoVerse everywhere (except dedicated voice-chat pages which open their own mic!)
          const usesDedicatedConversationalMic =
            match.destinationPath.includes('voiceTutor=1') ||
            match.destinationPath.includes('voiceBear=1');
          const shouldReListen = usesDedicatedConversationalMic
            ? false
            : (match.shouldAutoListenAfter ?? isSoundExplorer);
          if (match.spokenResponse) {
            speakFeedback(match.spokenResponse, shouldReListen);
          }
        } else if (match.spokenResponse) {
          speakFeedback(match.spokenResponse, match.shouldAutoListenAfter ?? isSoundExplorer);
        }
        return true;
      }

      // ---- LAYER 3: Google Gemini AI Natural-Language Companion Fallback ----
      // Handles natural questions like "Explain this lesson", "What is addition?", "I'm confused"
      setIsThinking(true);
      setFeedback(`Asking Beyond Limits AI: "${spokenText}"...`);
      playEarcon('listening');

      const lessonIdMatch = location.pathname.match(/\/student\/lesson\/([^/]+)/);
      const activeLessonObj = lessonIdMatch ? lessons.find((l) => l.id === lessonIdMatch[1]) : continueLesson;

      api
        .tutorChat({
          userMessage: `${spokenText} (Reply in 2 short, warm spoken sentences for a visually impaired student, no markdown symbols.)`,
          conversationHistory: [],
          learningMode: 'EASY',
          lessonTitle: activeLessonObj?.title,
        })
        .then((res) => {
          const spokenReply = stripMarkdownForSpeech(
            res.aiMessage || 'Great question, Champ! Say Open my lessons, Start quiz, or Help anytime.'
          );
          setFeedback(spokenReply);
          playEarcon('recognized');
          speakFeedback(spokenReply, true);
        })
        .catch(() => {
          const fallbackMsg =
            'I did not quite catch that, Champ. You can say: Open my lessons, Start quiz, Repeat, Skip, or Help.';
          setFeedback(fallbackMsg);
          playEarcon('error');
          speakFeedback(fallbackMsg, isSoundExplorer);
        })
        .finally(() => {
          setIsThinking(false);
        });

      return true;
    },
    [location.pathname, continuePath, continueLesson, continueLessonTitle, navigate, speakFeedback, stopSpeaking, stopListening]
  );

  // Keep latest executeCommand in a ref so SpeechRecognition NEVER tears down on route changes!
  const executeCommandRef = useRef(executeCommand);
  executeCommandRef.current = executeCommand;

  // Initialize SpeechRecognition ONCE on mount
  useEffect(() => {
    const win = window as unknown as IWindow;
    const SpeechClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechClass) {
      setIsSupported(true);
      const instance = new SpeechClass();
      instance.continuous = true;
      instance.interimResults = true;
      instance.lang = 'en-US';

      instance.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      instance.onresult = (event: any) => {
        if (isSpeakingRef.current) return;

        let fullInterim = '';
        let fullFinal = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            fullFinal += res[0].transcript + ' ';
          } else {
            fullInterim += res[0].transcript + ' ';
          }
        }

        const currentSpoken = (fullFinal + fullInterim).trim();
        if (!currentSpoken) return;

        setTranscript(currentSpoken);

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Wait 850ms after user pauses speaking to finalize the full natural sentence
        silenceTimerRef.current = setTimeout(() => {
          if (!isSpeakingRef.current && currentSpoken.trim().length > 0) {
            try {
              instance.abort();
            } catch {
              // ignore
            }
            setIsListening(false);
            executeCommandRef.current(currentSpoken);
            silenceTimerRef.current = null;
          }
        }, 850);
      };

      instance.onerror = (event: any) => {
        if (event.error === 'no-speech') {
          setIsListening(false);
          if (document.body.classList.contains('mode-blind-audio') && !isManuallyStoppedRef.current) {
            setFeedback('No voice heard yet — press Spacebar or tap anywhere to speak, or press 1 to 4.');
          }
        } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone permission is blocked. Please allow microphone access in your browser, or use keys 1–4.');
          setIsListening(false);
        } else if (event.error !== 'aborted') {
          setError(`Voice notice: ${event.error}. You can still use keyboard keys 1–4 anytime.`);
          setIsListening(false);
        }
      };

      instance.onend = () => {
        if (!silenceTimerRef.current) {
          setIsListening(false);
        }
      };

      recognitionRef.current = instance;
    } else {
      setIsSupported(false);
      setError('Voice recognition is not supported in this browser. Please use Chrome or Edge, or use keyboard navigation.');
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (autoListenTimerRef.current) clearTimeout(autoListenTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Global Escape (stop speech immediately), Alt+V shortcut, and Spacebar in EchoVerse anywhere!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;

      if (e.key === 'Escape' && (isSpeakingRef.current || isListening)) {
        stopSpeaking();
        stopListening();
      } else if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        if (isListening) stopListening();
        else startListening();
      } else if (
        e.code === 'Space' &&
        !isTyping &&
        document.body.classList.contains('mode-blind-audio') &&
        location.pathname !== '/student/dashboard' // Dashboard has its own Spacebar handler
      ) {
        e.preventDefault();
        if (isListening) stopListening();
        else startListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, startListening, stopListening, stopSpeaking, location.pathname]);

  // Command rules catalogue for help and quick shortcuts
  const commandRules: VoiceCommandRule[] = [
    {
      keywords: ['i wanna learn course today', 'take me to courses', 'browse curriculum'],
      description: 'Asks what subject you want and opens your chosen lesson hands-free',
      destinationName: 'Course Learning Dialogue',
      path: '/student/learn',
    },
    {
      keywords: ['i wanna learn math today', 'study mathematics', 'algebra problems'],
      description: 'Directly opens Mathematics: Understanding Numbers',
      destinationName: 'Mathematics',
      path: '/student/lesson/math-1',
    },
    {
      keywords: ['open the science lesson', 'learn about solar system', 'planets'],
      description: 'Directly opens Science: Our Planet Earth',
      destinationName: 'Science',
      path: '/student/lesson/sci-1',
    },
    {
      keywords: ['practice english reading', 'new vocabulary words'],
      description: 'Directly opens English: The Magic of Words',
      destinationName: 'English',
      path: '/student/lesson/eng-1',
    },
    {
      keywords: ['launch digital literacy', 'computer passwords', 'cyber safety'],
      description: 'Directly opens Digital Literacy: Welcome to Computers',
      destinationName: 'Digital Literacy',
      path: '/student/lesson/digi-1',
    },
    {
      keywords: ['improve daily habits', 'time management', 'life skills'],
      description: 'Directly opens Life Skills: Daily Routines & Self-Care',
      destinationName: 'Life Skills',
      path: '/student/lesson/life-1',
    },
    {
      keywords: ['art studio canvas', 'draw and paint', 'creative art'],
      description: 'Directly opens Art Ability Studio canvas',
      destinationName: 'Art Ability Studio',
      path: '/student/art',
    },
    {
      keywords: ['play sensory games', 'relax with puzzles', 'memory stars'],
      description: 'Opens sensory games and asks which one to play',
      destinationName: 'Sensory Games',
      path: '/student/games',
    },
    {
      keywords: ['government schemes', '4% quota jobs', 'scholarships for disabled'],
      description: 'Opens 4% statutory reservation, ADIP free aids, and scholarships',
      destinationName: 'Govt Schemes & Jobs',
      path: '/student/opportunities',
    },
    {
      keywords: ['see my progress report', 'learning score', 'streak statistics'],
      description: 'Shows your learning metrics, confidence, and focus rhythm',
      destinationName: 'My Progress',
      path: '/student/progress',
    },
    {
      keywords: ['accessibility settings', 'screen contrast', 'change font size'],
      description: 'Opens accessibility controls, dyslexia font, and audio speeds',
      destinationName: 'Accessibility Settings',
      path: '/student/settings',
    },
    {
      keywords: ['take checkpoint quiz', 'test my knowledge assessment'],
      description: 'Directly opens checkpoint assessment quiz',
      destinationName: 'Checkpoint Quiz',
      path: '/student/quiz/quiz-math-1',
    },
    {
      keywords: ['continue learning', 'where i left off yesterday', 'resume lesson'],
      description: 'Resumes where you left off',
      destinationName: continueLessonTitle,
      path: continuePath,
    },
    {
      keywords: ['take me back to dashboard', 'main home screen'],
      description: 'Takes you to your student dashboard',
      destinationName: 'Student Dashboard',
      path: '/student/dashboard',
    },
    {
      keywords: ['read this section aloud to me', 'listen to section'],
      description: 'Hands-free in-lesson text reader',
      destinationName: 'In-Lesson Audio Reader',
      path: continuePath,
    },
    {
      keywords: ['advance to next section', 'move forward'],
      description: 'Advances to next lesson section',
      destinationName: 'Next Lesson Section',
      path: continuePath,
    },
    {
      keywords: ['where am i right now', 'what page is this', 'orientation'],
      description: 'Speaks your exact page location and available options',
      destinationName: 'Audio Orientation',
      path: location.pathname,
    },
  ];

  return (
    <VoiceNavigationContext.Provider
      value={{
        isListening,
        isSpeaking,
        isThinking,
        transcript,
        feedback,
        error,
        isSupported,
        dialogueState,
        startListening,
        stopListening,
        stopSpeaking,
        executeCommand,
        speakFeedback,
        resetDialogue,
        commandRules,
      }}
    >
      {children}
    </VoiceNavigationContext.Provider>
  );
}

export function useVoiceNavigationContext(): VoiceContextValue {
  const context = useContext(VoiceNavigationContext);
  if (!context) {
    throw new Error('useVoiceNavigationContext must be used within a VoiceNavigationProvider');
  }
  return context;
}
