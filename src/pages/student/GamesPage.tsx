import { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Gamepad2,
  Sparkles,
  ArrowLeft,
  Volume2,
  BookOpen,
  RotateCcw,
  Trophy,
  Star,
  Play,
  CheckCircle2,
  Music,
} from 'lucide-react';

// Lazy-loaded 3D Real World Simulator so the main bundle stays fast & isolated
const BeyondLifeSimulator = lazy(() => import('../../beyond-life/BeyondLifeSimulator'));

interface GameCard {
  id: number;
  symbol: string;
  matched: boolean;
  flipped: boolean;
}

const INITIAL_CARDS: GameCard[] = [
  { id: 1, symbol: '⭐', matched: false, flipped: false },
  { id: 2, symbol: '🎨', matched: false, flipped: false },
  { id: 3, symbol: '🚀', matched: false, flipped: false },
  { id: 4, symbol: '🌸', matched: false, flipped: false },
  { id: 5, symbol: '🔮', matched: false, flipped: false },
  { id: 6, symbol: '🌊', matched: false, flipped: false },
  { id: 7, symbol: '⭐', matched: false, flipped: false },
  { id: 8, symbol: '🎨', matched: false, flipped: false },
  { id: 9, symbol: '🚀', matched: false, flipped: false },
  { id: 10, symbol: '🌸', matched: false, flipped: false },
  { id: 11, symbol: '🔮', matched: false, flipped: false },
  { id: 12, symbol: '🌊', matched: false, flipped: false },
];

const SOUND_CHIMES = [
  { name: '432 Hz Calm Note', hz: '432 Hz', desc: 'Harmonic frequency known to reduce physiological anxiety', tone: 'Low Bell' },
  { name: '528 Hz Clarity Note', hz: '528 Hz', desc: 'Gentle vibration to refresh focus during study breaks', tone: 'High Chime' },
  { name: 'Warm Ocean Resonance', hz: '174 Hz', desc: 'Deep grounding tone to reduce sensory overload', tone: 'Ambient Drone' },
  { name: 'Binaural Harmony', hz: '639 Hz', desc: 'Soothing balance between both auditory channels', tone: 'Soft Crystal' },
];

const GAMES_CATALOG = [
  {
    id: 'memory-stars',
    title: 'Constellation Memory',
    category: 'Memory & Visual Recall',
    icon: Sparkles,
    color: '#7c3aed',
    bg: '#f3e8ff',
    image: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80',
    badge: '⭐ Cosmic Recall',
    emoji: '🌌',
    desc: 'Match cosmic symbol pairs at your own calm pace without count-down clocks or point deductions.',
    features: ['Zero countdown pressure', 'High-contrast symbols', 'Audio feedback ready'],
    recommended: 'Best for ADHD focus training',
  },
  {
    id: 'sound-chimes',
    title: 'Sensory Sound Harmonizer',
    category: 'Auditory & Grounding',
    icon: Volume2,
    color: '#059669',
    bg: '#d1fae5',
    image: 'https://images.unsplash.com/photo-1519638399535-1b036603ac77?auto=format&fit=crop&w=800&q=80',
    badge: '🎵 Audio Calm',
    emoji: '🔔',
    desc: 'Interactive sound bath with pure calming frequencies that soothe auditory processing sensitivity.',
    features: ['Low volume safe', 'Single-tone clarity', 'Calms overstimulation'],
    recommended: 'Best for sensory regulation',
  },
  {
    id: 'word-spark',
    title: 'Word Sparks Adventure',
    category: 'Vocabulary & Literacy',
    icon: BookOpen,
    color: '#2563eb',
    bg: '#dbeafe',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80',
    badge: '🔤 Dyslexia Friendly',
    emoji: '✨',
    desc: 'Friendly word exploration with dyslexia-adapted typography and endless hint assistance.',
    features: ['Dyslexia friendly', 'Audio pronunciation', 'Bite-sized steps'],
    recommended: 'Best for reading confidence',
  },
  {
    id: 'geometric-quest',
    title: 'Tactile Shape Quest',
    category: 'Spatial Logic',
    icon: Gamepad2,
    color: '#d97706',
    bg: '#fef3c7',
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80',
    badge: '🧩 Tangram Logic',
    emoji: '📐',
    desc: 'Align high-contrast geometric tiles into harmonic visual mandalas.',
    features: ['Keyboard accessible', 'Custom contrast modes', 'Visual cues'],
    recommended: 'Best for spatial logic',
  },
];

