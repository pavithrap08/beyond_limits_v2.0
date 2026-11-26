import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Sun,
  Droplets,
  Wind,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Zap,
  Leaf,
  Trophy,
} from 'lucide-react';
import { playEarcon } from '../context/VoiceNavigationContext';

interface ScienceInteractiveLabProps {
  onComplete?: () => void;
  targetQuizUrl?: string;
}

export default function ScienceInteractiveLab({
  onComplete,
  targetQuizUrl = '/student/quiz/quiz-sci-1',
}: ScienceInteractiveLabProps) {
  const navigate = useNavigate();
  const [activeStation, setActiveStation] = useState<1 | 2 | 3>(1);

  // Station 1: Living vs Non-Living state
  const [specimenIndex, setSpecimenIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { grows: boolean | null; eats: boolean | null; cells: boolean | null }>>({
    puppy: { grows: null, eats: null, cells: null },
    sprout: { grows: null, eats: null, cells: null },
    rock: { grows: null, eats: null, cells: null },
    robot: { grows: null, eats: null, cells: null },
  });
  const [station1Done, setStation1Done] = useState(false);

  // Station 2: Photosynthesis Simulator state
  const [sunlight, setSunlight] = useState(25);
  const [waterDrops, setWaterDrops] = useState(1);
  const [co2Active, setCo2Active] = useState(false);
  const [station2Done, setStation2Done] = useState(false);

  // Station 3: Food Chain Builder state
  const CHAIN_STEPS = [
    { id: 'sun', label: 'Sunlight Energy', emoji: '☀️', role: 'Energy Source' },
    { id: 'grass', label: 'Clover Grass', emoji: '🌱', role: 'Producer' },
    { id: 'caterpillar', label: 'Caterpillar', emoji: '🐛', role: 'Primary Consumer' },
    { id: 'robin', label: 'Robin Bird', emoji: '🐦', role: 'Secondary Consumer' },
    { id: 'hawk', label: 'Red-Tailed Hawk', emoji: '🦅', role: 'Apex Predator' },
  ];
  const [builtChain, setBuiltChain] = useState<string[]>([]);
  const [station3Done, setStation3Done] = useState(false);

  // Transition countdown timer
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownIntervalRef = useRef<any>(null);

  const allCompleted = station1Done && station2Done && station3Done;

  const SPECIMENS = [
    {
      id: 'puppy',
      name: 'Golden Retriever Pup',
      emoji: '🐶',
      image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80',
      isLiving: true,
      correct: { grows: true, eats: true, cells: true },
      explanation: 'Living Organism! Puppies are composed of billions of cells, eat food for energy, and grow into adult dogs.',
    },
    {
      id: 'sprout',
      name: 'Sunflower Sprout',
      emoji: '🌱',
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=400&q=80',
      isLiving: true,
      correct: { grows: true, eats: true, cells: true },
      explanation: 'Living Organism! Plants have cellular structures, absorb water and sunlight for energy, and develop flowers.',
    },
    {
      id: 'rock',
      name: 'River Granite Rock',
      emoji: '🪨',
      image: 'https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=400&q=80',
      isLiving: false,
      correct: { grows: false, eats: false, cells: false },
      explanation: 'Non-Living Matter! Rocks are minerals that do not breathe, ingest nutrients, reproduce, or possess living cells.',
    },
    {
      id: 'robot',
      name: 'Autonomous Robot',
      emoji: '🤖',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=400&q=80',
      isLiving: false,
      correct: { grows: false, eats: false, cells: false },
      explanation: 'Non-Living Machine! Even though robots move and use batteries, they are constructed of metal and wires, without biological cells.',
    },
  ];

  // Station 1 evaluation
  const currentSpecimen = SPECIMENS[specimenIndex];
  const curAnswers = answers[currentSpecimen.id];
  const isSpecimenAnswered =
    curAnswers.grows !== null && curAnswers.eats !== null && curAnswers.cells !== null;
  const isSpecimenCorrect =
    isSpecimenAnswered &&
    curAnswers.grows === currentSpecimen.correct.grows &&
    curAnswers.eats === currentSpecimen.correct.eats &&
    curAnswers.cells === currentSpecimen.correct.cells;

  const handleSpecimenCheck = (trait: 'grows' | 'eats' | 'cells', val: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [currentSpecimen.id]: {
        ...prev[currentSpecimen.id],
        [trait]: val,
      },
    }));
  };

  const handleNextSpecimen = () => {
    if (specimenIndex < SPECIMENS.length - 1) {
      setSpecimenIndex((prev) => prev + 1);
    } else {
      setStation1Done(true);
      playEarcon('recognized');
      setActiveStation(2);
    }
  };

  // Station 2: Check Photosynthesis criteria
  const isPhotosynthesisBalanced = sunlight >= 50 && waterDrops >= 2 && co2Active;
  useEffect(() => {
    if (isPhotosynthesisBalanced && !station2Done) {
      setStation2Done(true);
      playEarcon('recognized');
    }
  }, [isPhotosynthesisBalanced, station2Done]);

  // Station 3: Food chain link click
  const handleAddToChain = (id: string) => {
    const nextExpected = CHAIN_STEPS[builtChain.length]?.id;
    if (id === nextExpected) {
      playEarcon('listening');
      const newChain = [...builtChain, id];
      setBuiltChain(newChain);
      if (newChain.length === CHAIN_STEPS.length) {
        setStation3Done(true);
        playEarcon('recognized');
      }
    } else {
      playEarcon('error');
    }
  };

  const handleResetChain = () => {
    setBuiltChain([]);
    setStation3Done(false);
  };

  // Auto transition to Quiz when all completed
  const handleProceedToQuiz = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    if (onComplete) {
      onComplete();
    }
    navigate(targetQuizUrl);
  };

  useEffect(() => {
    if (allCompleted && countdown === null) {
      setCountdown(4);
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(countdownIntervalRef.current);
            handleProceedToQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [allCompleted]);

  return (
    <div className="bg-card rounded-3xl border-2 border-emerald-300/80 shadow-xl overflow-hidden animate-fade-in text-text">
      {/* Top Banner & Progress Header */}
      <div
        className="p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #059669 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-inner">
            <Leaf className="w-6 h-6 text-emerald-200 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-white">
                Interactive Science Discovery Lab
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-400 text-emerald-950 uppercase tracking-wider">
                Hands-On
              </span>
            </div>
            <p className="text-xs text-emerald-100">
              Interactive biological models • Seamless automatic transition to visual assessment
            </p>
          </div>
        </div>

        {/* 3-Station Tab Navigation */}
        <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-2xl backdrop-blur-xs border border-white/10 self-start sm:self-auto">
          {[
            { num: 1, label: '1. Life Signs', done: station1Done },
            { num: 2, label: '2. Photosynthesis', done: station2Done },
            { num: 3, label: '3. Food Chain', done: station3Done },
          ].map((st) => (
            <button
              key={st.num}
              onClick={() => setActiveStation(st.num as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeStation === st.num
                  ? 'bg-white text-emerald-900 shadow-md scale-102'
                  : 'text-emerald-100 hover:bg-white/10'
              }`}
            >
              {st.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-300/70" />
              )}
              <span>{st.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Laboratory Body */}
      <div className="p-6">
        {/* ======================================================== */}
        {/* STATION 1: LIVING VS NON-LIVING SPECIMEN INSPECTOR */}
        {/* ======================================================== */}
        {activeStation === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Station 1: Vital Signs of Life Inspector
                </span>
                <h3 className="text-lg font-bold text-text mt-0.5">
                  Specimen {specimenIndex + 1} of {SPECIMENS.length}: {currentSpecimen.name}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                {SPECIMENS.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setSpecimenIndex(idx)}
                    className={`w-7 h-7 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      idx === specimenIndex
                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                        : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Specimen Visual Display */}
              <div className="rounded-2xl border-2 border-emerald-200 overflow-hidden bg-gray-50 shadow-sm relative group">
                <img
                  src={currentSpecimen.image}
                  alt={currentSpecimen.name}
                  className="w-full h-56 object-cover transition-transform group-hover:scale-102 duration-300"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-emerald-900 border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                  <span className="text-base">{currentSpecimen.emoji}</span>
                  <span>{currentSpecimen.name}</span>
                </div>
              </div>

              {/* Interactive Vital Sign Toggles */}
              <div className="space-y-3.5">
                <p className="text-xs text-text-light font-medium">
                  Test the specimen against 3 fundamental biological criteria:
                </p>

                {[
                  { key: 'grows', label: 'Does it grow and develop over time?', icon: Leaf },
                  { key: 'eats', label: 'Does it absorb nutrients / energy to survive?', icon: Zap },
                  { key: 'cells', label: 'Is it composed of biological living cells?', icon: Sparkles },
                ].map((trait) => {
                  const TraitIcon = trait.icon;
                  const currentVal = curAnswers[trait.key as 'grows' | 'eats' | 'cells'];
                  return (
                    <div
                      key={trait.key}
                      className="p-3 rounded-xl border border-border bg-white flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                          <TraitIcon className="w-4 h-4" />
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-text">
                          {trait.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSpecimenCheck(trait.key as any, true)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentVal === true
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-gray-100 hover:bg-gray-200 text-text'
                          }`}
                        >
                          YES
                        </button>
                        <button
                          onClick={() => handleSpecimenCheck(trait.key as any, false)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentVal === false
                              ? 'bg-amber-600 text-white shadow-xs'
                              : 'bg-gray-100 hover:bg-gray-200 text-text'
                          }`}
                        >
                          NO
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Verdict Feedback Box */}
                {isSpecimenAnswered && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs space-y-1 animate-fade-in ${
                      isSpecimenCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    <p className="font-bold flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-4 h-4 ${isSpecimenCorrect ? 'text-emerald-600' : 'text-amber-600'}`}
                      />
                      <span>
                        {isSpecimenCorrect ? 'Diagnosis Confirmed!' : 'Re-check your observation:'}
                      </span>
                    </p>
                    <p className="text-[11px] leading-relaxed">{currentSpecimen.explanation}</p>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-text-light">
                    {specimenIndex + 1} of {SPECIMENS.length} specimens checked
                  </span>
                  <button
                    onClick={handleNextSpecimen}
                    disabled={!isSpecimenAnswered}
                    className="btn btn-sm btn-primary flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <span>{specimenIndex < SPECIMENS.length - 1 ? 'Next Specimen' : 'Proceed to Station 2'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STATION 2: LIVE PHOTOSYNTHESIS LAB */}
        {/* ======================================================== */}
        {activeStation === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Station 2: Live Photosynthesis Simulator
                </span>
                <h3 className="text-lg font-bold text-text mt-0.5">
                  Balance the Sunlight, Water & Carbon Dioxide to Produce Clean Oxygen!
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                    isPhotosynthesisBalanced
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300 animate-pulse'
                      : 'bg-amber-50 text-amber-900 border-amber-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {isPhotosynthesisBalanced ? 'Photosynthesis Active!' : 'Inputs Incomplete'}
                  </span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Interactive Biological Garden Canvas */}
              <div className="h-64 rounded-2xl bg-gradient-to-b from-sky-100 via-emerald-50 to-amber-100 border-2 border-emerald-300 p-4 relative overflow-hidden flex flex-col justify-between items-center shadow-inner">
                {/* Simulated Sun Intensity */}
                <div
                  className="transition-all duration-500 absolute top-3 right-4 flex items-center gap-1.5 text-xs font-bold text-amber-800"
                  style={{ opacity: Math.max(0.2, sunlight / 100) }}
                >
                  <Sun
                    className="w-10 h-10 text-amber-500 animate-spin"
                    style={{ animationDuration: '20s' }}
                  />
                  <span>{sunlight}% Radiant Power</span>
                </div>

                {/* Animated Floating Oxygen Bubbles */}
                {isPhotosynthesisBalanced && (
                  <div className="absolute inset-0 pointer-events-none flex justify-around items-end pb-12 overflow-hidden">
                    {[1, 2, 3, 4, 5, 6].map((b) => (
                      <div
                        key={b}
                        className="w-6 h-6 rounded-full bg-cyan-300/70 border border-cyan-400 text-[10px] font-black text-cyan-900 flex items-center justify-center animate-bounce shadow-md"
                        style={{
                          animationDuration: `${1.2 + b * 0.3}s`,
                          animationDelay: `${b * 0.2}s`,
                        }}
                      >
                        O₂
                      </div>
                    ))}
                  </div>
                )}

                {/* Center Blooming Plant */}
                <div className="relative mt-auto text-center">
                  <div
                    className={`text-6xl transition-transform duration-500 ${
                      isPhotosynthesisBalanced ? 'scale-125' : 'scale-90 opacity-70'
                    }`}
                  >
                    {isPhotosynthesisBalanced ? '🌻' : waterDrops === 0 ? '🥀' : '🌱'}
                  </div>
                  <div className="w-28 h-4 bg-amber-800/60 rounded-full mx-auto mt-1 border border-amber-900/40" />
                </div>

                <div className="w-full bg-white/80 backdrop-blur-sm rounded-xl p-2 text-center text-xs font-bold text-emerald-950 border border-emerald-200">
                  {isPhotosynthesisBalanced
                    ? '✨ Pure Oxygen (O₂) and Sweet Glucose Sugars Generated!'
                    : 'Adjust the sliders below to activate the leaf chloroplasts'}
                </div>
              </div>

              {/* Lab Sliders & Controls */}
              <div className="space-y-4">
                {/* 1. Sunlight Control */}
                <div className="p-3.5 rounded-xl border border-border bg-white space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-amber-800">
                      <Sun className="w-4 h-4 text-amber-500" />
                      <span>Sunlight Radiant Intensity:</span>
                    </span>
                    <span className="font-mono text-amber-700">{sunlight}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sunlight}
                    onChange={(e) => setSunlight(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                    aria-label="Sunlight intensity"
                  />
                  <p className="text-[10px] text-text-light">Requires at least 50% sunlight power</p>
                </div>

                {/* 2. Water Droplets Control */}
                <div className="p-3.5 rounded-xl border border-border bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                      <Droplets className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block text-sky-900">Soil Moisture:</span>
                      <span className="text-[10px] text-text-light">
                        {waterDrops} Droplets Applied (Min: 2)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setWaterDrops(Math.max(0, waterDrops - 1))}
                      className="w-8 h-8 rounded-lg bg-gray-100 text-sm font-bold text-text hover:bg-gray-200"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-sm w-5 text-center">
                      {waterDrops}
                    </span>
                    <button
                      onClick={() => setWaterDrops(Math.min(5, waterDrops + 1))}
                      className="w-8 h-8 rounded-lg bg-sky-100 text-sm font-bold text-sky-800 hover:bg-sky-200"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* 3. Carbon Dioxide (CO2) Switch */}
                <div className="p-3.5 rounded-xl border border-border bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Wind className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block text-emerald-900">
                        Atmospheric CO₂ Air Valve:
                      </span>
                      <span className="text-[10px] text-text-light">
                        Required for chemical carbon fixation
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setCo2Active(!co2Active)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      co2Active
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-gray-100 text-text-light hover:bg-gray-200'
                    }`}
                  >
                    {co2Active ? 'OPEN (Air Flowing)' : 'CLOSED'}
                  </button>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-text-light">
                    {isPhotosynthesisBalanced ? '✅ Formula Balanced!' : 'Needs Sunlight, Water & Air'}
                  </span>
                  <button
                    onClick={() => setActiveStation(3)}
                    disabled={!isPhotosynthesisBalanced}
                    className="btn btn-sm btn-primary flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <span>Proceed to Station 3</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STATION 3: FOOD CHAIN ENERGY WEB */}
        {/* ======================================================== */}
        {activeStation === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Station 3: Ecosystem Energy Flow Builder
                </span>
                <h3 className="text-lg font-bold text-text mt-0.5">
                  Tap Organisms in Natural Trophic Order to Connect the Food Chain!
                </h3>
              </div>
              <button
                onClick={handleResetChain}
                className="text-xs text-text-light hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Chain</span>
              </button>
            </div>

            {/* Assembled Food Chain Visual Path */}
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-dashed border-emerald-300 min-h-24 flex items-center justify-center flex-wrap gap-2 sm:gap-3">
              {CHAIN_STEPS.map((step, idx) => {
                const isConnected = builtChain.includes(step.id);
                return (
                  <div key={step.id} className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={`px-3 py-2 rounded-2xl border-2 transition-all flex items-center gap-2 ${
                        isConnected
                          ? 'bg-white border-emerald-500 shadow-md scale-105'
                          : 'bg-white/50 border-gray-300 opacity-40'
                      }`}
                    >
                      <span className="text-xl">{step.emoji}</span>
                      <div className="text-left">
                        <span className="text-xs font-bold block text-text">
                          {isConnected ? step.label : '???'}
                        </span>
                        <span className="text-[9px] text-text-light uppercase tracking-wider block">
                          {step.role}
                        </span>
                      </div>
                    </div>

                    {idx < CHAIN_STEPS.length - 1 && (
                      <span
                        className={`font-black text-sm transition-colors ${
                          builtChain.length > idx ? 'text-amber-500' : 'text-gray-300'
                        }`}
                      >
                        ➔
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Clickable Organism Cards Bank */}
            <div className="space-y-2">
              <p className="text-xs text-text-light font-medium text-center">
                Select the next link in the energy sequence:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[...CHAIN_STEPS]
                  .sort((a, b) => a.label.localeCompare(b.label))
                  .map((item) => {
                    const isAlreadyUsed = builtChain.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleAddToChain(item.id)}
                        disabled={isAlreadyUsed}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          isAlreadyUsed
                            ? 'bg-gray-100 border-gray-200 opacity-40 cursor-not-allowed'
                            : 'bg-white border-emerald-200 hover:bg-emerald-50 hover:border-emerald-400 shadow-xs hover:scale-102'
                        }`}
                      >
                        <span className="text-2xl block mb-1">{item.emoji}</span>
                        <span className="text-xs font-bold block text-text">{item.label}</span>
                        <span className="text-[10px] text-emerald-700 block mt-0.5">
                          {item.role}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Success Celebration Alert when complete */}
            {station3Done && (
              <div className="p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">All 3 Discovery Stations Completed!</h4>
                    <p className="text-xs text-emerald-800">
                      You are ready for the 5-Question Visual Assessment with Images.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleProceedToQuiz}
                  className="btn btn-primary px-4 py-2 font-bold text-xs flex items-center gap-1.5 shadow-md hover:scale-105 transition-transform"
                >
                  <span>Start Visual Assessment Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Persistent Bottom Bar with Automatic Transition Status */}
      <div className="p-4 bg-emerald-50/70 border-t border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-emerald-950">Discovery Progress:</span>
          <div className="w-32 bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
              style={{
                width: `${((Number(station1Done) + Number(station2Done) + Number(station3Done)) / 3) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs font-extrabold text-emerald-800">
            {Math.round(((Number(station1Done) + Number(station2Done) + Number(station3Done)) / 3) * 100)}%
          </span>
        </div>

        {allCompleted ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-900 animate-pulse">
              🎉 Moving to Assessment in {countdown}s...
            </span>
            <button
              onClick={handleProceedToQuiz}
              className="btn btn-sm btn-primary flex items-center gap-1"
            >
              <span>Go Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <span className="text-xs text-text-light">
            Complete the 3 interactive stations to unlock your assessment
          </span>
        )}
      </div>
    </div>
  );
}
