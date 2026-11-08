import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProgress } from './useProgress';
import { lessons } from '../data/mockData';

// SpeechRecognition type definitions for browsers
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

// Synthesize pleasant accessible earcons via Web Audio API
function playEarcon(type: 'listening' | 'recognized' | 'error') {
  try {
    const win = window as unknown as IWindow;
    const AudioContextClass = win.AudioContext || win.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === 'listening') {
      // Pleasant rising ding (440Hz -> 660Hz) to signal mic opened
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'recognized') {
      // Double confirmation high chime (587Hz -> 880Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.28);
    } else {
      // Gentle low tone for error (260Hz -> 200Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch {
    // Ignore audio context autoplay limitations
  }
}

// Page Audio Orientation Dictionary for Blind Learners
function getPageAudioOrientation(path: string): string {
  if (path.includes('/student/lesson/lesson-alg-1')) {
    return 'Arrived at Introduction to Algebra, Lesson 1: Variables and Expressions. 4 sections. Say Read Section to listen aloud, or say Next Section to advance.';
  }
  if (path.includes('/student/lesson/lesson-space-1')) {
    return 'Arrived at The Solar System, Lesson 1: Our Cosmic Neighborhood. 2 sections. Say Read Section to listen aloud.';
  }
  if (path.includes('/student/lesson/lesson-dig-1')) {
    return 'Arrived at Digital Literacy, Lesson 1: Strong Passwords. Say Read Section to listen aloud.';
  }
  if (path.includes('/student/lesson/lesson-life-1')) {
    return 'Arrived at Time Management, Lesson 1: Setting SMART Goals. Say Read Section to listen aloud.';
  }
  if (path.includes('/student/quiz/')) {
    return 'Arrived at the checkpoint assessment. 4 questions available. Say Question 1 to begin.';
  }
  if (path === '/student/dashboard') {
    return 'Arrived at your Student Dashboard. Streak is 5 days. Say Continue Learning to resume, Games for sensory games, or Math for algebra.';
  }
  if (path === '/student/learn') {
    return 'Arrived at All Courses. 4 subjects available: Algebra, Solar System, Digital Literacy, and Life Skills. Say Math or Science to open a lesson.';
  }
  if (path === '/student/games') {
    return 'Arrived at Educational and Sensory Games. 4 games available: Constellation Memory, Sound Harmonizer, Word Sparks, and Tactile Shapes. Say Play Constellation or Play Sounds.';
  }
  if (path === '/student/art') {
    return 'Arrived at Art Ability Studio. Sensory palettes ready. Say Dashboard to go back, or Games for sensory games.';
  }
  if (path === '/student/progress') {
    return 'Arrived at My Progress. Focus rhythm and concept confidence graphs available.';
  }
  if (path === '/student/settings') {
    return 'Arrived at Accessibility Settings. Text size, contrast, and voice speed controls available.';
  }
  if (path === '/student/opportunities') {
    return 'Arrived at Government Schemes and Job Opportunities for Divyangjan. Filter by 4% Govt Reservation, ADIP Assistive Devices, Scholarships, or Concessional Loans.';
  }
  return 'Arrived at page. Say What Can I Say for voice options.';
}

