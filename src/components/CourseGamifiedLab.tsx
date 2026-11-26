import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Zap,
  Trophy,
  ShieldCheck,
  Palette,
  Calculator,
  BookOpen,
  FlaskConical,
  Heart,
  Star,
} from 'lucide-react';
import { playEarcon } from '../context/VoiceNavigationContext';
import { useProgress } from '../hooks/useProgress';

interface CourseGamifiedLabProps {
  courseId: string;
  lessonId?: string;
  lessonTitle: string;
  targetQuizUrl: string;
  onComplete?: () => void;
}

function getInitialStation(lessonId?: string): 1 | 2 | 3 {
  if (!lessonId) return 1;
  if (['math-2', 'eng-3', 'sci-3', 'digi-2', 'life-2', 'art-2'].includes(lessonId)) return 2;
  if (['math-3', 'math-4', 'eng-4', 'sci-4', 'digi-3', 'life-3', 'life-4', 'art-3'].includes(lessonId)) return 3;
  return 1;
}

const COURSE_META: Record<
  string,
  {
    labTitle: string;
    subtitle: string;
    badge: string;
    gradient: string;
    stations: [string, string, string];
    icon: typeof Sparkles;
  }
> = {
  'math-foundations': {
    labTitle: 'Apple & Pizza Math Lab',
    subtitle: 'Drop +1 apples into your basket, share pizza slices to subtract, and grow flower pots to multiply!',
    badge: 'Math Mission',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 50%, #4c1d95 100%)',
    stations: ['🍎 Apple Addition', '🍕 Pizza Sharing (−)', '🌻 Flower Groups (×)'],
    icon: Calculator,
  },
  'english-communication': {
    labTitle: 'Word Craft Interactive Studio',
    subtitle: 'Crack mystery words, snap sentences together, and build a super paragraph!',
    badge: 'English Mission',
    gradient: 'linear-gradient(135deg, #3b0764 0%, #6b21a8 50%, #4c1d95 100%)',
    stations: ['Word Detective', 'Sentence Snap', 'Paragraph Blueprint'],
    icon: BookOpen,
  },
  'science-world': {
    labTitle: 'Matter & Energy Discovery Lab',
    subtitle: 'Shift states of matter, power an eco-city, and sort planet-saving items!',
    badge: 'Science Mission',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #1e1b4b 100%)',
    stations: ['Heat Shifter', 'Eco Switchboard', 'Planet Sorter'],
    icon: FlaskConical,
  },
  'digital-literacy': {
    labTitle: 'Cyber Shield Academy',
    subtitle: 'Master computer parts, block tricky scams, and forge an unbreakable password!',
    badge: 'Tech Mission',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 50%, #312e81 100%)',
    stations: ['Hardware Match', 'Scam Shield', 'Password Forge'],
    icon: ShieldCheck,
  },
  'life-skills': {
    labTitle: 'Daily Hero HQ',
    subtitle: 'Plan a calm routine, master a ₹500 budget, and practice kind communication!',
    badge: 'Life Skills Mission',
    gradient: 'linear-gradient(135deg, #451a03 0%, #9a3412 50%, #581c87 100%)',
    stations: ['Routine Builder', 'Smart Budget', 'Empathy Coach'],
    icon: Heart,
  },
  'creative-arts': {
    labTitle: 'Color & Story Canvas Lab',
    subtitle: 'Mix magical colors, match mood palettes, and snap a 3-panel comic story!',
    badge: 'Creative Mission',
    gradient: 'linear-gradient(135deg, #581c87 0%, #9d174d 50%, #312e81 100%)',
    stations: ['Color Alchemy', 'Mood Palettes', '3-Panel Story'],
    icon: Palette,
  },
};

