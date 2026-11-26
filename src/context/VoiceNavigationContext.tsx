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
import {
  matchVoiceIntent,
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
  transcript: string;
  feedback: string | null;
  error: string | null;
  isSupported: boolean;
  dialogueState: DialogueState;
  startListening: () => void;
  stopListening: () => void;
  executeCommand: (spokenText: string) => boolean;
  speakFeedback: (text: string, autoListenAfter?: boolean) => void;
  resetDialogue: () => void;
  commandRules: VoiceCommandRule[];
}

const VoiceNavigationContext = createContext<VoiceContextValue | null>(null);

// Audio Chimes via Web Audio API
export function playEarcon(type: 'listening' | 'recognized' | 'error') {
  try {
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

  // Stop listening cleanly
  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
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

  // Start listening helper with echo guard
  const startListening = useCallback(() => {
    // If assistant is currently talking, do NOT start listening to avoid self-echoing!
    if (isSpeakingRef.current) {
      return;
    }

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    isManuallyStoppedRef.current = false;
    setError(null);
    setTranscript('');
    setIsListening(true);
    playEarcon('listening');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err: any) {
        try {
          recognitionRef.current.abort();
          setTimeout(() => {
            if (!isSpeakingRef.current) {
              try {
                recognitionRef.current?.start();
              } catch {
                setIsListening(false);
              }
            }
          }, 150);
        } catch {
          setIsListening(false);
        }
      }
    } else {
      setError('Voice recognition is not supported in this browser. Try Chrome or Edge.');
      setIsListening(false);
    }
  }, []);

  // TTS with strict acoustic self-echo cancellation and no infinite loops
  const speakFeedback = useCallback(
    (text: string, autoListenAfter: boolean = false) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      // Stop recognition immediately while assistant is speaking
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

        // ONLY auto-listen if a question was explicitly asked (e.g., "What subject would you like to learn?"),
        // and wait a safe 600ms buffer so room acoustic echo finishes completely!
        if (autoListenAfter && !isManuallyStoppedRef.current) {
          setTimeout(() => {
            if (!isSpeakingRef.current && !isManuallyStoppedRef.current) {
              startListening();
            }
          }, 600);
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

  // Execute spoken command with pattern matching & multi-turn dialogue
  const executeCommand = useCallback(
    (spokenText: string): boolean => {
      const now = Date.now();

      // ECHO CANCELLATION GUARD:
      // If received within 750ms of assistant speaking, discard it as speaker bleed
      if (now - lastSpeechEndTimeRef.current < 750) {
        return false;
      }

      // If the heard words match what the assistant just spoke, discard it to prevent feedback loops
      const cleanHeard = spokenText.toLowerCase().trim();
      const lastSpoken = lastSpokenAssistantTextRef.current;
      if (lastSpoken && cleanHeard.length > 4 && lastSpoken.includes(cleanHeard)) {
        return false;
      }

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

        // Dispatch custom event if defined (e.g., in-lesson read aloud, game selection, opportunities filter)
        if (match.customEvent) {
          window.dispatchEvent(
            new CustomEvent(match.customEvent.name, {
              detail: match.customEvent.detail,
            })
          );
        }

        // Navigate if destination path is specified
        if (match.destinationPath) {
          const isNavigatingToNewPage = location.pathname !== match.destinationPath;

          if (isNavigatingToNewPage) {
            navigate(match.destinationPath);
          }

          // Spoken feedback with hands-free auto-rearm ONLY if assistant asked a question
          speakFeedback(match.spokenResponse, match.shouldAutoListenAfter ?? false);
        } else if (match.spokenResponse) {
          speakFeedback(match.spokenResponse, match.shouldAutoListenAfter ?? false);
        }

        return true;
      } else {
        playEarcon('error');
        setFeedback(match.feedbackText);
        speakFeedback(match.spokenResponse, false);
        return false;
      }
    },
    [location.pathname, continuePath, continueLessonTitle, navigate, speakFeedback]
  );

  // Initialize SpeechRecognition on mount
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
        // Discard any incoming audio while assistant is speaking
        if (isSpeakingRef.current) {
          return;
        }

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

        // Display the growing sentence in real-time as user speaks!
        setTranscript(currentSpoken);

        // Reset silence timer on every new word detected
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Wait 900ms after the user pauses speaking to finalize the full sentence
        silenceTimerRef.current = setTimeout(() => {
          if (!isSpeakingRef.current && currentSpoken.trim().length > 0) {
            try {
              instance.abort();
            } catch {
              // ignore
            }
            setIsListening(false);
            executeCommand(currentSpoken);
            silenceTimerRef.current = null;
          }
        }, 900);
      };

      instance.onerror = (event: any) => {
        if (event.error === 'no-speech') {
          // Normal silence, don't interrupt user
        } else if (event.error === 'not-allowed') {
          setError('Microphone access is blocked. Please allow microphone in browser.');
          setIsListening(false);
        } else {
          setError(`Microphone notice: ${event.error}`);
        }
      };

      instance.onend = () => {
        // Only mark listening as false if not waiting on silence timer to finalize sentence
        if (!silenceTimerRef.current) {
          setIsListening(false);
        }
      };

      recognitionRef.current = instance;
    } else {
      setIsSupported(false);
      setError('Voice recognition is not supported in this browser. Please use Chrome or Edge.');
    }

    return () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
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
  }, [executeCommand]);

  // Global Alt+V Keyboard Shortcut for Blind & Accessible Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        if (isListening) {
          stopListening();
        } else {
          startListening();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, startListening, stopListening]);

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
        transcript,
        feedback,
        error,
        isSupported,
        dialogueState,
        startListening,
        stopListening,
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