export default function GamesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'beyond-life' ? 'beyond-life' : 'beyond-life';
  const [activeTab, setActiveTab] = useState<'beyond-life' | 'memory' | 'sounds' | 'catalog'>(
    searchParams.get('tab') === 'memory'
      ? 'memory'
      : searchParams.get('tab') === 'sounds'
        ? 'sounds'
        : searchParams.get('tab') === 'catalog'
          ? 'catalog'
          : initialTab
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'beyond-life' || t === 'memory' || t === 'sounds' || t === 'catalog') {
      setActiveTab(t);
    }
  }, [searchParams]);

  // Memory Game State
  const [cards, setCards] = useState<GameCard[]>(INITIAL_CARDS);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [activeSound, setActiveSound] = useState<string | null>(null);

  // Listen to voice navigation game selection events
  useEffect(() => {
    const handleVoiceGame = (e: any) => {
      if (e.detail?.game) {
        setActiveTab(e.detail.game);
      }
    };
    window.addEventListener('bl-voice-play-game', handleVoiceGame);
    return () => window.removeEventListener('bl-voice-play-game', handleVoiceGame);
  }, []);

  // Play sound tone via Web Audio API
  const playTone = (freq: number, soundName: string) => {
    setActiveSound(soundName);
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.8);
      setTimeout(() => setActiveSound(null), 1800);
    } catch {
      setTimeout(() => setActiveSound(null), 1200);
    }
  };

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].flipped || cards[index].matched) return;

    const newCards = [...cards];
    newCards[index].flipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (newCards[first].symbol === newCards[second].symbol) {
        newCards[first].matched = true;
        newCards[second].matched = true;
        setCards([...newCards]);
        setFlippedIndices([]);
        setMatchedPairs((prev) => prev + 1);
        playTone(528, 'Match Tone');
        if (newCards.every((c) => c.matched)) {
          setGameWon(true);
        }
      } else {
        setTimeout(() => {
          newCards[first].flipped = false;
          newCards[second].flipped = false;
          setCards([...newCards]);
          setFlippedIndices([]);
        }, 900);
      }
    }
  };

  const resetGame = () => {
    const shuffled = [...INITIAL_CARDS]
      .sort(() => Math.random() - 0.5)
      .map((c) => ({ ...c, matched: false, flipped: false }));
    setCards(shuffled);
    setFlippedIndices([]);
    setMatchedPairs(0);
    setGameWon(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/student/dashboard"
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5 text-text-light hover:text-text"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <span className="badge badge-lavender text-xs flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-teal" />
          Inclusive Learning Games
        </span>
      </div>

      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-purple-900/10"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #581c87 100%)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Educational & Sensory Games
              </h1>
            </div>
            <p className="text-purple-200 text-sm max-w-xl">
              Low-pressure cognitive games designed to reinforce working memory, executive function,
              and auditory grounding without timers or penalties.
            </p>
          </div>

          {/* Quick tab switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('beyond-life');
                setSearchParams({ tab: 'beyond-life' });
              }}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'beyond-life'
                  ? 'bg-amber-400 text-slate-950 font-black shadow-xs'
                  : 'text-amber-200 hover:text-white'
              }`}
            >
              🏙️ Beyond Life 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('memory');
                setSearchParams({ tab: 'memory' });
              }}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'memory' ? 'bg-white text-purple-950 font-bold shadow-xs' : 'text-purple-200 hover:text-white'
              }`}
            >
              ⭐ Constellation Match
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('sounds');
                setSearchParams({ tab: 'sounds' });
              }}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'sounds' ? 'bg-white text-purple-950 font-bold shadow-xs' : 'text-purple-200 hover:text-white'
              }`}
            >
              🎵 Sound Harmonizer
            </button>
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3 py-2 rounded-xl transition-all ${
                activeTab === 'catalog' ? 'bg-white text-purple-950 font-bold shadow-xs' : 'text-purple-200 hover:text-white'
              }`}
            >
              📚 All Games
            </button>
          </div>
        </div>
      </div>

      {/* GAME 0: BEYOND LIFE – REAL WORLD SIMULATOR (LAZY-LOADED 3D TOWN) */}
      {activeTab === 'beyond-life' && (
        <Suspense
          fallback={
            <div className="card py-16 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-bold text-text">Loading Beyond Life 3D Town…</p>
              <p className="text-xs text-text-light">
                Preparing accessible controls, Milo the guide, and safe streets
              </p>
            </div>
          }
        >
          <BeyondLifeSimulator />
        </Suspense>
      )}

      {/* GAME 1: CONSTELLATION MEMORY */}
      {activeTab === 'memory' && (
        <div className="card overflow-hidden border-2 border-purple-300/70 bg-card shadow-lg rounded-3xl">
          {/* Constellation Celestial Visual Banner */}
          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-purple-950">
            <img
              src="https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80"
              alt="Glowing starry celestial constellation night sky"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-950 via-purple-950/40 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300 mb-2">
                  <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  Cosmic Recall Mode
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight drop-shadow-md">
                  Constellation Memory Challenge
                </h2>
                <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-lg">
                  Match each pair of celestial symbols at your natural speed. No countdown timers or point penalties.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge badge-teal text-xs font-bold px-3 py-1.5 shadow-sm">
                  ⭐ {matchedPairs} of 6 Pairs
                </span>
                <button
                  onClick={resetGame}
                  className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all border border-white/25 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {gameWon ? (
              <div className="text-center py-12 space-y-4 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto text-amber-600">
                  <Trophy className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-2xl font-bold text-text">Splendid Memory Mastery!</h3>
                <p className="text-sm text-text-light max-w-md mx-auto">
                  You successfully matched all 6 constellation pairs. Your working memory and visual pattern recall are shining!
                </p>
                <button onClick={resetGame} className="btn btn-primary btn-md">
                  Play Another Round
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4 max-w-2xl mx-auto py-2">
                {cards.map((card, idx) => (
                  <button
                    key={card.id + '-' + idx}
                    onClick={() => handleCardClick(idx)}
                    disabled={card.flipped || card.matched}
                    className={`h-24 sm:h-28 rounded-2xl text-3xl flex items-center justify-center font-bold transition-all duration-300 border shadow-xs cursor-pointer ${
                      card.flipped || card.matched
                        ? 'bg-gradient-to-tr from-purple-700 to-fuchsia-600 text-white border-purple-800 scale-102 shadow-md'
                        : 'bg-purple-50/70 hover:bg-purple-100 text-transparent border-purple-200'
                    }`}
                    aria-label={card.flipped || card.matched ? `Card shows ${card.symbol}` : 'Hidden card'}
                  >
                    {card.flipped || card.matched ? card.symbol : '❓'}
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-xl p-3 bg-purple-50 border border-purple-200 text-xs text-text-light flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal flex-shrink-0" />
              <span>
                Accessibility Perk: No timers or penalties. Encourages neuroplastic working memory consolidation without adrenaline spikes.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* GAME 2: SENSORY SOUND HARMONIZER */}
      {activeTab === 'sounds' && (
        <div className="card overflow-hidden border-2 border-emerald-300/70 bg-card shadow-lg rounded-3xl">
          {/* Audio Chimes / Meditation Visual Banner */}
          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-emerald-950">
            <img
              src="https://images.unsplash.com/photo-1519638399535-1b036603ac77?auto=format&fit=crop&w=800&q=80"
              alt="Calming meditation chimes and acoustic sound harmony"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/40 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 text-white">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-emerald-300 mb-2">
                <Music className="w-3.5 h-3.5" />
                Pure Sine Frequencies
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight drop-shadow-md">
                Sensory Sound Harmonizer
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-lg">
                Tap any soothing tone below to ground your nervous system and dissolve sensory overload.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SOUND_CHIMES.map((chime, idx) => {
                const freqs = [432, 528, 174, 639];
                const isPlaying = activeSound === chime.name;
                return (
                  <div
                    key={chime.name}
                    className={`p-5 rounded-2xl border transition-all ${
                      isPlaying
                        ? 'border-emerald-600 bg-emerald-50 shadow-md ring-2 ring-emerald-300'
                        : 'border-border bg-card hover:bg-purple-50/30'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                          <Music className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-text">{chime.name}</h3>
                          <span className="badge badge-success text-[10px]">{chime.hz}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-text-light mb-4">{chime.desc}</p>
                    <button
                      onClick={() => playTone(freqs[idx], chime.name)}
                      className={`btn btn-sm w-full font-semibold text-xs flex items-center justify-center gap-1.5 ${
                        isPlaying ? 'btn-primary' : 'btn-outline'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isPlaying ? 'Playing Tone…' : 'Play Harmonic Tone'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl p-3 bg-emerald-50 border border-emerald-200 text-xs text-text-light flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>
                Sensory Tip: Pure sine tones help reset focus between rigorous math or science problem-solving sessions.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* CATALOG: ALL INCLUSIVE GAMES (Amazon Showcase Style) */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {GAMES_CATALOG.map((g) => {
            const Icon = g.icon;
            return (
              <div
                key={g.id}
                className="card card-interactive overflow-hidden flex flex-col justify-between border-2 border-purple-200/70 hover:border-purple-400 bg-card rounded-2xl shadow-md transition-all duration-300 group"
              >
                {/* 1. VISUAL HERO IMAGE BANNER (Amazon Product Showcase) */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-purple-950 flex-shrink-0">
                  <img
                    src={g.image}
                    alt={`${g.title} — ${g.category}`}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-950/85 via-transparent to-black/40 pointer-events-none" />

                  {/* Floating Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white border border-white/25 text-xs font-bold shadow-md">
                      <span className="text-sm">{g.emoji}</span>
                      <span>{g.category}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-purple-950 text-xs font-bold shadow-md border border-purple-200">
                      {g.recommended}
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 left-3 text-xs font-bold pointer-events-none">
                    <span className="bg-purple-900/85 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-purple-400/30 text-[11px] text-amber-300">
                      {g.badge}
                    </span>
                  </div>
                </div>

                {/* 2. CARD CONTENT & METRICS */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: g.bg }}
                      >
                        <Icon className="w-4 h-4" style={{ color: g.color }} />
                      </div>
                      <span className="text-xs font-bold text-teal tracking-wide uppercase">
                        {g.category}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-text group-hover:text-purple-700 transition-colors leading-snug">
                      {g.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-text-light line-clamp-2 leading-relaxed">
                      {g.desc}
                    </p>
                  </div>

                  {/* Feature Bullets */}
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/60 text-[11px]">
                    {g.features.map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 font-semibold border border-purple-100"
                      >
                        ✨ {f}
                      </span>
                    ))}
                  </div>

                  {/* Launch Button */}
                  <button
                    onClick={() => {
                      if (g.id === 'memory-stars') setActiveTab('memory');
                      if (g.id === 'sound-chimes') setActiveTab('sounds');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-sm btn-primary flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Launch & Play</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