export default function CourseGamifiedLab({
  courseId,
  lessonId,
  lessonTitle,
  targetQuizUrl,
  onComplete,
}: CourseGamifiedLabProps) {
  const navigate = useNavigate();
  const { awardXp } = useProgress();
  const baseMeta = COURSE_META[courseId] || COURSE_META['math-foundations'];
  const meta =
    lessonId === 'math-4'
      ? {
          ...baseMeta,
          stations: [baseMeta.stations[0], baseMeta.stations[1], '🍕 Fair-Share Division (÷)'] as [string, string, string],
        }
      : baseMeta;
  const HeaderIcon = meta.icon;

  const [activeStation, setActiveStation] = useState<1 | 2 | 3>(() => getInitialStation(lessonId));
  const [done1, setDone1] = useState(false);
  const [done2, setDone2] = useState(false);
  const [done3, setDone3] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'good' | 'try'; text: string } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const xp = (done1 ? 50 : 0) + (done2 ? 50 : 0) + (done3 ? 50 : 0);
  const allCompleted = done1 && done2 && done3;

  // Reset state if course or lesson changes
  useEffect(() => {
    setActiveStation(getInitialStation(lessonId));
    setDone1(false);
    setDone2(false);
    setDone3(false);
    setFeedback(null);
    setCountdown(null);
  }, [courseId, lessonId]);

  // Auto-countdown to Adaptive MCQ Quiz when all 3 stations complete
  useEffect(() => {
    if (allCompleted) {
      onComplete?.();
      setCountdown(5);
      timerRef.current = window.setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            navigate(targetQuizUrl);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [allCompleted, navigate, targetQuizUrl, onComplete]);

  const celebrate = (station: 1 | 2 | 3, message: string) => {
    playEarcon('recognized');
    setFeedback({ type: 'good', text: message });
    if (station === 1) {
      if (!done1) awardXp(50);
      setDone1(true);
      setTimeout(() => {
        setFeedback(null);
        setActiveStation(2);
      }, 1000);
    } else if (station === 2) {
      if (!done2) awardXp(50);
      setDone2(true);
      setTimeout(() => {
        setFeedback(null);
        setActiveStation(3);
      }, 1000);
    } else {
      if (!done3) awardXp(50);
      setDone3(true);
    }
  };

  const gentleRetry = (message: string) => {
    playEarcon('error');
    setFeedback({ type: 'try', text: message });
  };

  // =========================================================================
  // COURSE 1: MATH STATES (Apple Addition, Cookie Subtraction, Flower Groups)
  // =========================================================================
  const [addRoundIdx, setAddRoundIdx] = useState(0);
  const addRounds = [
    { item: 'Apple', plural: 'Apples', emoji: '🍎', start: 3, target: 5, story: 'Your basket starts with 3 apples. Tap +1 to add apples until you have 5!' },
    { item: 'Strawberry', plural: 'Strawberries', emoji: '🍓', start: 4, target: 7, story: 'Picnic time! You have 4 strawberries. Add more until you reach 7!' },
  ];
  const [addedCount, setAddedCount] = useState(0);
  const [basketBouncing, setBasketBouncing] = useState(false);
  const [dropBurst, setDropBurst] = useState<{ id: number; text: string } | null>(null);
  const [lastDropBatch, setLastDropBatch] = useState(1);

  const triggerBasketCatch = (batch: number, emoji: string) => {
    setLastDropBatch(batch);
    setBasketBouncing(false);
    requestAnimationFrame(() => setBasketBouncing(true));
    setTimeout(() => setBasketBouncing(false), 450);
    setDropBurst({ id: Date.now(), text: `+${batch} ${emoji} Dropped In!` });
  };

  const [subRoundIdx, setSubRoundIdx] = useState(0);
  const subRounds = [
    {
      item: 'Cheese Pizza',
      plural: 'Slices',
      emoji: '🍕',
      start: 6,
      target: 4,
      story: 'A fresh pizza has 6 hot slices! Share slices (−1 🍕) with your buddy until 4 slices are left!',
    },
    {
      item: 'Party Pizza',
      plural: 'Slices',
      emoji: '🍕',
      start: 8,
      target: 5,
      story: 'Pizza party! There are 8 slices on the board. Share slices (−1 🍕) until 5 slices remain!',
    },
  ];
  const [removedCount, setRemovedCount] = useState(0);
  const [eatingSliceIdx, setEatingSliceIdx] = useState<number | null>(null);
  const [friendChomping, setFriendChomping] = useState(false);
  const [eatBurst, setEatBurst] = useState<{ id: number; text: string } | null>(null);

  const handleEatSlice = (remainingNow: number) => {
    if (remainingNow <= 0 || eatingSliceIdx !== null) return;
    playEarcon('listening');
    const sliceToEat = remainingNow - 1;
    setEatingSliceIdx(sliceToEat);
    setFriendChomping(true);
    setEatBurst({ id: Date.now(), text: '−1 🍕 Yum!' });
    setFeedback(null);

    setTimeout(() => {
      setRemovedCount((c) => c + 1);
      setEatingSliceIdx(null);
    }, 480);

    setTimeout(() => {
      setFriendChomping(false);
    }, 520);
  };

  const [flowerPots, setFlowerPots] = useState(0);
  const targetPots = 3; // 3 pots × 2 sunflowers = 6 sunflowers
  const [divPlate1, setDivPlate1] = useState(0);
  const [divPlate2, setDivPlate2] = useState(0);
  const divTotalSlices = 8; // 8 ÷ 2 = 4 per plate

  // =========================================================================
  // COURSE 2: ENGLISH STATES
  // =========================================================================
  const [engClueIdx, setEngClueIdx] = useState(0);
  const engClues = [
    {
      sentence: 'The ENORMOUS whale leaped out of the ocean!',
      word: 'ENORMOUS',
      options: ['Tiny 🐜', 'Huge & Giant 🐋', 'Sleepy 😴'],
      answer: 1,
    },
    {
      sentence: 'Even when the puzzle was tricky, Maya chose to PERSEVERE.',
      word: 'PERSEVERE',
      options: ['Keep trying bravely 💪', 'Give up fast 🏃', 'Hide the puzzle 📦'],
      answer: 0,
    },
  ];
  const [engSentence, setEngSentence] = useState<string[]>([]);
  const engTargetSentence = ['The brave explorer', 'discovered', 'a glowing island!'];
  const engPool = ['a glowing island!', 'The brave explorer', 'discovered'];

  const [engPara, setEngPara] = useState<string[]>([]);
  const engTargetPara = ['1. Topic Hook', '2. Supporting Detail', '3. Strong Wrap-Up'];
  const engParaPool = ['3. Strong Wrap-Up', '1. Topic Hook', '2. Supporting Detail'];

  // =========================================================================
  // COURSE 3: SCIENCE (sci-2..4) STATES
  // =========================================================================
  const [sciTemp, setSciTemp] = useState(25);
  const [sciVisited, setSciVisited] = useState<{ solid: boolean; liquid: boolean; gas: boolean }>({
    solid: false,
    liquid: true,
    gas: false,
  });
  const [sciSwitches, setSciSwitches] = useState<{ solar: boolean; wind: boolean; hydro: boolean }>({
    solar: false,
    wind: false,
    hydro: false,
  });
  const [sciSortIdx, setSciSortIdx] = useState(0);
  const sciSortItems = [
    { item: 'Plastic Water Bottle 🧴', bin: 'Recycle ♻️' },
    { item: 'Banana Peel 🍌', bin: 'Compost 🌱' },
    { item: 'Glass Mason Jar 🫙', bin: 'Reuse 🔁' },
  ];

  // =========================================================================
  // COURSE 4: DIGITAL LITERACY STATES
  // =========================================================================
  const [digiPartIdx, setDigiPartIdx] = useState(0);
  const digiParts = [
    { clue: 'The "Brain" that processes every command!', answer: 'CPU 🧠' },
    { clue: 'Shows pictures, videos, and your work!', answer: 'Monitor 🖥️' },
    { clue: 'Lets you type words and shortcuts!', answer: 'Keyboard ⌨️' },
  ];
  const [digiScamIdx, setDigiScamIdx] = useState(0);
  const digiScams = [
    { msg: '"FREE ₹1,00,000! Click NOW and type your password!"', isSafe: false },
    { msg: '"Your Beyond Limits math lesson is saved."', isSafe: true },
    { msg: '"Stranger sent a secret file: prize_hack.exe"', isSafe: false },
  ];
  const [digiPass, setDigiPass] = useState({ len: false, upper: false, num: false, sym: false });

  // =========================================================================
  // COURSE 5: LIFE SKILLS STATES
  // =========================================================================
  const [lifeRoutine, setLifeRoutine] = useState<string[]>([]);
  const lifeTargetRoutine = ['🌅 Morning Prep', '🎯 20-Min Focus', '🌿 Sensory Break', '🌙 Rest & Recharge'];
  const lifeRoutinePool = ['🌿 Sensory Break', '🌅 Morning Prep', '🌙 Rest & Recharge', '🎯 20-Min Focus'];

  const [lifeCart, setLifeCart] = useState<string[]>([]);
  const lifeItems = [
    { id: 'groceries', label: 'Fresh Groceries 🥗', price: 200, need: true },
    { id: 'notebook', label: 'Study Notebook 📓', price: 150, need: true },
    { id: 'toy', label: 'Luxury Gold Fidget 💎', price: 450, need: false },
  ];
  const lifeSpent = lifeCart.reduce((acc, id) => acc + (lifeItems.find((i) => i.id === id)?.price || 0), 0);
  const lifeLeft = 500 - lifeSpent;

  const [lifeCommIdx, setLifeCommIdx] = useState(0);
  const lifeCommScenarios = [
    {
      situation: 'A loud room is making it hard for you to focus.',
      options: [
        'Say calmly: "I need a 5-minute quiet break to recharge." 🌿',
        'Suffer silently until you feel overwhelmed 😣',
      ],
      answer: 0,
    },
    {
      situation: 'You didn’t understand step 2 of a class project.',
      options: [
        'Close the book and never ask 📕',
        'Ask clearly: "Could you show me step 2 one more time?" 🙋',
      ],
      answer: 1,
    },
  ];

  // =========================================================================
  // COURSE 6: CREATIVE ARTS STATES
  // =========================================================================
  const [artMixIdx, setArtMixIdx] = useState(0);
  const [artSelected, setArtSelected] = useState<string[]>([]);
  const artRecipes = [
    { target: 'Orange 🟠', need: ['red', 'yellow'], hex: '#f97316' },
    { target: 'Green 🟢', need: ['blue', 'yellow'], hex: '#22c55e' },
    { target: 'Purple 🟣', need: ['red', 'blue'], hex: '#a855f7' },
  ];
  const [artMoodIdx, setArtMoodIdx] = useState(0);
  const artMoods = [
    { mood: 'Calm Ocean Breeze 🌊', answer: 'Blue & Teal' },
    { mood: 'Joyful Warm Sunrise ☀️', answer: 'Gold & Coral' },
  ];
  const [artStory, setArtStory] = useState<string[]>([]);
  const artTargetStory = ['1. Beginning: Meet the Hero 🌟', '2. Spark: Big Discovery ⚡', '3. Ending: Happy Celebration 🎉'];
  const artStoryPool = ['3. Ending: Happy Celebration 🎉', '1. Beginning: Meet the Hero 🌟', '2. Spark: Big Discovery ⚡'];

  // =========================================================================
  // RENDER STATION CONTENT
  // =========================================================================
  const renderStationBody = () => {
    // ---------------- MATH ----------------
    if (courseId === 'math-foundations') {
      // MISSION 1: APPLE ORCHARD ADDITION (+1 visually spawns real apples + live number line!)
      if (activeStation === 1) {
        const cur = addRounds[addRoundIdx];
        const total = cur.start + addedCount;
        const maxLine = cur.target + 2;

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-text">
                  Mission 1: {cur.item} Orchard Addition ({addRoundIdx + 1}/{addRounds.length})
                </h3>
                <p className="text-xs text-text-light">{cur.story}</p>
              </div>
              <span className="badge badge-amber text-xs font-black">
                Goal: {cur.target} {cur.emoji}
              </span>
            </div>

            {/* Live Visual Basket + Live Equation */}
            <div className="p-5 rounded-2xl border-2 border-purple-400/40 bg-purple-950/90 text-white space-y-4">
              {/* Live Equation Banner */}
              <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-xl sm:text-3xl font-black">
                <span className="px-3 py-1 rounded-xl bg-white/15 border border-white/20">
                  {cur.start} {cur.emoji}
                </span>
                <span className="text-amber-300">+</span>
                <span className="px-3 py-1 rounded-xl bg-emerald-500/30 border border-emerald-400/50 text-emerald-200">
                  {addedCount} Added
                </span>
                <span className="text-amber-300">=</span>
                <span
                  className={`px-4 py-1 rounded-xl border-2 transition-all ${
                    total === cur.target
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-purple-700 text-white border-purple-400'
                  }`}
                >
                  {total} {cur.emoji}
                </span>
              </div>

              {/* Animated Woven Fruit Basket */}
              <div className="relative pt-8 pb-1 flex flex-col items-center">
                {/* Floating +1 / +2 burst animation */}
                {dropBurst && (
                  <div
                    key={dropBurst.id}
                    className="absolute top-0 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black shadow-lg pointer-events-none z-20 animate-float-burst"
                  >
                    {dropBurst.text}
                  </div>
                )}

                {/* Curved Basket Handle */}
                <div className="w-36 h-7 rounded-t-full border-t-4 border-x-4 border-amber-400/80 -mb-2 pointer-events-none" />

                {/* Woven Basket Rim & Body (bounces whenever fruit drops in!) */}
                <div
                  className={`w-full max-w-lg rounded-t-2xl rounded-b-[2.25rem] border-2 border-amber-400/75 shadow-xl overflow-visible relative ${
                    basketBouncing ? 'animate-basket-catch' : ''
                  }`}
                  style={{
                    background:
                      'repeating-linear-gradient(135deg, rgba(180, 83, 9, 0.45) 0px, rgba(180, 83, 9, 0.45) 10px, rgba(120, 53, 15, 0.55) 10px, rgba(120, 53, 15, 0.55) 20px)',
                  }}
                  aria-label={`Basket currently has ${total} ${cur.plural}`}
                >
                  {/* Basket Rim Strip */}
                  <div className="h-3 w-full bg-amber-500/80 border-b border-amber-300/60 rounded-t-xl" />

                  {/* Fruits inside the Basket */}
                  <div className="p-4 min-h-[86px] flex items-center justify-center gap-2.5 flex-wrap">
                    {/* Starting items */}
                    {Array.from({ length: cur.start }).map((_, i) => (
                      <span
                        key={`start-${i}`}
                        className="w-11 h-11 rounded-2xl bg-black/35 border border-amber-200/35 flex items-center justify-center text-2xl shadow-sm"
                        title={`Starting ${cur.item} ${i + 1}`}
                      >
                        {cur.emoji}
                      </span>
                    ))}
                    {/* Newly added items dropping right into the basket! */}
                    {Array.from({ length: addedCount }).map((_, i) => {
                      const isSecondInPair = lastDropBatch === 2 && i === addedCount - 1;
                      return (
                        <span
                          key={`added-${addRoundIdx}-${i}`}
                          style={isSecondInPair ? { animationDelay: '130ms' } : undefined}
                          className="w-11 h-11 rounded-2xl bg-emerald-500/40 border-2 border-emerald-300 flex items-center justify-center text-2xl shadow-lg animate-drop-into-basket relative"
                          title={`Added ${cur.item} +${i + 1}`}
                        >
                          {cur.emoji}
                          <span className="absolute -top-2 -right-2 px-1.5 py-0.2 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black shadow-xs">
                            +1
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Interactive Hop-Along Number Line */}
              <div className="space-y-1">
                <p className="text-[11px] text-purple-200 font-bold text-center uppercase tracking-wider">
                  Hop-Along Number Line (Watch +1 jump forward!)
                </p>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {Array.from({ length: maxLine }, (_, idx) => idx + 1).map((n) => {
                    const isStart = n === cur.start;
                    const isCurrent = n === total;
                    const isPassed = n > cur.start && n < total;
                    const isGoal = n === cur.target;
                    return (
                      <div
                        key={n}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black border-2 transition-all ${
                          isCurrent
                            ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-md'
                            : isPassed
                            ? 'bg-emerald-500/40 text-emerald-100 border-emerald-400'
                            : isStart
                            ? 'bg-purple-600 text-white border-purple-300'
                            : isGoal
                            ? 'bg-white/10 text-amber-300 border-dashed border-amber-300'
                            : 'bg-white/5 text-purple-300 border-white/10'
                        }`}
                      >
                        {n}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tactile Action Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => {
                  if (total < maxLine) {
                    playEarcon('listening');
                    setAddedCount((c) => c + 1);
                    triggerBasketCatch(1, cur.emoji);
                    setFeedback(null);
                  }
                }}
                className="btn btn-primary py-3 text-sm font-black"
              >
                +1 {cur.emoji} Add
              </button>
              <button
                onClick={() => {
                  if (total + 2 <= maxLine) {
                    playEarcon('listening');
                    setAddedCount((c) => c + 2);
                    triggerBasketCatch(2, cur.emoji);
                    setFeedback(null);
                  }
                }}
                className="btn btn-secondary py-3 text-sm font-black"
              >
                +2 {cur.emoji} Pair
              </button>
              <button
                onClick={() => {
                  if (addedCount > 0) {
                    playEarcon('listening');
                    setAddedCount((c) => c - 1);
                    setFeedback(null);
                  }
                }}
                disabled={addedCount === 0}
                className="btn btn-outline py-3 text-sm font-bold"
              >
                −1 Put Back
              </button>
              <button
                onClick={() => {
                  if (total === cur.target) {
                    if (addRoundIdx < addRounds.length - 1) {
                      playEarcon('recognized');
                      setFeedback({
                        type: 'good',
                        text: `Awesome, Champ! ${cur.start} + ${addedCount} = ${cur.target} ${cur.emoji}! Next basket!`,
                      });
                      setAddRoundIdx((i) => i + 1);
                      setAddedCount(0);
                    } else {
                      celebrate(1, `Addition Master, Champ! ${cur.start} + ${addedCount} = ${cur.target} ${cur.emoji}! +50 XP 🎉`);
                    }
                  } else if (total < cur.target) {
                    gentleRetry(`You have ${total} ${cur.emoji}. Tap +1 ${cur.emoji} ${cur.target - total} more time(s) to reach ${cur.target}!`);
                  } else {
                    gentleRetry(`Oops, ${total} is a bit too many! Tap "−1 Put Back" to reach ${cur.target}, Champ!`);
                  }
                }}
                className="btn bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-sm font-black shadow-md"
              >
                Check Basket ✅
              </button>
            </div>
          </div>
        );
      }

      // MISSION 2: PIZZA SHARING SUBTRACTION (Animated slice flies to buddy + shows how many left!)
      if (activeStation === 2) {
        const cur = subRounds[subRoundIdx];
        const remaining = cur.start - removedCount;

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-text">
                  Mission 2: {cur.item} Sharing ({subRoundIdx + 1}/{subRounds.length})
                </h3>
                <p className="text-xs text-text-light">{cur.story}</p>
              </div>
              <span className="badge badge-amber text-xs font-black">
                Goal: {cur.target} Slices Left 🍕
              </span>
            </div>

            <div className="p-5 rounded-2xl border-2 border-purple-400/40 bg-purple-950/90 text-white space-y-5">
              {/* Live Subtraction Equation */}
              <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-xl sm:text-3xl font-black">
                <span className="px-3 py-1 rounded-xl bg-white/15 border border-white/20">
                  {cur.start} 🍕
                </span>
                <span className="text-rose-300">−</span>
                <span className="px-3 py-1 rounded-xl bg-rose-500/30 border border-rose-400/50 text-rose-200">
                  {removedCount} Eaten
                </span>
                <span className="text-amber-300">=</span>
                <span
                  className={`px-4 py-1 rounded-xl border-2 transition-all ${
                    remaining === cur.target
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-purple-700 text-white border-purple-400'
                  }`}
                >
                  {remaining} Left
                </span>
              </div>

              {/* Wooden Pizza Board + Animated Pizza Buddy Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center">
                {/* Pizza Board (3 cols) */}
                <div
                  className="sm:col-span-3 p-4 rounded-3xl border-4 border-amber-600/80 shadow-xl flex flex-col items-center gap-3 relative"
                  style={{
                    background:
                      'radial-gradient(circle at center, rgba(180, 83, 9, 0.55) 0%, rgba(120, 53, 15, 0.72) 100%)',
                  }}
                  aria-label={`Pizza board currently has ${remaining} slices left out of ${cur.start}`}
                >
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-200">
                    🪵 Pizza Board ({remaining} of {cur.start} Left)
                  </span>

                  <div className="grid grid-cols-4 gap-2.5 justify-items-center">
                    {Array.from({ length: cur.start }).map((_, i) => {
                      const isEaten = i >= remaining;
                      const isFlyingOut = eatingSliceIdx === i;
                      return (
                        <div
                          key={i}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 relative transition-all ${
                            isEaten
                              ? 'bg-black/25 border-dashed border-amber-200/25 opacity-45'
                              : 'bg-amber-400/25 border-amber-300/70 shadow-md'
                          }`}
                        >
                          {isEaten ? (
                            <span className="text-xs font-black text-amber-200/70">Gone</span>
                          ) : (
                            <span className={isFlyingOut ? 'animate-slice-fly inline-block' : 'inline-block'}>
                              🍕
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Pizza Buddy Eating / Sharing Station (2 cols) */}
                <div className="sm:col-span-2 p-4 rounded-3xl bg-black/30 border border-white/15 flex flex-col items-center justify-center gap-2 relative min-h-[155px]">
                  {eatBurst && (
                    <div
                      key={eatBurst.id}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-rose-400 text-slate-950 text-xs font-black shadow-lg pointer-events-none z-20 animate-float-burst"
                    >
                      {eatBurst.text}
                    </div>
                  )}
                  <div
                    className={`w-16 h-16 rounded-full bg-amber-400/20 border-2 border-amber-300/70 flex items-center justify-center text-4xl shadow-inner ${
                      friendChomping ? 'animate-friend-chomp' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {friendChomping ? '😋' : removedCount > 0 ? '😄' : '🙂'}
                  </div>
                  <p className="text-xs font-extrabold text-amber-200">
                    {friendChomping
                      ? 'Chomp! Delicious! 😋'
                      : removedCount === 0
                      ? 'Pizza Buddy is ready!'
                      : `Shared ${removedCount} slice${removedCount > 1 ? 's' : ''}!`}
                  </p>
                  {/* Buddy's plate showing shared slices */}
                  <div className="flex items-center justify-center gap-1 flex-wrap min-h-[24px] px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                    {removedCount === 0 ? (
                      <span className="text-[10px] text-purple-200">Empty plate 🍽️</span>
                    ) : (
                      Array.from({ length: removedCount }).map((_, idx) => (
                        <span key={idx} className="text-sm animate-fade-in">
                          🍕
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => handleEatSlice(remaining)}
                disabled={remaining === 0 || eatingSliceIdx !== null}
                className="btn btn-primary py-3 text-sm font-black"
              >
                −1 Eat / Share Slice 🍕
              </button>
              <button
                onClick={() => {
                  if (removedCount > 0 && eatingSliceIdx === null) {
                    playEarcon('listening');
                    setRemovedCount((c) => c - 1);
                    setFeedback(null);
                  }
                }}
                disabled={removedCount === 0 || eatingSliceIdx !== null}
                className="btn btn-outline py-3 text-sm font-bold"
              >
                +1 Put Slice Back
              </button>
              <button
                onClick={() => {
                  if (remaining === cur.target) {
                    if (subRoundIdx < subRounds.length - 1) {
                      playEarcon('recognized');
                      setFeedback({
                        type: 'good',
                        text: `Yum, Champ! ${cur.start} − ${removedCount} = ${cur.target} slices left! Next pizza!`,
                      });
                      setSubRoundIdx((i) => i + 1);
                      setRemovedCount(0);
                    } else {
                      celebrate(2, `Pizza Subtraction Pro! ${cur.start} − ${removedCount} = ${cur.target} left! +50 XP ⚡`);
                    }
                  } else if (remaining > cur.target) {
                    gentleRetry(`There are ${remaining} slices left. Share ${remaining - cur.target} more slice(s) to leave ${cur.target}!`);
                  } else {
                    gentleRetry(`Oops, only ${remaining} left! Tap "+1 Put Slice Back" so ${cur.target} remain, Champ!`);
                  }
                }}
                className="btn bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-sm font-black shadow-md"
              >
                Check Leftovers ✅
              </button>
            </div>
          </div>
        );
      }

      // MISSION 3 (math-4): FAIR-SHARE PIZZA DIVISION (8 ÷ 2 = 4 per plate!)
      if (lessonId === 'math-4') {
        const slicesLeftToDeal = divTotalSlices - (divPlate1 + divPlate2);
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-text">Mission 3: Fair-Share Pizza Division (8 ÷ 2) 🍕</h3>
                <p className="text-xs text-text-light">
                  Share all <strong>8 pizza slices</strong> equally between <strong>2 friends</strong> so each plate has the same amount!
                </p>
              </div>
              <span className="badge badge-amber text-xs font-black">
                Left to Deal: {slicesLeftToDeal} 🍕
              </span>
            </div>

            <div className="p-5 rounded-2xl border-2 border-purple-400/40 bg-purple-950/90 text-white space-y-4 text-center">
              <div className="text-2xl sm:text-3xl font-black text-amber-300">
                8 🍕 ÷ 2 Plates ={' '}
                <span className="text-white">
                  {divPlate1 === 4 && divPlate2 === 4 ? '4 Each! 🎉' : `${divPlate1} & ${divPlate2}`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Friend 1 Plate 🍽️', count: divPlate1, add: () => setDivPlate1((c) => c + 1) },
                  { label: 'Friend 2 Plate 🍽️', count: divPlate2, add: () => setDivPlate2((c) => c + 1) },
                ].map((plate, idx) => (
                  <div
                    key={plate.label}
                    className="p-4 rounded-2xl bg-black/30 border-2 border-amber-300/50 space-y-3"
                  >
                    <p className="text-xs font-black text-amber-200 uppercase">
                      {plate.label} ({plate.count} slices)
                    </p>
                    <div className="min-h-[48px] flex items-center justify-center gap-1.5 flex-wrap">
                      {plate.count === 0 ? (
                        <span className="text-xs text-purple-200">Empty plate</span>
                      ) : (
                        Array.from({ length: plate.count }).map((_, i) => (
                          <span key={i} className="text-2xl animate-drop-into-basket inline-block">
                            🍕
                          </span>
                        ))
                      )}
                    </div>
                    <button
                      disabled={slicesLeftToDeal <= 0}
                      onClick={() => {
                        if (slicesLeftToDeal > 0) {
                          playEarcon('listening');
                          plate.add();
                          setFeedback(null);
                          const nextP1 = idx === 0 ? divPlate1 + 1 : divPlate1;
                          const nextP2 = idx === 1 ? divPlate2 + 1 : divPlate2;
                          if (nextP1 + nextP2 === divTotalSlices) {
                            if (nextP1 === 4 && nextP2 === 4) {
                              celebrate(3, 'Fair Share! 8 ÷ 2 = 4 slices each! +50 XP 🏆');
                            } else {
                              gentleRetry(`Plate 1 has ${nextP1} and Plate 2 has ${nextP2}. Reset and share equally (4 each), Champ!`);
                            }
                          }
                        }
                      }}
                      className="btn btn-primary btn-sm w-full font-black"
                    >
                      + Serve 1 🍕 Here
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => {
                  setDivPlate1(0);
                  setDivPlate2(0);
                  setFeedback(null);
                }}
                className="btn btn-outline btn-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Plates
              </button>
            </div>
          </div>
        );
      }

      // MISSION 3: FLOWER POT MULTIPLICATION GARDEN (Equal Groups!)
      const totalFlowers = flowerPots * 2;
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-text">Mission 3: Sunflower Multiplication Garden 🌻</h3>
              <p className="text-xs text-text-light">
                Each flower pot holds <strong>2 sunflowers</strong>. Plant pots until you grow <strong>3 × 2 = 6 🌻</strong>!
              </p>
            </div>
            <span className="badge badge-amber text-xs font-black">Goal: 3 × 2 = 6 🌻</span>
          </div>

          <div className="p-5 rounded-2xl border-2 border-purple-400/40 bg-purple-950/90 text-white space-y-4 text-center">
            <div className="text-2xl sm:text-3xl font-black text-amber-300">
              {flowerPots} Pots × 2 🌻 = <span className="text-white">{totalFlowers} Sunflowers</span>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap min-h-[84px]">
              {flowerPots === 0 ? (
                <span className="text-xs text-purple-200">Tap &ldquo;+ Plant Pot of 2 🌻&rdquo; below to start growing!</span>
              ) : (
                Array.from({ length: flowerPots }).map((_, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 rounded-2xl bg-emerald-500/25 border-2 border-emerald-300 flex flex-col items-center gap-1 animate-fade-in"
                  >
                    <span className="text-2xl tracking-widest">🌻🌻</span>
                    <span className="text-[10px] font-black text-emerald-200 uppercase">Pot {i + 1} (+2)</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                if (flowerPots < 5) {
                  playEarcon('listening');
                  const next = flowerPots + 1;
                  setFlowerPots(next);
                  setFeedback(null);
                  if (next === targetPots) {
                    celebrate(3, '3 × 2 = 6 Sunflowers Grown! All Math Missions Complete! +50 XP 🏆');
                  }
                }
              }}
              className="btn btn-primary btn-lg font-black"
            >
              + Plant 1 Pot of 2 🌻
            </button>
            <button
              onClick={() => {
                setFlowerPots(0);
                setFeedback(null);
              }}
              className="btn btn-outline"
            >
              <RotateCcw className="w-4 h-4" /> Reset Garden
            </button>
          </div>
        </div>
      );
    }

    // ---------------- ENGLISH ----------------
    if (courseId === 'english-communication') {
      if (activeStation === 1) {
        const cur = engClues[engClueIdx];
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-text">Mission 1: Context Clue Detective ({engClueIdx + 1}/{engClues.length})</h3>
            <div className="p-5 rounded-2xl border-2 border-purple-400/50 bg-purple-950/90 text-white text-lg font-bold text-center">
              &ldquo;{cur.sentence}&rdquo;
            </div>
            <p className="text-xs font-bold text-text-light text-center">What does <span className="text-teal font-black">{cur.word}</span> mean here?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {cur.options.map((opt, idx) => (
                <button
                  key={opt}
                  onClick={() => {
                    if (idx === cur.answer) {
                      if (engClueIdx < engClues.length - 1) {
                        playEarcon('recognized');
                        setFeedback({ type: 'good', text: `Awesome detective work, Champ!` });
                        setEngClueIdx((i) => i + 1);
                      } else {
                        celebrate(1, 'Word Detective Badge Unlocked! +50 XP 📖');
                      }
                    } else {
                      gentleRetry('Look at the clues around the word and try again, Champ!');
                    }
                  }}
                  className="card card-interactive p-4 text-sm font-bold text-text hover:border-purple-500 cursor-pointer text-center"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      }

      if (activeStation === 2) {
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-text">Mission 2: Snap the Sentence Together!</h3>
                <p className="text-xs text-text-light">Tap the tiles in order: Subject → Action → Detail.</p>
              </div>
              <button onClick={() => setEngSentence([])} className="btn btn-outline btn-sm">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
            <div className="p-4 rounded-2xl border-2 border-dashed border-border bg-card min-h-[68px] flex items-center justify-center gap-2 flex-wrap">
              {engSentence.length === 0 ? (
                <span className="text-xs text-text-light">Tap the first tile below to start building...</span>
              ) : (
                engSentence.map((chunk) => (
                  <span key={chunk} className="px-3.5 py-2 rounded-xl bg-purple-700 text-white text-sm font-bold">
                    {chunk}
                  </span>
                ))
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {engPool.map((chunk) => {
                const used = engSentence.includes(chunk);
                return (
                  <button
                    key={chunk}
                    disabled={used}
                    onClick={() => {
                      const expected = engTargetSentence[engSentence.length];
                      if (chunk === expected) {
                        const next = [...engSentence, chunk];
                        setEngSentence(next);
                        playEarcon('listening');
                        if (next.length === engTargetSentence.length) {
                          celebrate(2, 'Crystal-Clear Sentence Built! +50 XP ✨');
                        }
                      } else {
                        gentleRetry('Start with WHO did it, then WHAT they did, Champ!');
                      }
                    }}
                    className={`btn font-bold ${used ? 'opacity-40 btn-secondary' : 'btn-primary'}`}
                  >
                    {chunk}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-text">Mission 3: Paragraph Blueprint</h3>
              <p className="text-xs text-text-light">Snap the 3 paragraph blocks in the right order (1 → 2 → 3).</p>
            </div>
            <button onClick={() => setEngPara([])} className="btn btn-outline btn-sm">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {engTargetPara.map((slot, idx) => (
              <div
                key={slot}
                className={`p-3.5 rounded-xl border-2 text-center text-xs font-bold ${
                  engPara[idx]
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : 'border-dashed border-border text-text-light'
                }`}
              >
                {engPara[idx] || `Slot ${idx + 1}`}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {engParaPool.map((block) => {
              const used = engPara.includes(block);
              return (
                <button
                  key={block}
                  disabled={used}
                  onClick={() => {
                    const expected = engTargetPara[engPara.length];
                    if (block === expected) {
                      const next = [...engPara, block];
                      setEngPara(next);
                      playEarcon('listening');
                      if (next.length === engTargetPara.length) {
                        celebrate(3, 'Paragraph Master! Ready for the Quiz! +50 XP 🏆');
                      }
                    } else {
                      gentleRetry('Follow the numbers: Hook first, then Detail, then Wrap-Up!');
                    }
                  }}
                  className={`btn font-bold ${used ? 'opacity-40 btn-secondary' : 'btn-primary'}`}
                >
                  {block}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // ---------------- SCIENCE (sci-2..4) ----------------
    if (courseId === 'science-world') {
      if (activeStation === 1) {
        const stateLabel = sciTemp <= 0 ? 'Solid Ice 🧊' : sciTemp >= 100 ? 'Gas Steam 💨' : 'Liquid Water 💧';
        const allStatesSeen = sciVisited.solid && sciVisited.liquid && sciVisited.gas;
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-text">Mission 1: States of Matter Heat Shifter</h3>
            <p className="text-xs text-text-light">Slide the temperature below 0°C (Ice) AND above 100°C (Steam) to observe all 3 states!</p>
            <div className="p-5 rounded-2xl bg-purple-950/90 text-white text-center space-y-3">
              <div className="text-4xl font-black">{stateLabel}</div>
              <div className="text-sm font-bold text-amber-300">Temperature: {sciTemp}°C</div>
              <input
                type="range"
                min={-20}
                max={120}
                value={sciTemp}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSciTemp(val);
                  const nextVisited = {
                    solid: sciVisited.solid || val <= 0,
                    liquid: sciVisited.liquid || (val > 0 && val < 100),
                    gas: sciVisited.gas || val >= 100,
                  };
                  setSciVisited(nextVisited);
                  if (nextVisited.solid && nextVisited.liquid && nextVisited.gas && !done1) {
                    celebrate(1, 'All 3 States of Matter Discovered! +50 XP 🔬');
                  }
                }}
                aria-label="Temperature slider"
                className="w-full max-w-md accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-center gap-3 text-xs font-bold">
                <span className={sciVisited.solid ? 'text-emerald-300' : 'text-purple-300'}>
                  {sciVisited.solid ? '✅' : '⬜'} Solid (≤0°C)
                </span>
                <span className={sciVisited.liquid ? 'text-emerald-300' : 'text-purple-300'}>
                  {sciVisited.liquid ? '✅' : '⬜'} Liquid
                </span>
                <span className={sciVisited.gas ? 'text-emerald-300' : 'text-purple-300'}>
                  {sciVisited.gas ? '✅' : '⬜'} Gas (≥100°C)
                </span>
              </div>
              {allStatesSeen && <p className="text-xs text-emerald-300 font-bold">All states unlocked!</p>}
            </div>
          </div>
        );
      }

      if (activeStation === 2) {
        const power = (sciSwitches.solar ? 34 : 0) + (sciSwitches.wind ? 33 : 0) + (sciSwitches.hydro ? 33 : 0);
        const toggleSwitch = (key: 'solar' | 'wind' | 'hydro') => {
          const next = { ...sciSwitches, [key]: !sciSwitches[key] };
          setSciSwitches(next);
          playEarcon('listening');
          if (next.solar && next.wind && next.hydro) {
            celebrate(2, 'Eco-City Powered to 100% Clean Energy! +50 XP ⚡');
          }
        };
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-text">Mission 2: Clean Energy Switchboard</h3>
            <p className="text-xs text-text-light">Flip all 3 renewable energy switches to power the city to 100%!</p>
            <div className="progress-bar h-3">
              <div className="progress-fill" style={{ width: `${power}%` }} />
            </div>
            <p className="text-xs font-black text-teal text-right">{power}% Clean Power</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'solar' as const, label: 'Solar Panels ☀️' },
                { key: 'wind' as const, label: 'Wind Turbines 💨' },
                { key: 'hydro' as const, label: 'Hydro Dam 🌊' },
              ].map((sw) => (
                <button
                  key={sw.key}
                  onClick={() => toggleSwitch(sw.key)}
                  className={`p-4 rounded-2xl border-2 font-extrabold text-sm transition-all cursor-pointer ${
                    sciSwitches[sw.key]
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                      : 'card text-text hover:border-purple-500'
                  }`}
                >
                  {sw.label} — {sciSwitches[sw.key] ? 'ON ⚡' : 'OFF'}
                </button>
              ))}
            </div>
          </div>
        );
      }

      const curSort = sciSortItems[sciSortIdx];
      return (
        <div className="space-y-4 text-center">
          <h3 className="text-lg font-extrabold text-text">Mission 3: Planet Sorter ({sciSortIdx + 1}/{sciSortItems.length})</h3>
          <div className="p-5 rounded-2xl bg-purple-950/90 text-white text-2xl font-black">{curSort.item}</div>
          <div className="grid grid-cols-3 gap-3">
            {['Recycle ♻️', 'Compost 🌱', 'Reuse 🔁'].map((bin) => (
              <button
                key={bin}
                onClick={() => {
                  if (bin === curSort.bin) {
                    if (sciSortIdx < sciSortItems.length - 1) {
                      playEarcon('recognized');
                      setFeedback({ type: 'good', text: `Earth Hero move, Champ! Sorted into ${bin}!` });
                      setSciSortIdx((i) => i + 1);
                    } else {
                      celebrate(3, 'Planet Saved! Science Missions Complete! +50 XP 🌍');
                    }
                  } else {
                    gentleRetry(`Think about what ${curSort.item} is made of — try another bin, Champ!`);
                  }
                }}
                className="card card-interactive py-4 text-sm font-black text-text hover:border-purple-500 cursor-pointer"
              >
                {bin}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // ---------------- DIGITAL LITERACY ----------------
    if (courseId === 'digital-literacy') {
      if (activeStation === 1) {
        const cur = digiParts[digiPartIdx];
        return (
          <div className="space-y-4 text-center">
            <h3 className="text-lg font-extrabold text-text">Mission 1: Hardware Matcher ({digiPartIdx + 1}/{digiParts.length})</h3>
            <div className="p-5 rounded-2xl bg-purple-950/90 text-white text-lg font-bold">{cur.clue}</div>
            <div className="grid grid-cols-3 gap-3">
              {['CPU 🧠', 'Monitor 🖥️', 'Keyboard ⌨️'].map((part) => (
                <button
                  key={part}
                  onClick={() => {
                    if (part === cur.answer) {
                      if (digiPartIdx < digiParts.length - 1) {
                        playEarcon('recognized');
                        setFeedback({ type: 'good', text: `Yes! ${part} is right, Champ!` });
                        setDigiPartIdx((i) => i + 1);
                      } else {
                        celebrate(1, 'Hardware Pro Unlocked! +50 XP 💻');
                      }
                    } else {
                      gentleRetry('Not that part — check the clue and tap again, Champ!');
                    }
                  }}
                  className="card card-interactive py-4 text-sm font-black text-text hover:border-purple-500 cursor-pointer"
                >
                  {part}
                </button>
              ))}
            </div>
          </div>
        );
      }

      if (activeStation === 2) {
        const cur = digiScams[digiScamIdx];
        return (
          <div className="space-y-4 text-center">
            <h3 className="text-lg font-extrabold text-text">Mission 2: Scam Shield Defender ({digiScamIdx + 1}/{digiScams.length})</h3>
            <div className="p-5 rounded-2xl bg-purple-950/90 text-white text-base font-bold">{cur.msg}</div>
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              {[
                { label: 'Safe Message ✅', val: true },
                { label: 'Block Scam 🚨', val: false },
              ].map((btn) => (
                <button
                  key={btn.label}
                  onClick={() => {
                    if (btn.val === cur.isSafe) {
                      if (digiScamIdx < digiScams.length - 1) {
                        playEarcon('recognized');
                        setFeedback({ type: 'good', text: 'Great cyber instincts, Champ!' });
                        setDigiScamIdx((i) => i + 1);
                      } else {
                        celebrate(2, 'Cyber Shield Activated! +50 XP 🛡️');
                      }
                    } else {
                      gentleRetry('Watch out for strangers, free prizes, or password requests!');
                    }
                  }}
                  className="card card-interactive py-4 text-sm font-black text-text hover:border-purple-500 cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        );
      }

      const strength = [digiPass.len, digiPass.upper, digiPass.num, digiPass.sym].filter(Boolean).length * 25;
      const toggleRune = (k: keyof typeof digiPass) => {
        const next = { ...digiPass, [k]: !digiPass[k] };
        setDigiPass(next);
        playEarcon('listening');
        if (next.len && next.upper && next.num && next.sym) {
          celebrate(3, 'Unbreakable Password Forged! +50 XP 🔐');
        }
      };
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-text">Mission 3: Super Password Forge</h3>
          <p className="text-xs text-text-light">Activate all 4 security runes to reach 100% Unbreakable strength!</p>
          <div className="progress-bar h-3">
            <div className="progress-fill" style={{ width: `${strength}%` }} />
          </div>
          <p className="text-xs font-black text-teal text-right">Strength: {strength}%</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { k: 'len' as const, label: '8+ Letters 📏' },
              { k: 'upper' as const, label: 'UPPERCASE 🔠' },
              { k: 'num' as const, label: 'Numbers 123 🔢' },
              { k: 'sym' as const, label: 'Symbol @#! ✨' },
            ].map((r) => (
              <button
                key={r.k}
                onClick={() => toggleRune(r.k)}
                className={`p-3.5 rounded-xl border-2 text-xs font-black cursor-pointer transition-all ${
                  digiPass[r.k]
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : 'card text-text hover:border-purple-500'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // ---------------- LIFE SKILLS ----------------
    if (courseId === 'life-skills') {
      if (activeStation === 1) {
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-text">Mission 1: Calm Daily Routine Builder</h3>
                <p className="text-xs text-text-light">Tap the 4 blocks in healthy order: Morning → Focus → Break → Rest!</p>
              </div>
              <button onClick={() => setLifeRoutine([])} className="btn btn-outline btn-sm">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {lifeTargetRoutine.map((slot, idx) => (
                <div
                  key={slot}
                  className={`p-3 rounded-xl border-2 text-center text-xs font-bold ${
                    lifeRoutine[idx]
                      ? 'bg-purple-700 text-white border-purple-400'
                      : 'border-dashed border-border text-text-light'
                  }`}
                >
                  {lifeRoutine[idx] || `Step ${idx + 1}`}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {lifeRoutinePool.map((item) => {
                const used = lifeRoutine.includes(item);
                return (
                  <button
                    key={item}
                    disabled={used}
                    onClick={() => {
                      const expected = lifeTargetRoutine[lifeRoutine.length];
                      if (item === expected) {
                        const next = [...lifeRoutine, item];
                        setLifeRoutine(next);
                        playEarcon('listening');
                        if (next.length === lifeTargetRoutine.length) {
                          celebrate(1, 'Balanced Routine Built! +50 XP 🌅');
                        }
                      } else {
                        gentleRetry('Start with Morning Prep, then Focus, Break, and Rest!');
                      }
                    }}
                    className={`btn btn-sm font-bold ${used ? 'opacity-40 btn-secondary' : 'btn-primary'}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      if (activeStation === 2) {
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-text">Mission 2: Smart ₹500 Budget Challenge</h3>
                <p className="text-xs text-text-light">Pick the 2 essential NEEDS and save at least ₹100!</p>
              </div>
              <span className="badge badge-teal text-xs font-black">Savings Left: ₹{lifeLeft}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {lifeItems.map((it) => {
                const picked = lifeCart.includes(it.id);
                return (
                  <button
                    key={it.id}
                    onClick={() => {
                      const next = picked ? lifeCart.filter((x) => x !== it.id) : [...lifeCart, it.id];
                      setLifeCart(next);
                      playEarcon('listening');
                    }}
                    className={`p-4 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                      picked ? 'bg-purple-700 text-white border-purple-400' : 'card text-text hover:border-purple-500'
                    }`}
                  >
                    <p className="font-black text-sm">{it.label}</p>
                    <p className="text-xs opacity-90 mt-1">Price: ₹{it.price}</p>
                  </button>
                );
              })}
            </div>
            <div className="text-right">
              <button
                onClick={() => {
                  const hasNeeds = lifeCart.includes('groceries') && lifeCart.includes('notebook');
                  if (hasNeeds && lifeLeft >= 100) {
                    celebrate(2, `Smart Budgeter! You saved ₹${lifeLeft}! +50 XP 💰`);
                  } else {
                    gentleRetry('Pick Groceries + Study Notebook and skip the ₹450 luxury item to save ₹150!');
                  }
                }}
                className="btn btn-primary font-black"
              >
                Check My Budget ✅
              </button>
            </div>
          </div>
        );
      }

      const cur = lifeCommScenarios[lifeCommIdx];
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-text">Mission 3: Kind Communication Coach ({lifeCommIdx + 1}/{lifeCommScenarios.length})</h3>
          <div className="p-4 rounded-2xl bg-purple-950/90 text-white text-base font-bold text-center">
            {cur.situation}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cur.options.map((opt, idx) => (
              <button
                key={opt}
                onClick={() => {
                  if (idx === cur.answer) {
                    if (lifeCommIdx < lifeCommScenarios.length - 1) {
                      playEarcon('recognized');
                      setFeedback({ type: 'good', text: 'Calm and confident choice, Champ!' });
                      setLifeCommIdx((i) => i + 1);
                    } else {
                      celebrate(3, 'Daily Hero HQ Complete! +50 XP 🏆');
                    }
                  } else {
                    gentleRetry('Remember: advocating calmly for what you need is a superpower!');
                  }
                }}
                className="card card-interactive p-4 text-sm font-bold text-text hover:border-purple-500 cursor-pointer text-left"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // ---------------- CREATIVE ARTS ----------------
    if (activeStation === 1) {
      const recipe = artRecipes[artMixIdx];
      const togglePaint = (color: string) => {
        const next = artSelected.includes(color)
          ? artSelected.filter((c) => c !== color)
          : [...artSelected.slice(-1), color];
        setArtSelected(next);
        playEarcon('listening');
        if (next.length === 2) {
          const matched = recipe.need.every((c) => next.includes(c));
          if (matched) {
            if (artMixIdx < artRecipes.length - 1) {
              playEarcon('recognized');
              setFeedback({ type: 'good', text: `Magic! You mixed ${recipe.target}!` });
              setArtMixIdx((i) => i + 1);
              setArtSelected([]);
            } else {
              celebrate(1, 'Color Alchemy Master! +50 XP 🎨');
            }
          } else {
            gentleRetry(`Oops! Try mixing two different primary colors to make ${recipe.target}!`);
            setArtSelected([]);
          }
        }
      };

      return (
        <div className="space-y-4 text-center">
          <h3 className="text-lg font-extrabold text-text">Mission 1: Color Alchemy Mixer ({artMixIdx + 1}/{artRecipes.length})</h3>
          <p className="text-xs text-text-light">Tap TWO primary paints below to mix: <strong className="text-text">{recipe.target}</strong></p>
          <div className="flex justify-center gap-4">
            {[
              { id: 'red', label: 'Red 🔴', bg: 'bg-red-500' },
              { id: 'yellow', label: 'Yellow 🟡', bg: 'bg-yellow-400 text-slate-950' },
              { id: 'blue', label: 'Blue 🔵', bg: 'bg-blue-500' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => togglePaint(p.id)}
                className={`px-5 py-4 rounded-2xl font-black text-sm shadow-md cursor-pointer transition-transform ${p.bg} ${
                  p.id !== 'yellow' ? 'text-white' : ''
                } ${artSelected.includes(p.id) ? 'ring-4 ring-purple-400 scale-105' : 'hover:scale-105'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeStation === 2) {
      const cur = artMoods[artMoodIdx];
      return (
        <div className="space-y-4 text-center">
          <h3 className="text-lg font-extrabold text-text">Mission 2: Mood Palette Matcher ({artMoodIdx + 1}/{artMoods.length})</h3>
          <div className="p-5 rounded-2xl bg-purple-950/90 text-white text-xl font-black">{cur.mood}</div>
          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            {['Blue & Teal', 'Gold & Coral'].map((pal) => (
              <button
                key={pal}
                onClick={() => {
                  if (pal === cur.answer) {
                    if (artMoodIdx < artMoods.length - 1) {
                      playEarcon('recognized');
                      setFeedback({ type: 'good', text: `Spot-on mood match, Champ!` });
                      setArtMoodIdx((i) => i + 1);
                    } else {
                      celebrate(2, 'Mood Palette Artist! +50 XP ✨');
                    }
                  } else {
                    gentleRetry('Cool blues feel calm like water; warm gold feels bright like sunrise!');
                  }
                }}
                className="card card-interactive py-4 text-sm font-black text-text hover:border-purple-500 cursor-pointer"
              >
                {pal}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-text">Mission 3: 3-Panel Comic Story</h3>
            <p className="text-xs text-text-light">Snap the 3 comic panels in story order (1 → 2 → 3)!</p>
          </div>
          <button onClick={() => setArtStory([])} className="btn btn-outline btn-sm">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {artTargetStory.map((slot, idx) => (
            <div
              key={slot}
              className={`p-3.5 rounded-xl border-2 text-center text-xs font-bold ${
                artStory[idx]
                  ? 'bg-purple-700 text-white border-purple-400'
                  : 'border-dashed border-border text-text-light'
              }`}
            >
              {artStory[idx] || `Panel ${idx + 1}`}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          {artStoryPool.map((panel) => {
            const used = artStory.includes(panel);
            return (
              <button
                key={panel}
                disabled={used}
                onClick={() => {
                  const expected = artTargetStory[artStory.length];
                  if (panel === expected) {
                    const next = [...artStory, panel];
                    setArtStory(next);
                    playEarcon('listening');
                    if (next.length === artTargetStory.length) {
                      celebrate(3, 'Storybook Complete! Ready for the Quiz! +50 XP 🏆');
                    }
                  } else {
                    gentleRetry('Start with Panel 1 (Beginning), then Spark, then Ending!');
                  }
                }}
                className={`btn btn-sm font-bold ${used ? 'opacity-40 btn-secondary' : 'btn-primary'}`}
              >
                {panel}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Gamified Mission Header */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden"
        style={{ background: meta.gradient }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-amber-300">
              <HeaderIcon className="w-3.5 h-3.5" />
              <span>{meta.badge} • {lessonTitle}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">{meta.labTitle}</h2>
            <p className="text-xs sm:text-sm text-purple-100">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-2xl border border-white/20 shrink-0">
            <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-purple-200 block leading-none">Mission XP</span>
              <span className="text-lg font-black text-white">{xp} / 150 XP</span>
            </div>
          </div>
        </div>

        {/* 3-Station Stepper */}
        <div className="grid grid-cols-3 gap-2 mt-5 relative z-10">
          {[1, 2, 3].map((num) => {
            const isDone = (num === 1 && done1) || (num === 2 && done2) || (num === 3 && done3);
            const isActive = activeStation === num;
            return (
              <button
                key={num}
                onClick={() => {
                  setActiveStation(num as 1 | 2 | 3);
                  setFeedback(null);
                }}
                className={`p-2.5 rounded-xl text-left transition-all cursor-pointer border flex items-center gap-2 ${
                  isActive
                    ? 'bg-white text-purple-950 border-white font-black shadow-md'
                    : isDone
                    ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/40 font-bold'
                    : 'bg-white/10 text-purple-100 border-white/15 hover:bg-white/20 font-semibold'
                }`}
              >
                <span className="text-xs font-black shrink-0">
                  {isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : `${num}.`}
                </span>
                <span className="text-xs truncate">{meta.stations[num - 1]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Interactive Station Card */}
      <div className="card p-5 sm:p-6 space-y-4">
        {renderStationBody()}

        {/* Live Feedback Toast (Accessible aria-live) */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`p-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-fade-in border-2 ${
              feedback.type === 'good'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-amber-100 border-amber-400 text-amber-950'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Completion Celebration & Adaptive Quiz Launchpad */}
      {allCompleted && (
        <div
          className="rounded-3xl p-6 text-white text-center space-y-4 shadow-xl animate-fade-in"
          style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #4c1d95 100%)' }}
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 shadow-lg">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-white">Way to go, Champ! All 3 Missions Cleared! 🎉</h3>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              Time for your quick Adaptive MCQ Quiz — it adjusts to your strengths and builds your personalized learning path!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current);
                navigate(targetQuizUrl);
              }}
              className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-6 py-3 rounded-2xl shadow-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Adaptive Quiz Now {countdown !== null && countdown > 0 ? `(${countdown}s)` : ''}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
