import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import MissionModalShell from './MissionModalShell';

interface SafetyScenario {
  id: string;
  title: string;
  badge: string;
  emoji: string;
  situation: string;
  hint: string;
  options: Array<{
    label: string;
    isSafe: boolean;
    explanation: string;
  }>;
  skill: string;
}

const ROAD_SAFETY_SCENARIOS: SafetyScenario[] = [
  {
    id: 'red-signal',
    title: 'Red Pedestrian Signal with Moving Vehicles',
    badge: 'Traffic Signal Recognition',
    emoji: '🔴',
    situation:
      'You just left Beyond Fresh Mart and reached the footpath. The pedestrian signal is RED and a blue car and city bus are driving past.',
    hint: 'A RED pedestrian signal means STOP. Never step onto the road while vehicles have the green light.',
    options: [
      {
        label: '🛑 Stop at the safe waiting zone and wait for the pedestrian light to turn GREEN',
        isSafe: true,
        explanation: 'Spot on! Stopping safely on the footpath when the pedestrian light is RED keeps you protected from moving traffic.',
      },
      {
        label: '🏃 Run quickly across the road between the car and the bus',
        isSafe: false,
        explanation: 'Crossing on RED is unsafe because drivers have a green light and may not be able to stop in time. Always wait calmly!',
      },
    ],
    skill: 'Traffic Signal Recognition',
  },
  {
    id: 'unexpected-car',
    title: 'Green Light, But a Car Is Still Approaching!',
    badge: 'Stop, Look & Listen',
    emoji: '🚗',
    situation:
      'The pedestrian signal just turned GREEN — but you look left and notice a red car is still rolling fast toward the zebra crossing!',
    hint: 'A green light does NOT guarantee every driver has stopped. Always check that traffic actually comes to a full stop first!',
    options: [
      {
        label: '👀 Wait on the footpath until the red car completely stops, then cross safely',
        isSafe: true,
        explanation: 'Brilliant safety thinking! A green light never replaces looking both ways — waiting until cars fully stop saves lives.',
      },
      {
        label: '🚶 Step onto the road immediately because my pedestrian light is green',
        isSafe: false,
        explanation: 'Careful! Even when your light is green, a distracted driver might still be moving. Always Stop, Look, and Listen first!',
      },
    ],
    skill: 'Pedestrian Safety Awareness',
  },
  {
    id: 'outside-zebra',
    title: 'Crossing Outside the Zebra Crossing',
    badge: 'Safe Crossing Behaviour',
    emoji: '🦓',
    situation:
      'You want to reach the bus stop quickly, and you are standing 10 steps away from the white zebra crossing stripes.',
    hint: 'Drivers expect pedestrians on the white zebra crossing where signals and stop lines protect you.',
    options: [
      {
        label: '🦓 Walk along the footpath to the Zebra Crossing first, then wait for GREEN',
        isSafe: true,
        explanation: 'Great decision! Zebra crossings have signals, signs, and stop lines so drivers clearly see you.',
      },
      {
        label: '↗️ Cut straight across the middle of the road to save a few seconds',
        isSafe: false,
        explanation: 'Crossing outside the zebra stripes is unsafe because drivers do not expect people stepping out mid-road. Take the extra few steps!',
      },
    ],
    skill: 'Safe Crossing Behaviour',
  },
  {
    id: 'green-stopped',
    title: 'Green Pedestrian Signal & All Vehicles Stopped',
    badge: 'Confident Decision-Making',
    emoji: '🟢',
    situation:
      'The pedestrian signal is GREEN, the vehicle signal is RED, and every car and bus is completely stopped behind the white stop lines.',
    hint: 'Look left, look right, look left again — when everything is stopped and green, walk steadily across the zebra stripes!',
    options: [
      {
        label: '✅ Look both ways, walk steadily along the zebra crossing, and reach the bus stop footpath',
        isSafe: true,
        explanation: '🎉 Perfect!! You stopped, looked, listened, confirmed all vehicles stopped, and crossed safely on the zebra stripes!',
      },
      {
        label: '📱 Look down at the ground without checking the road and jog across',
        isSafe: false,
        explanation: 'Keep your eyes and ears alert while crossing — walking steadily and staying aware is always safest!',
      },
    ],
    skill: 'Decision-Making',
  },
];

interface RoadSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMissionComplete: (summary: { correctCount: number; mistakes: string[] }) => void;
  speakCue: (text: string) => void;
  externalMistakes: string[];
}

