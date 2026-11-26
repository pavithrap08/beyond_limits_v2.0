import { useAccessibility } from '../hooks/useAccessibility';
import type { AppTheme } from '../types';

interface ThemeOption {
  id: AppTheme;
  emoji: string;
  label: string;
  tooltip: string;
}

const THEMES: ThemeOption[] = [
  {
    id: 'morning-sun',
    emoji: '☀️',
    label: 'Morning Sun',
    tooltip: 'Morning Sun: Warm, bright daytime learning theme',
  },
  {
    id: 'dreamy-night',
    emoji: '🌙',
    label: 'Dreamy Night',
    tooltip: 'Dreamy Night: Calming, starlit dark purple theme',
  },
  {
    id: 'monochrome-mind',
    emoji: '⚫',
    label: 'Monochrome Mind',
    tooltip: 'Monochrome Mind: Distraction-free high-contrast focus theme',
  },
];

export default function CompactThemeSelector() {
  const { settings, updateSettings } = useAccessibility();
  const currentTheme: AppTheme = settings.theme || 'morning-sun';

  return (
    <div
      role="group"
      aria-label="Theme selector"
      className="inline-flex items-center gap-1 p-1 rounded-2xl bg-card border-2 border-border shadow-2xs select-none"
    >
      {THEMES.map((t) => {
        const isSelected = currentTheme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => updateSettings({ theme: t.id })}
            title={t.tooltip}
            aria-pressed={isSelected}
            aria-label={`${t.label} theme`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs transition-all cursor-pointer ${
              isSelected
                ? 'bg-purple-900 text-white font-black shadow-xs border-2 border-purple-950 scale-102'
                : 'bg-transparent text-text hover:bg-purple-100/70 border-2 border-transparent font-bold'
            }`}
          >
            <span className="text-sm leading-none" aria-hidden="true">
              {t.emoji}
            </span>
            <span className="text-[11px] whitespace-nowrap">
              {t.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
