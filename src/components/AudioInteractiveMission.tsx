import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2, CheckCircle2, ArrowRight, RotateCcw, Headphones, Trophy, Mic } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { useVoiceNavigation } from '../hooks/useVoiceNavigation';

interface AudioInteractiveMissionProps {
  courseId: string;
  lessonTitle: string;
  targetQuizUrl: string;
  onComplete?: () => void;
}

interface AudioChallenge {
  title: string;
  spokenIntro: string;
  options: string[];
  correctIndex: number;
  successSpeech: string;
  retrySpeech: string;
}

const AUDIO_COURSE_CHALLENGES: Record<string, AudioChallenge[]> = {
  'english-communication': [
    {
      title: 'Word Detective',
      spokenIntro:
        'Listen closely: The ENORMOUS whale leaped out of the ocean. What does enormous mean? Say option 1 for Tiny, option 2 for Huge and Giant, or option 3 for Sleepy.',
      options: ['1. Tiny', '2. Huge and Giant', '3. Sleepy'],
      correctIndex: 1,
      successSpeech: 'Spot on, Champ! Enormous means huge and giant. Plus 50 XP!',
      retrySpeech: 'Good try, Champ! A whale is very big. Try saying option 2 for Huge and Giant.',
    },
    {
      title: 'Clear Sentence Check',
      spokenIntro:
        'Which sentence is complete and clear? Say option 1 for: Ran fast park. Option 2 for: The brave explorer found a glowing island. Or option 3 for: Very blue.',
      options: ['1. Ran fast park.', '2. The brave explorer found a glowing island.', '3. Very blue.'],
      correctIndex: 1,
      successSpeech: 'Awesome, Champ! A complete sentence has a subject and an action. Plus 50 XP!',
      retrySpeech: 'Listen for who did it and what they did. Try saying option 2!',
    },
  ],
  'science-world': [
    {
      title: 'Living vs Non-Living',
      spokenIntro:
        'Which of these is a living organism that grows and needs food? Say option 1 for River Rock, option 2 for Sunflower Sprout, or option 3 for Metal Robot.',
      options: ['1. River Rock', '2. Sunflower Sprout', '3. Metal Robot'],
      correctIndex: 1,
      successSpeech: 'Genius, Champ! A sunflower sprout grows, absorbs water, and has living cells. Plus 50 XP!',
      retrySpeech: 'Rocks and robots do not have living cells. Try saying option 2 for Sunflower Sprout!',
    },
    {
      title: 'Clean Energy Check',
      spokenIntro:
        'Which energy source comes directly from sunlight? Say option 1 for Solar Power, option 2 for Coal, or option 3 for Plastic.',
      options: ['1. Solar Power', '2. Coal', '3. Plastic'],
      correctIndex: 0,
      successSpeech: 'Clean Energy Hero, Champ! Solar panels turn sunlight into electricity. Plus 50 XP!',
      retrySpeech: 'Think of the word Solar, which means Sun. Try saying option 1 for Solar Power!',
    },
  ],
  'digital-literacy': [
    {
      title: 'Scam Shield Check',
      spokenIntro:
        'You hear a message: Free prize! Send your password right now! What should you do? Say option 1 to Share your password, or option 2 to Block the scam and keep it secret.',
      options: ['1. Share your password', '2. Block the scam and keep it secret'],
      correctIndex: 1,
      successSpeech: 'Cyber Shield Hero, Champ! Never share your password with anyone. Plus 50 XP!',
      retrySpeech: 'Passwords are always private. Say option 2 to block the scam!',
    },
    {
      title: 'Strong Password Check',
      spokenIntro:
        'Which password is stronger? Say option 1 for 1 2 3 4, or option 2 for Star exclamation 84 Moon.',
      options: ['1. 1234', '2. Star!84Moon'],
      correctIndex: 1,
      successSpeech: 'Unbreakable, Champ! Mixing letters, numbers, and symbols keeps accounts safe. Plus 50 XP!',
      retrySpeech: '1 2 3 4 is too easy to guess. Say option 2 for the mixed password!',
    },
  ],
  'life-skills': [
    {
      title: 'Smart Budget Check',
      spokenIntro:
        'You have 500 rupees. Groceries cost 200 and a notebook costs 150. If you buy both needs, how much do you save? Say option 1 for 150 rupees, or option 2 for 50 rupees.',
      options: ['1. 150 rupees', '2. 50 rupees'],
      correctIndex: 0,
      successSpeech: 'Smart Money Hero, Champ! 500 minus 350 leaves 150 rupees in savings. Plus 50 XP!',
      retrySpeech: '200 plus 150 is 350. Subtract 350 from 500 — say option 1 for 150 rupees!',
    },
    {
      title: 'Calm Self-Advocacy',
      spokenIntro:
        'A noisy room makes it hard to focus. What is the healthiest choice? Say option 1 to Stay stressed silently, or option 2 to Calmly ask for a 5-minute quiet break.',
      options: ['1. Stay stressed silently', '2. Calmly ask for a 5-minute quiet break'],
      correctIndex: 1,
      successSpeech: 'Way to go, Champ! Asking calmly for what you need is a superpower. Plus 50 XP!',
      retrySpeech: 'Speaking up calmly protects your energy. Say option 2!',
    },
  ],
  'creative-arts': [
    {
      title: 'Color Mixing Check',
      spokenIntro:
        'When you mix warm Red paint and sunny Yellow paint together, what color do you get? Say option 1 for Orange, option 2 for Blue, or option 3 for Black.',
      options: ['1. Orange', '2. Blue', '3. Black'],
      correctIndex: 0,
      successSpeech: 'True Artist, Champ! Red plus Yellow makes bright Orange. Plus 50 XP!',
      retrySpeech: 'Think of a warm sunset fruit — say option 1 for Orange!',
    },
    {
      title: 'Story Order Check',
      spokenIntro:
        'Every great story has three parts. What comes first? Say option 1 for The Ending, or option 2 for The Beginning introducing the hero.',
      options: ['1. The Ending', '2. The Beginning introducing the hero'],
      correctIndex: 1,
      successSpeech: 'Master Storyteller, Champ! Stories start by introducing the hero. Plus 50 XP!',
      retrySpeech: 'A story always starts at the Beginning. Say option 2!',
    },
  ],
};