export default function RoadSafetyModal({
  isOpen,
  onClose,
  onMissionComplete,
  speakCue,
  externalMistakes,
}: RoadSafetyModalProps) {
  const [idx, setIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<string>(
    'Let us practise safe road-crossing decisions together — Stop, Look, and Listen!'
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIdx(0);
    setShowHint(false);
    setCorrectCount(0);
    setMistakes(externalMistakes);
    setFinished(false);
    setFeedback(
      'Scenario 1 of 4: Read the situation calmly and choose the safest crossing decision.'
    );
  }, [isOpen, externalMistakes]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scenario = ROAD_SAFETY_SCENARIOS[idx];

  const handleChoose = (opt: SafetyScenario['options'][number]) => {
    setFeedback(opt.explanation);
    speakCue(opt.explanation);

    if (opt.isSafe) {
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      setShowHint(false);

      if (idx + 1 < ROAD_SAFETY_SCENARIOS.length) {
        setTimeout(() => {
          setIdx((i) => i + 1);
        }, 700);
      } else {
        setFinished(true);
        onMissionComplete({ correctCount: nextCorrect, mistakes });
      }
    } else {
      setMistakes((prev) =>
        prev.includes(opt.explanation) ? prev : [...prev, `${scenario.title}: ${opt.explanation}`]
      );
    }
  };

  return (
    <MissionModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Cross the Road Safely Interactive Mission"
      icon={<span className="text-lg">🚦</span>}
      title="Cross the Road Safely · Pedestrian Mission"
      subtitle={
        finished
          ? 'Mission Complete · Safe Crossing Mastered'
          : `Decision ${idx + 1} of ${ROAD_SAFETY_SCENARIOS.length} · No Time Limit`
      }
      miloFeedback={feedback}
      hintText={scenario.hint}
      showHint={showHint}
      onToggleHint={!finished ? () => setShowHint((h) => !h) : undefined}
      onSpeakFeedback={() => speakCue(feedback)}
    >

          {!finished ? (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-sage/40 border border-border space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{scenario.emoji}</span>
                  <h3 className="text-base font-extrabold text-text">{scenario.title}</h3>
                  <span className="badge badge-teal text-[10px]">{scenario.badge}</span>
                </div>
                <p className="text-sm text-text-light leading-relaxed">{scenario.situation}</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {scenario.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleChoose(opt)}
                    className="p-4 rounded-2xl border-2 border-border hover:border-emerald-500 bg-card text-left text-sm font-bold text-text cursor-pointer transition-all active:scale-99"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300">
                  <p className="text-xs font-bold text-emerald-800">Status</p>
                  <p className="text-xl font-black text-emerald-950">Completed ✅</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300">
                  <p className="text-xs font-bold text-amber-900">Safe Decisions</p>
                  <p className="text-xl font-black text-amber-950">
                    {correctCount}/{ROAD_SAFETY_SCENARIOS.length} ⭐
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 col-span-2 sm:col-span-1">
                  <p className="text-xs font-bold text-purple-800">Reward Earned</p>
                  <p className="text-xl font-black text-purple-950">+75 XP 🏆</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sage/40 border border-border/60 space-y-2.5 text-xs">
                <p className="font-extrabold text-text flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Skills Practised &amp; Outcomes Tracked</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Traffic Signal Recognition',
                    'Pedestrian Safety Awareness',
                    'Stop, Look & Listen',
                    'Decision-Making',
                    'Safe Zebra Crossing',
                  ].map((s) => (
                    <span key={s} className="badge badge-teal">
                      ✓ {s}
                    </span>
                  ))}
                </div>

                {mistakes.length > 0 ? (
                  <div className="pt-2 space-y-1.5">
                    <p className="font-extrabold text-amber-900 flex items-center gap-1">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Helpful Safety Reminders from Your Practice:</span>
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-text-light">
                      {mistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-emerald-800 font-bold flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Zero unsafe crossing attempts — outstanding road awareness!</span>
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdx(0);
                    setCorrectCount(0);
                    setFinished(false);
                    setFeedback('Let us practise again — take your time!');
                  }}
                  className="btn btn-outline btn-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Practise Again</span>
                </button>
                <button type="button" onClick={onClose} className="btn btn-primary btn-sm">
                  <span>Back to 3D Town 🏙️</span>
                </button>
              </div>
            </div>
          )}
    </MissionModalShell>
  );
}
