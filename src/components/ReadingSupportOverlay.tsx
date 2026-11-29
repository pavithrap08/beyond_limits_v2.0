import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';

/**
 * Renders text with Eye-Anchor ("Bionic") bolding on the opening letters of each word
 * to help dyslexic and ADHD readers track lines faster without skipping.
 */
export function BionicText({ text, enabled }: { text: string; enabled: boolean }) {
  if (!enabled) return <>{text}</>;

  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, idx) => {
        if (!token || /^\s+$/.test(token)) {
          return <span key={idx}>{token}</span>;
        }
        // Preserve leading punctuation/emoji before bolding word stem
        const match = token.match(/^([^A-Za-z0-9]*)([A-Za-z0-9]+)(.*)$/);
        if (!match) return <span key={idx}>{token}</span>;
        const [, prefix, core, suffix] = match;
        const boldLen = core.length <= 2 ? 1 : core.length <= 4 ? 2 : Math.ceil(core.length * 0.45);
        return (
          <span key={idx}>
            {prefix}
            <strong className="font-extrabold text-text">{core.slice(0, boldLen)}</strong>
            {core.slice(boldLen)}
            {suffix}
          </span>
        );
      })}
    </>
  );
}

const BAND_HALF_HEIGHT = 30; // 60px crystal-clear reading strip

/**
 * Global horizontal Reading Ruler overlay that follows the pointer smoothly at 60fps.
 * Softly dims lines above and below the current line to prevent visual crowding & line-skipping.
 */
export default function ReadingSupportOverlay() {
  const { settings, updateSettings } = useAccessibility();
  const topShadeRef = useRef<HTMLDivElement | null>(null);
  const bandRef = useRef<HTMLDivElement | null>(null);
  const bottomShadeRef = useRef<HTMLDivElement | null>(null);

  const isRulerOn = Boolean(settings.readingRuler);

  useEffect(() => {
    if (!isRulerOn) return;

    const updateY = (clientY: number) => {
      const clampedY = Math.max(BAND_HALF_HEIGHT, Math.min(window.innerHeight - BAND_HALF_HEIGHT, clientY));
      const topH = Math.max(0, clampedY - BAND_HALF_HEIGHT);
      const bottomTop = clampedY + BAND_HALF_HEIGHT;

      if (topShadeRef.current) topShadeRef.current.style.height = `${topH}px`;
      if (bandRef.current) bandRef.current.style.top = `${topH}px`;
      if (bottomShadeRef.current) bottomShadeRef.current.style.top = `${bottomTop}px`;
    };

    // Start comfortably near upper-middle of screen
    updateY(Math.round(window.innerHeight * 0.42));

    const onMouseMove = (e: MouseEvent) => updateY(e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updateY(e.touches[0].clientY);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        updateSettings({ readingRuler: false });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isRulerOn, updateSettings]);

  if (!isRulerOn) return null;

  return createPortal(
    <>
      {/* Dimmed region above the reading line */}
      <div
        ref={topShadeRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[9990] bg-slate-950/25 transition-[height] duration-75 ease-out"
        style={{ height: '38vh' }}
      />

      {/* Crystal-clear Reading Guide Strip */}
      <div
        ref={bandRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 z-[9991] border-y-2 border-amber-400/90 bg-amber-200/10 shadow-[0_0_24px_rgba(251,191,36,0.25)] transition-[top] duration-75 ease-out"
        style={{ top: '38vh', height: `${BAND_HALF_HEIGHT * 2}px` }}
      />

      {/* Dimmed region below the reading line */}
      <div
        ref={bottomShadeRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 bottom-0 z-[9990] bg-slate-950/25 transition-[top] duration-75 ease-out"
        style={{ top: 'calc(38vh + 60px)' }}
      />

      {/* Floating Quick-Off Pill */}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[9995] flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/90 text-white border border-amber-400/80 shadow-xl text-xs font-bold">
        <span>📖 Reading Ruler ON</span>
        <span className="text-slate-300 hidden sm:inline">· Move cursor to guide line</span>
        <button
          type="button"
          onClick={() => updateSettings({ readingRuler: false })}
          aria-label="Turn off Reading Ruler"
          className="ml-1 p-0.5 rounded-full bg-white/15 hover:bg-amber-400 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </>,
    document.body
  );
}