function playAudioTone(freq: number, duration = 0.14) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context errors
  }
}

export default function AudioInteractiveMission({
  courseId,
  lessonTitle,
  targetQuizUrl,
  onComplete,
}: AudioInteractiveMissionProps) {
  const navigate = useNavigate();
  const { awardXp } = useProgress();
  const {
    isListening,
    isSpeaking,
    isThinking,
    transcript,
    error: voiceError,
    speakFeedback,
    startListening,
    stopListening,
    stopSpeaking,
  } = useVoiceNavigation();

  const isMath = courseId === 'math-foundations';

  // Math Audio Lab state: Step 1 (Addition 3 -> 5), Step 2 (Subtraction 6 -> 4)
  const [mathStep, setMathStep] = useState<1 | 2>(1);
  const [appleCount, setAppleCount] = useState(3);
  const [pizzaLeft, setPizzaLeft] = useState(6);

  // General Audio Lab state
  const challenges = AUDIO_COURSE_CHALLENGES[courseId] || AUDIO_COURSE_CHALLENGES['english-communication'];
  const [challengeIdx, setChallengeIdx] = useState(0);

  const [completed, setCompleted] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Unified half-duplex announcement — always waits for student's voice reply after speaking!
  const announceCurrentStep = useCallback(() => {
    if (completed) {
      speakFeedback(
        `Awesome job, Champ! You finished the audio activity for ${lessonTitle}. Say Next or press Enter to start your audio quiz!`,
        true
      );
      return;
    }
    if (isMath) {
      if (mathStep === 1) {
        speakFeedback(
          `Lesson: ${lessonTitle}. Activity 1 of 2: Apple Addition. You start with ${appleCount} apples. Say Add one, or press Up Arrow, until you reach 5 apples. Say Help or Repeat anytime.`,
          true
        );
      } else {
        speakFeedback(
          `Activity 2 of 2: Pizza Sharing Subtraction. You have ${pizzaLeft} pizza slices. Say Share a slice, or press Down Arrow, until 4 slices are left.`,
          true
        );
      }
    } else {
      const cur = challenges[challengeIdx];
      speakFeedback(
        `Lesson: ${lessonTitle}. Activity ${challengeIdx + 1} of ${challenges.length}: ${cur.title}. ${cur.spokenIntro}`,
        true
      );
    }
  }, [completed, isMath, mathStep, appleCount, pizzaLeft, challenges, challengeIdx, lessonTitle, speakFeedback]);

  // Speak instructions once per step change (through unified VoiceNavigationContext — zero overlap!)
  useEffect(() => {
    const t = window.setTimeout(() => {
      announceCurrentStep();
    }, 350);
    return () => window.clearTimeout(t);
  }, [mathStep, challengeIdx, completed]);

  const handleAddApple = useCallback(() => {
    if (completed || mathStep !== 1) return;
    const next = Math.min(7, appleCount + 1);
    setAppleCount(next);
    playAudioTone(440 + next * 55, 0.16);

    if (next === 5) {
      const msg = '5 apples! 3 plus 2 equals 5! Spot on, Champ! Plus 50 XP! Moving to Activity 2: Pizza Subtraction.';
      setStatusMessage(msg);
      awardXp(50);
      speakFeedback(msg, false);
      setTimeout(() => setMathStep(2), 3400);
    } else if (next < 5) {
      const msg = `${next} apples! Say Add one ${5 - next} more time to reach 5.`;
      setStatusMessage(msg);
      speakFeedback(msg, true);
    } else {
      const msg = `${next} apples is too many. Say Minus one to put one back.`;
      setStatusMessage(msg);
      speakFeedback(msg, true);
    }
  }, [appleCount, completed, mathStep, awardXp, speakFeedback]);

  const handleRemoveItem = useCallback(() => {
    if (completed) return;
    if (mathStep === 1 && appleCount > 3) {
      const next = appleCount - 1;
      setAppleCount(next);
      playAudioTone(320, 0.12);
      const msg = `Put 1 back. Now ${next} apples.`;
      setStatusMessage(msg);
      speakFeedback(msg, true);
      return;
    }
    if (mathStep === 2 && pizzaLeft > 0) {
      const next = pizzaLeft - 1;
      setPizzaLeft(next);
      playAudioTone(300 + next * 35, 0.16);
      if (next === 4) {
        const msg = '4 slices left! 6 minus 2 equals 4! All Math activities complete, Champ! Plus 50 XP! Say Next or press Enter for your quiz.';
        setStatusMessage(msg);
        awardXp(50);
        setCompleted(true);
        onComplete?.();
        speakFeedback(msg, true);
      } else if (next > 4) {
        const msg = `Yum! Shared 1 slice. ${next} slices left. Say Share a slice ${next - 4} more time to leave 4.`;
        setStatusMessage(msg);
        speakFeedback(msg, true);
      } else {
        const msg = `Only ${next} left! Resetting pizza to 6 slices so you can try again.`;
        setPizzaLeft(6);
        setStatusMessage(msg);
        speakFeedback(msg, true);
      }
    }
  }, [appleCount, pizzaLeft, completed, mathStep, awardXp, onComplete, speakFeedback]);

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (completed || isMath) return;
      const cur = challenges[challengeIdx];
      if (!cur || idx >= cur.options.length) return;
      if (idx === cur.correctIndex) {
        playAudioTone(660, 0.18);
        awardXp(50);
        setStatusMessage(cur.successSpeech);
        if (challengeIdx < challenges.length - 1) {
          speakFeedback(cur.successSpeech, false);
          setTimeout(() => setChallengeIdx((i) => i + 1), 3000);
        } else {
          setCompleted(true);
          onComplete?.();
          speakFeedback(`${cur.successSpeech} Say Next or press Enter to start your quiz!`, true);
        }
      } else {
        playAudioTone(220, 0.2);
        setStatusMessage(cur.retrySpeech);
        speakFeedback(cur.retrySpeech, true);
      }
    },
    [completed, isMath, challenges, challengeIdx, awardXp, onComplete, speakFeedback]
  );

  const handleSkipOrNext = useCallback(() => {
    if (completed) {
      stopSpeaking();
      navigate(targetQuizUrl);
      return;
    }
    if (isMath) {
      if (mathStep === 1) {
        setMathStep(2);
      } else {
        setCompleted(true);
        onComplete?.();
      }
    } else if (challengeIdx < challenges.length - 1) {
      setChallengeIdx((i) => i + 1);
    } else {
      setCompleted(true);
      onComplete?.();
    }
  }, [completed, isMath, mathStep, challengeIdx, challenges.length, navigate, targetQuizUrl, onComplete, stopSpeaking]);

  // Listen to natural voice actions from VoiceNavigationContext!
  useEffect(() => {
    const onVoiceAction = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail?.action) return;

      if (detail.action === 'repeat') {
        e.preventDefault();
        announceCurrentStep();
      } else if (detail.action === 'help') {
        e.preventDefault();
        const helpText = isMath
          ? 'You can say: Add one, Share a slice, Repeat, Skip, Pause, or ask any question to our AI Tutor!'
          : 'You can say: Option 1, Option 2, Option 3, Repeat, Skip, Pause, or ask any question!';
        setStatusMessage(helpText);
        speakFeedback(helpText, true);
      } else if (detail.action === 'next') {
        e.preventDefault();
        handleSkipOrNext();
      } else if (detail.action === 'add' && isMath) {
        e.preventDefault();
        handleAddApple();
      } else if (detail.action === 'remove' && isMath) {
        e.preventDefault();
        handleRemoveItem();
      } else if (detail.action === 'option' && !isMath && typeof detail.index === 'number') {
        e.preventDefault();
        handleSelectOption(detail.index);
      }
    };

    window.addEventListener('bl-voice-action', onVoiceAction);
    return () => window.removeEventListener('bl-voice-action', onVoiceAction);
  }, [announceCurrentStep, handleAddApple, handleRemoveItem, handleSelectOption, handleSkipOrNext, isMath, speakFeedback]);

  // Keyboard fallback controls (Spacebar to interrupt & speak, R repeat, arrows/1-3/Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isListening) stopListening();
        else startListening();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        announceCurrentStep();
      } else if (e.key === 'Enter' && completed) {
        e.preventDefault();
        stopSpeaking();
        navigate(targetQuizUrl);
      } else if (isMath) {
        if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') {
          e.preventDefault();
          handleAddApple();
        } else if (e.key === '-' || e.key === 'ArrowDown') {
          e.preventDefault();
          handleRemoveItem();
        }
      } else if (['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isListening,
    startListening,
    stopListening,
    stopSpeaking,
    announceCurrentStep,
    completed,
    navigate,
    targetQuizUrl,
    isMath,
    handleAddApple,
    handleRemoveItem,
    handleSelectOption,
  ]);

  return (
    <div className="space-y-5 animate-fade-in" role="region" aria-label="EchoVerse Audio-Guided Lesson">
      {/* Audio Companion Header with Live Turn-Taking Status */}
      <div
        className="rounded-3xl p-6 text-white shadow-xl space-y-3 border-2 border-amber-400/60"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4c1d95 100%)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
            <Headphones className="w-4 h-4" aria-hidden="true" />
            EchoVerse • {lessonTitle}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>{isListening ? 'Listening...' : 'Speak (Spacebar)'}</span>
            </button>
            <button
              type="button"
              onClick={announceCurrentStep}
              className="btn bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Repeat (R)</span>
            </button>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-white">
          {completed
            ? 'All Audio Activities Complete, Champ! 🏆'
            : isMath
              ? mathStep === 1
                ? 'Activity 1 of 2: Apple Addition (Goal: 5 Apples)'
                : 'Activity 2 of 2: Pizza Sharing Subtraction (Goal: 4 Slices Left)'
              : `Activity ${challengeIdx + 1} of ${challenges.length}: ${challenges[challengeIdx].title}`}
        </h2>

        {/* Live Turn-Taking Indicator (No Audio Overlap!) */}
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-2xl bg-black/30 border border-white/20 text-xs sm:text-sm space-y-1"
        >
          <p className="font-black text-amber-300">
            {isThinking
              ? '✨ Thinking with Beyond Limits AI...'
              : isListening
                ? '🎙️ Your turn — speak naturally! (Say "Help", "Repeat", or "Skip" anytime)'
                : isSpeaking
                  ? '🔊 Speaking... (Press Spacebar or Esc to interrupt)'
                  : '🎧 Ready — press Spacebar to speak or use the buttons below'}
          </p>
          {transcript && <p className="text-purple-100">Heard: &ldquo;{transcript}&rdquo;</p>}
          {voiceError && <p className="text-rose-200 font-bold">{voiceError}</p>}
        </div>
      </div>

      {/* Interactive Controls (Voice + Keyboard + Accessible Buttons) */}
      {!completed ? (
        <div className="card p-6 space-y-5">
          {isMath ? (
            mathStep === 1 ? (
              <div className="space-y-4 text-center">
                <p className="text-4xl font-black text-text" aria-live="polite">
                  {appleCount} Apples (Goal: 5)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button type="button" onClick={handleAddApple} className="btn btn-primary py-4 text-base font-black">
                    +1 Add Apple (&ldquo;Add one&rdquo;)
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveItem}
                    disabled={appleCount <= 3}
                    className="btn btn-outline py-4 text-sm font-bold"
                  >
                    −1 Put Back (&ldquo;Minus one&rdquo;)
                  </button>
                  <button type="button" onClick={handleSkipOrNext} className="btn btn-secondary py-4 text-sm font-bold">
                    Skip Activity (&ldquo;Skip&rdquo;)
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-4xl font-black text-text" aria-live="polite">
                  {pizzaLeft} Slices Left (Goal: 4)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button type="button" onClick={handleRemoveItem} className="btn btn-primary py-4 text-base font-black">
                    −1 Share Slice (&ldquo;Share a slice&rdquo;)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPizzaLeft(6);
                      speakFeedback('Pizza reset to 6 slices.', true);
                    }}
                    className="btn btn-outline py-4 text-sm font-bold"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset to 6
                  </button>
                  <button type="button" onClick={handleSkipOrNext} className="btn btn-secondary py-4 text-sm font-bold">
                    Skip to Quiz (&ldquo;Skip&rdquo;)
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <p className="text-base font-bold text-text leading-relaxed">
                {challenges[challengeIdx].spokenIntro}
              </p>
              <div className="space-y-2.5">
                {challenges[challengeIdx].options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className="w-full text-left p-4 rounded-2xl border-2 border-border hover:border-purple-500 bg-card text-text font-extrabold text-base cursor-pointer transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={handleSkipOrNext} className="btn btn-outline btn-sm font-bold">
                  Skip Activity (&ldquo;Skip&rdquo;)
                </button>
              </div>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              aria-live="assertive"
              className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/60 border-2 border-purple-400 text-text text-sm font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5 text-teal shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      ) : (
        <div
          className="rounded-3xl p-6 text-white text-center space-y-4 shadow-xl"
          style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #4c1d95 100%)' }}
        >
          <Trophy className="w-12 h-12 text-amber-300 mx-auto" aria-hidden="true" />
          <h3 className="text-2xl font-black text-white">Awesome Job, Champ! (+100 XP)</h3>
          <p className="text-sm text-emerald-100">
            Say <strong>&ldquo;Next&rdquo;</strong> or press <strong>Enter</strong> to start your Voice-Guided Adaptive Quiz!
          </p>
          <button
            autoFocus
            type="button"
            onClick={() => {
              stopSpeaking();
              navigate(targetQuizUrl);
            }}
            className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-6 py-3.5 rounded-2xl shadow-lg inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Start Audio Adaptive Quiz</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

