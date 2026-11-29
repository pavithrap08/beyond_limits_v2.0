import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';

interface SensoryFidgetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type FidgetMode = 'popit' | 'ripples';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hue: number;
}

const POP_ROWS = [
  { name: 'Mint', unpopped: 'linear-gradient(145deg, #34d399, #059669)', popped: '#064e3b' },
  { name: 'Sky', unpopped: 'linear-gradient(145deg, #38bdf8, #0284c7)', popped: '#0c4a6e' },
  { name: 'Lavender', unpopped: 'linear-gradient(145deg, #c084fc, #7e22ce)', popped: '#3b0764' },
  { name: 'Amber', unpopped: 'linear-gradient(145deg, #fbbf24, #d97706)', popped: '#78350f' },
];

const COLS = 6;
const TOTAL_BUBBLES = POP_ROWS.length * COLS;
const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export default function SensoryFidgetDrawer({ isOpen, onClose }: SensoryFidgetDrawerProps) {
  const [mode, setMode] = useState<FidgetMode>('popit');
  const [muted, setMuted] = useState(false);
  const [popped, setPopped] = useState<boolean[]>(() => Array(TOTAL_BUBBLES).fill(false));
  const [totalPops, setTotalPops] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const getAudioCtx = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playPopSound = useCallback(
    (isPoppingIn: boolean, pitchIdx: number) => {
      if (mutedRef.current) return;
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const base = isPoppingIn ? 240 + pitchIdx * 24 : 180 + pitchIdx * 18;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(isPoppingIn ? base * 1.9 : base * 0.72, now + 0.065);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } catch {
        // Ignore audio errors
      }
    },
    [getAudioCtx]
  );

  const playChimeSound = useCallback(
    (normX: number) => {
      if (mutedRef.current) return;
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const noteIdx = Math.min(PENTATONIC_HZ.length - 1, Math.floor(normX * PENTATONIC_HZ.length));
        const freq = PENTATONIC_HZ[noteIdx];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.58);
      } catch {
        // Ignore audio errors
      }
    },
    [getAudioCtx]
  );

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Zen Ripples canvas animation loop
  useEffect(() => {
    if (!isOpen || mode !== 'ripples') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = () => {
      rafId = requestAnimationFrame(render);
      const w = canvas.width;
      const h = canvas.height;

      // Deep tranquil water gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#042f2e');
      bg.addColorStop(1, '#0f172a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Update and draw ripples
      const next: Ripple[] = [];
      for (const r of ripplesRef.current) {
        r.radius += 1.65;
        r.alpha *= 0.972;
        if (r.alpha > 0.02 && r.radius < r.maxRadius) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${r.hue}, 85%, 72%, ${r.alpha})`;
          ctx.lineWidth = 2.4;
          ctx.stroke();

          if (r.radius > 14) {
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius * 0.62, 0, Math.PI * 2);
            ctx.strokeStyle = `hsla(${r.hue + 25}, 90%, 82%, ${r.alpha * 0.55})`;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
          next.push(r);
        }
      }
      ripplesRef.current = next;
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const poppedCount = popped.filter(Boolean).length;
  const allPopped = poppedCount === TOTAL_BUBBLES;

  const toggleBubble = (idx: number) => {
    const nextVal = !popped[idx];
    setPopped((prev) => {
      const copy = [...prev];
      copy[idx] = nextVal;
      return copy;
    });
    setTotalPops((c) => c + 1);
    playPopSound(nextVal, idx % COLS);
  };

  const resetBoard = () => {
    setPopped(Array(TOTAL_BUBBLES).fill(false));
    playPopSound(false, 2);
  };

  const spawnRipple = (e: React.PointerEvent<HTMLCanvasElement>, playSound: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    ripplesRef.current.push({
      x,
      y,
      radius: 4,
      maxRadius: 115,
      alpha: 0.9,
      hue: 165 + Math.round(normX * 95),
    });
    if (playSound) playChimeSound(normX);
  };

  return createPortal(
    <aside
      role="dialog"
      aria-label="NeuroBloom Sensory Fidget Corner"
      className="fixed bottom-5 right-5 z-[9999] w-[350px] max-w-[calc(100vw-2rem)] rounded-3xl overflow-hidden shadow-2xl border-2 border-emerald-400/75"
      style={{
        background: 'linear-gradient(165deg, #064e3b 0%, #0f172a 58%, #3b0764 100%)',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/15 bg-black/25">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-400 text-slate-950 text-sm font-black shadow-sm shrink-0">
            🫧
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
              <span>Sensory Calm Corner</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            </h3>
            <p className="text-[11px] text-emerald-200 truncate">
              NeuroBloom 30-Second Reset
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute fidget sounds' : 'Mute fidget sounds'}
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sensory Calm Corner"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="px-4 pt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode('popit')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            mode === 'popit'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-white/15'
          }`}
        >
          🫧 Rainbow Pop-It
        </button>
        <button
          type="button"
          onClick={() => setMode('ripples')}
          className={`flex-1 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            mode === 'ripples'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'bg-white/10 text-emerald-100 hover:bg-white/20 border border-white/15'
          }`}
        >
          🌊 Zen Ripples
        </button>
      </div>

      {/* Toy Stage */}
      <div className="p-4 space-y-3">
        {mode === 'popit' ? (
          <>
            <div className="p-3 rounded-2xl bg-black/35 border border-white/15 space-y-2.5">
              {POP_ROWS.map((row, rIdx) => (
                <div key={row.name} className="grid grid-cols-6 gap-2">
                  {Array.from({ length: COLS }).map((_, cIdx) => {
                    const idx = rIdx * COLS + cIdx;
                    const isPopped = popped[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleBubble(idx)}
                        aria-pressed={isPopped}
                        aria-label={`${row.name} bubble ${cIdx + 1} ${isPopped ? 'popped' : 'ready'}`}
                        className="aspect-square rounded-full transition-all duration-150 cursor-pointer active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                        style={{
                          background: isPopped ? row.popped : row.unpopped,
                          transform: isPopped ? 'scale(0.86)' : 'scale(1)',
                          boxShadow: isPopped
                            ? 'inset 0 4px 8px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.18)'
                            : '0 4px 10px rgba(0,0,0,0.35), inset 0 2px 4px rgba(255,255,255,0.45)',
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100">
              <span>
                {allPopped ? (
                  <strong className="text-amber-300">✨ All 24 popped! Flip to go again!</strong>
                ) : (
                  <>
                    Popped: <strong className="text-white">{poppedCount}/{TOTAL_BUBBLES}</strong> · Total: <strong className="text-amber-300">{totalPops}</strong>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={resetBoard}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold cursor-pointer border border-white/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Flip Board</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="relative rounded-2xl overflow-hidden border border-teal-400/40 shadow-inner">
              <canvas
                ref={canvasRef}
                width={318}
                height={200}
                onPointerDown={(e) => spawnRipple(e, true)}
                onPointerMove={(e) => {
                  if (e.buttons === 1) spawnRipple(e, false);
                }}
                className="w-full h-[200px] block cursor-pointer touch-none"
              />
              <div className="pointer-events-none absolute bottom-2 left-3 right-3 text-center text-[11px] font-semibold text-teal-100/80">
                Tap or gently glide across the pond to make calm ripples ✨
              </div>
            </div>
          </>
        )}
      </div>
    </aside>,
    document.body
  );
}
