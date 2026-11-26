import { useState, useEffect } from 'react';
import { X, Wind, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { playEarcon } from '../context/VoiceNavigationContext';

interface BreathingBreakModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const PHASE_CONFIG: Record<BreathPhase, { label: string; seconds: number; scale: string; tip: string }> = {
  inhale: {
    label: 'Breathe In Gently...',
    seconds: 4,
    scale: 'scale-125',
    tip: 'Fill your lungs slowly through your nose',
  },
  hold: {
    label: 'Hold Softly...',
    seconds: 2,
    scale: 'scale-125',
    tip: 'Relax your shoulders and jaw',
  },
  exhale: {
    label: 'Breathe Out Slowly...',
    seconds: 4,
    scale: 'scale-90',
    tip: 'Let go of any rush or tension',
  },
};

export default function BreathingBreakModal({ isOpen, onClose }: BreathingBreakModalProps) {
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [phaseSec, setPhaseSec] = useState(4);
  const [totalSecLeft, setTotalSecLeft] = useState(60);
  const [cycles, setCycles] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    setPhase('inhale');
    setPhaseSec(4);
    setTotalSecLeft(60);
    setCycles(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const interval = window.setInterval(() => {
      setTotalSecLeft((prev) => (prev > 0 ? prev - 1 : 0));

      setPhaseSec((prev) => {
        if (prev > 1) return prev - 1;
        setPhase((curPhase) => {
          const nextPhase: BreathPhase =
            curPhase === 'inhale' ? 'hold' : curPhase === 'hold' ? 'exhale' : 'inhale';
          if (nextPhase === 'inhale') {
            setCycles((c) => c + 1);
            if (soundOn) playEarcon('listening');
          }
          setPhaseSec(PHASE_CONFIG[nextPhase].seconds);
          return nextPhase;
        });
        return 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isOpen, soundOn]);

  if (!isOpen) return null;

  const current = PHASE_CONFIG[phase];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathing-modal-title"
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 sm:p-8 text-white shadow-2xl border-2 border-purple-400/50 relative text-center space-y-6"
        style={{ background: 'linear-gradient(145deg, #160c2a 0%, #241142 50%, #1e1b4b 100%)' }}
      >
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSoundOn((s) => !s)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-purple-100 inline-flex items-center gap-1.5 cursor-pointer"
            aria-label={soundOn ? 'Mute calm chime' : 'Enable calm chime'}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5 text-amber-300" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundOn ? 'Chime ON' : 'Muted'}</span>
          </button>

          <button
            autoFocus
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer"
            aria-label="Close breathing break"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
            <Wind className="w-3.5 h-3.5" />
            Sensory Reset • {totalSecLeft}s
          </span>
          <h2 id="breathing-modal-title" className="text-xl sm:text-2xl font-black text-white">
            Take a Calm Breathing Break 🌿
          </h2>
          <p className="text-xs text-purple-200">
            No rush, Champ. Follow the glowing circle at your own pace.
          </p>
        </div>

        {/* Expanding / Contracting Breathing Circle */}
        <div className="py-6 flex items-center justify-center">
          <div
            className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 border-emerald-300/80 shadow-xl transition-transform duration-1000 ease-in-out ${current.scale}`}
            style={{
              background: 'radial-gradient(circle, rgba(52, 211, 153, 0.38) 0%, rgba(124, 58, 237, 0.45) 100%)',
            }}
            role="status"
            aria-live="polite"
          >
            <span className="text-3xl font-black text-white">{phaseSec}</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 mt-0.5">
              {phase}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-base font-extrabold text-amber-300">{current.label}</p>
          <p className="text-xs text-purple-200">{current.tip}</p>
          {cycles > 0 && (
            <p className="text-[11px] text-emerald-300 font-bold pt-1">
              ✨ {cycles} calm breath cycle{cycles > 1 ? 's' : ''} completed!
            </p>
          )}
        </div>

        <button
          onClick={onClose}
          className="btn bg-amber-400 hover:bg-amber-300 text-slate-950 font-black w-full py-3 rounded-2xl shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>I Feel Ready — Back to Learning!</span>
        </button>
      </div>
    </div>
  );
}