export function useVoiceNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { progress } = useProgress();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<any>(null);

  // Compute current "continue learning" target
  const lastLessonId = Object.keys(progress.lessonProgress).pop();
  const continueLesson = lastLessonId ? lessons.find((l) => l.id === lastLessonId) : lessons[0];
  const continuePath = continueLesson ? `/student/lesson/${continueLesson.id}` : '/student/learn';

  // Text-To-Speech announcement
  const speakFeedback = useCallback((text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // Voice command rules catalog
  const COMMAND_RULES: VoiceCommandRule[] = [
    {
      keywords: ['continue learning', 'continue lesson', 'continue', 'resume', 'next lesson', 'keep learning', 'start lesson'],
      description: 'Resumes where you left off',
      destinationName: continueLesson?.title || 'Active Lesson',
      path: continuePath,
    },
    {
      keywords: ['games', 'game', 'play games', 'sensory games', 'play constellation', 'play', 'gaming'],
      description: 'Opens sensory and cognitive games',
      destinationName: 'Sensory Games',
      path: '/student/games',
    },
    {
      keywords: ['art', 'art studio', 'drawing', 'paint', 'draw', 'creative', 'palette', 'canvas', 'sketch'],
      description: 'Opens creative drawing canvas',
      destinationName: 'Art Ability Studio',
      path: '/student/art',
    },
    {
      keywords: ['math', 'maths', 'algebra', 'mathematics', 'open math', 'learn math', 'variables'],
      description: 'Opens Algebra & Math lessons',
      destinationName: 'Introduction to Algebra',
      path: '/student/lesson/lesson-alg-1',
    },
    {
      keywords: ['science', 'solar system', 'space', 'astronomy', 'planets', 'sun', 'cosmos'],
      description: 'Opens Solar System & Space lessons',
      destinationName: 'Solar System & Beyond',
      path: '/student/lesson/lesson-space-1',
    },
    {
      keywords: ['digital', 'digital literacy', 'online safety', 'internet', 'passwords', 'cyber', 'security'],
      description: 'Opens Digital Literacy & Safety',
      destinationName: 'Digital Literacy & Safety',
      path: '/student/lesson/lesson-dig-1',
    },
    {
      keywords: ['life skills', 'habits', 'time management', 'goals', 'planning'],
      description: 'Opens Time Management & Daily Habits',
      destinationName: 'Time Management & Goals',
      path: '/student/lesson/lesson-life-1',
    },
    {
      keywords: ['dashboard', 'home', 'main page', 'go back home', 'main'],
      description: 'Takes you to your student dashboard',
      destinationName: 'Student Dashboard',
      path: '/student/dashboard',
    },
    {
      keywords: ['learn', 'courses', 'all courses', 'my lessons', 'catalog', 'browse courses'],
      description: 'Opens full courses catalog',
      destinationName: 'All Courses & Lessons',
      path: '/student/learn',
    },
    {
      keywords: ['jobs', 'job', 'opportunities', 'careers', 'schemes', 'government schemes', 'subsidies', 'subsidised', 'scholarships', 'adip', 'ndfdc', 'quota', 'govt jobs'],
      description: 'Opens real GoI schemes, subsidies, and job drives',
      destinationName: 'Govt Schemes & Jobs',
      path: '/student/opportunities',
    },
    {
      keywords: ['progress', 'my progress', 'scores', 'stats', 'achievements', 'metrics'],
      description: 'Shows your learning progress and metrics',
      destinationName: 'My Progress',
      path: '/student/progress',
    },
    {
      keywords: ['settings', 'accessibility', 'preferences', 'contrast', 'text size', 'audio speed'],
      description: 'Opens accessibility controls',
      destinationName: 'Accessibility Settings',
      path: '/student/settings',
    },
    {
      keywords: ['quiz', 'checkpoint', 'test', 'take quiz', 'examination'],
      description: 'Takes you to Algebra Checkpoint Quiz',
      destinationName: 'Algebra Checkpoint Quiz',
      path: '/student/quiz/quiz-alg-1',
    },
  ];

  // Process voice command
  const executeCommand = useCallback(
    (spokenText: string): boolean => {
      const clean = spokenText.toLowerCase().trim();

      // IN-LESSON READING VOICE COMMANDS (Feature 3)
      if (clean.includes('watch video') || clean.includes('play video') || clean.includes('video lesson') || clean.includes('show video')) {
        playEarcon('recognized');
        setFeedback('Switching to animated video lesson');
        window.dispatchEvent(new CustomEvent('bl-voice-show-video'));
        speakFeedback('Switching to animated video lesson');
        return true;
      }

      if (clean.includes('read text') || clean.includes('reading mode') || clean.includes('switch to text') || clean.includes('show text')) {
        playEarcon('recognized');
        setFeedback('Switching to text reading mode');
        window.dispatchEvent(new CustomEvent('bl-voice-show-text'));
        speakFeedback('Switching to text reading mode');
        return true;
      }

      if (clean.includes('read section') || clean.includes('read lesson') || clean.includes('read aloud') || clean.includes('read to me') || clean === 'read' || clean === 'listen') {
        playEarcon('recognized');
        setFeedback('Reading section aloud');
        window.dispatchEvent(new CustomEvent('bl-voice-read-section'));
        return true;
      }

      if (clean.includes('pause reading') || clean.includes('pause speech') || clean === 'pause') {
        playEarcon('recognized');
        setFeedback('Reading paused');
        window.dispatchEvent(new CustomEvent('bl-voice-pause-reading'));
        return true;
      }

      if (clean.includes('resume reading') || clean === 'resume') {
        playEarcon('recognized');
        setFeedback('Resuming reading');
        window.dispatchEvent(new CustomEvent('bl-voice-resume-reading'));
        return true;
      }

      if (clean.includes('stop reading') || clean === 'stop') {
        playEarcon('recognized');
        setFeedback('Reading stopped');
        window.dispatchEvent(new CustomEvent('bl-voice-stop-reading'));
        return true;
      }

      if (clean.includes('next section') || clean.includes('next part') || clean === 'next') {
        playEarcon('recognized');
        setFeedback('Advancing to next section');
        window.dispatchEvent(new CustomEvent('bl-voice-next-section'));
        return true;
      }

      if (clean.includes('previous section') || clean.includes('back section') || clean.includes('prior section') || clean === 'back') {
        playEarcon('recognized');
        setFeedback('Going back to previous section');
        window.dispatchEvent(new CustomEvent('bl-voice-prev-section'));
        return true;
      }

      // WHERE AM I? (Feature 2 on demand)
      if (clean.includes('where am i') || clean.includes('what page is this') || clean.includes('orientation') || clean.includes('current location')) {
        playEarcon('recognized');
        const orientationText = getPageAudioOrientation(location.pathname);
        setFeedback(orientationText);
        speakFeedback(orientationText);
        return true;
      }

      // WHAT CAN I SAY? / HELP
      if (clean.includes('what can i say') || clean.includes('help') || clean.includes('commands') || clean.includes('what to say')) {
        playEarcon('recognized');
        const helpText = 'You can say: Continue Learning, Games, Art Studio, Math, Science, Progress, Read Section, Next Section, or Where am I.';
        setFeedback(helpText);
        speakFeedback(helpText);
        return true;
      }

      // PAGE NAVIGATION RULES
      for (const rule of COMMAND_RULES) {
        const matches = rule.keywords.some((kw) => clean.includes(kw));
        if (matches) {
          playEarcon('recognized');
          const announcement = `Opening ${rule.destinationName}`;
          setFeedback(announcement);
          speakFeedback(announcement);

          setTimeout(() => {
            navigate(rule.path);
            // Automatic Spoken Orientation on Arrival (Feature 2)
            setTimeout(() => {
              const arrivalOrientation = getPageAudioOrientation(rule.path);
              speakFeedback(arrivalOrientation);
            }, 600);
          }, 350);

          return true;
        }
      }

      playEarcon('error');
      setFeedback(`Command not recognized: "${spokenText}". Say "Help" to hear all commands.`);
      speakFeedback('Command not recognized. Say Help to hear available options.');
      return false;
    },
    [navigate, location.pathname, speakFeedback, continuePath, continueLesson]
  );

  // Initialize SpeechRecognition on mount
  useEffect(() => {
    const win = window as unknown as IWindow;
    const SpeechClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechClass) {
      setIsSupported(true);
      const instance = new SpeechClass();
      instance.continuous = false;
      instance.interimResults = false;
      instance.lang = 'en-US';

      instance.onstart = () => {
        setIsListening(true);
        setError(null);
        setFeedback('Listening... speak now');
        playEarcon('listening');
      };

      instance.onresult = (event: any) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        executeCommand(result);
        setIsListening(false);
      };

      instance.onerror = (event: any) => {
        setIsListening(false);
        playEarcon('error');
        if (event.error === 'no-speech') {
          setError('No speech was detected. Please try speaking again.');
        } else if (event.error === 'not-allowed') {
          setError('Microphone access is blocked. Please allow microphone permission in your browser.');
        } else {
          setError(`Microphone notice: ${event.error}`);
        }
      };

      instance.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = instance;
    } else {
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup abort
        }
      }
    };
  }, [executeCommand]);

  // Start listening with audio chime
  const startListening = useCallback(() => {
    setError(null);
    setTranscript('');
    setFeedback('Listening... Say a command like "continue learning", "games", or "math"');
    playEarcon('listening');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err: any) {
        try {
          recognitionRef.current.stop();
          setTimeout(() => recognitionRef.current?.start(), 150);
        } catch {
          setIsListening(false);
        }
      }
    } else {
      setError('Voice recognition is not supported in this browser. You can click any command shortcut below.');
    }
  }, []);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  // GLOBAL KEYBOARD SHORTCUT: Alt + V (Blind Accessibility)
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

  return {
    isListening,
    transcript,
    feedback,
    error,
    isSupported,
    startListening,
    stopListening,
    executeCommand,
    commandRules: COMMAND_RULES,
  };
}
