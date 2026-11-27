import {
  Type,
  Eye,
  Volume2,
  Accessibility,
  Trophy,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useProgress } from '../../hooks/useProgress';
import CompactThemeSelector from '../../components/CompactThemeSelector';

export default function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useAccessibility();
  const { earnAchievement } = useProgress();

  // Track that user customized settings
  const handleUpdate = (partial: Parameters<typeof updateSettings>[0]) => {
    updateSettings(partial);
    earnAchievement('settings-hero');
  };

  return (
    <div className="max-w-2xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-text">Settings</h1>
        <p className="text-text-light mt-1">
          Customize your learning experience. All preferences are saved automatically.
        </p>
      </div>

      {/* Text Size */}
      <section className="card" aria-labelledby="text-size-heading">
        <div className="flex items-start gap-3 mb-4">
          <Type className="w-5 h-5 text-teal mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="text-size-heading" className="font-semibold text-text">Text Size</h2>
            <p className="text-sm text-text-light">Choose the text size that is most comfortable for you.</p>
          </div>
        </div>
        <fieldset>
          <legend className="sr-only">Text size options</legend>
          <div className="grid grid-cols-3 gap-3">
            {([
              { value: 'default', label: 'Default', sample: 'text-sm' },
              { value: 'large', label: 'Large', sample: 'text-base' },
              { value: 'extra-large', label: 'Extra Large', sample: 'text-lg' },
            ] as const).map((option) => (
              <button
                key={option.value}
                className={`p-4 rounded-xl border-2 text-center transition-all ${settings.textSize === option.value
                  ? 'border-teal bg-sage/20'
                  : 'border-border hover:border-teal/30'
                  }`}
                onClick={() => handleUpdate({ textSize: option.value })}
                aria-pressed={settings.textSize === option.value}
              >
                <span className={`block ${option.sample} font-medium text-text mb-1`}>Aa</span>
                <span className="text-xs text-text-light">{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {/* Learning Space Mode: EchoVerse, LuminaSign, NeuroBloom */}
      <section className="card" aria-labelledby="experience-mode-heading">
        <div className="flex items-start gap-3 mb-4">
          <span className="text-xl leading-none mt-0.5" aria-hidden="true">🧭</span>
          <div>
            <h2 id="experience-mode-heading" className="font-semibold text-text">Learning Space</h2>
            <p className="text-sm text-text-light">
              Choose the learning experience that fits you best — switch anytime.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {([
            {
              value: 'blind-audio',
              emoji: '🎧',
              label: 'EchoVerse',
              desc: 'Voice-first learning, spoken AI Tutor, natural commands & audio missions',
            },
            {
              value: 'deaf-visual',
              emoji: '🤟',
              label: 'LuminaSign',
              desc: 'Visual-first gamified labs, ISL sign cues & captions always ON',
            },
            {
              value: 'neuro-calm',
              emoji: '🌿',
              label: 'NeuroBloom',
              desc: 'Calm focus view, bite-sized missions, breathing breaks & adaptive tips',
            },
          ] as const).map((opt) => {
            const active = (settings.experienceMode || 'neuro-calm') === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  handleUpdate({
                    experienceMode: opt.value,
                    screenReaderOptimized: opt.value === 'blind-audio' ? true : settings.screenReaderOptimized,
                    textToSpeech: opt.value === 'blind-audio' ? true : settings.textToSpeech,
                    captions: opt.value === 'deaf-visual' ? true : settings.captions,
                  })
                }
                aria-pressed={active}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-teal bg-sage/30 shadow-sm'
                    : 'border-border hover:border-teal/40 bg-card'
                }`}
              >
                <div className="text-2xl mb-1.5" aria-hidden="true">{opt.emoji}</div>
                <div className="text-sm font-extrabold text-text">{opt.label}</div>
                <div className="text-xs text-text-light mt-1 leading-snug">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme Mode */}
      <section className="card" aria-labelledby="theme-mode-heading">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="text-xl leading-none mt-0.5">🎨</span>
            <div>
              <h2 id="theme-mode-heading" className="font-semibold text-text">Color Theme</h2>
              <p className="text-sm text-text-light">Select your preferred learning aesthetic.</p>
            </div>
          </div>
          <CompactThemeSelector />
        </div>
      </section>

      {/* Visual Preferences */}
      <section className="card" aria-labelledby="visual-heading">
        <div className="flex items-start gap-3 mb-4">
          <Eye className="w-5 h-5 text-teal mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="visual-heading" className="font-semibold text-text">Visual Preferences</h2>
            <p className="text-sm text-text-light">Adjust how the interface looks.</p>
          </div>
        </div>
        <div className="space-y-4">
          <ToggleSetting
            label="High Contrast"
            description="Increases contrast between text and backgrounds."
            checked={settings.highContrast}
            onChange={(checked) => handleUpdate({ highContrast: checked })}
          />
          <ToggleSetting
            label="Reduced Motion"
            description="Stops animations and transitions across the entire platform."
            checked={settings.reducedMotion}
            onChange={(checked) => handleUpdate({ reducedMotion: checked })}
          />
          <ToggleSetting
            label="Dyslexia-Friendly & Calm Reading"
            description="Increases letter spacing, word spacing, and line height while turning off cursive italics and sparkles."
            checked={Boolean(settings.dyslexiaFriendly)}
            onChange={(checked) => handleUpdate({ dyslexiaFriendly: checked })}
          />
        </div>
      </section>

      {/* Audio & Speech */}
      <section className="card" aria-labelledby="audio-heading">
        <div className="flex items-start gap-3 mb-4">
          <Volume2 className="w-5 h-5 text-teal mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="audio-heading" className="font-semibold text-text">Audio & Speech</h2>
            <p className="text-sm text-text-light">
              Control text-to-speech and speech-to-text features.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <ToggleSetting
            label="Text-to-Speech"
            description="Show a 'Read Aloud' button in lessons to hear content spoken."
            checked={settings.textToSpeech}
            onChange={(checked) => handleUpdate({ textToSpeech: checked })}
            note={
              'speechSynthesis' in window
                ? undefined
                : 'Your browser may not support text-to-speech.'
            }
          />
          <ToggleSetting
            label="Captions"
            description="Display text captions for audio and video content."
            checked={settings.captions}
            onChange={(checked) => handleUpdate({ captions: checked })}
          />
          <ToggleSetting
            label="Speech-to-Text"
            description="Allow voice input for answering questions (browser support required)."
            checked={settings.speechToText}
            onChange={(checked) => handleUpdate({ speechToText: checked })}
            note={
              'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
                ? undefined
                : 'Your browser may not fully support speech recognition.'
            }
          />
        </div>
      </section>

      {/* Screen Reader */}
      <section className="card" aria-labelledby="sr-heading">
        <div className="flex items-start gap-3 mb-4">
          <Accessibility className="w-5 h-5 text-teal mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="sr-heading" className="font-semibold text-text">Screen Reader</h2>
            <p className="text-sm text-text-light">
              Additional optimizations for screen reader users.
            </p>
          </div>
        </div>
        <ToggleSetting
          label="Screen Reader Optimized"
          description="Add extra ARIA descriptions and simplified navigation landmarks."
          checked={settings.screenReaderOptimized}
          onChange={(checked) => handleUpdate({ screenReaderOptimized: checked })}
        />
      </section>

      {/* Gamification */}
      <section className="card" aria-labelledby="gamification-heading">
        <div className="flex items-start gap-3 mb-4">
          <Trophy className="w-5 h-5 text-teal mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="gamification-heading" className="font-semibold text-text">Achievements & Motivation</h2>
            <p className="text-sm text-text-light">
              Control how progress milestones are displayed.
            </p>
          </div>
        </div>
        <ToggleSetting
          label="Show Achievements"
          description="Display achievement badges on the dashboard and progress page."
          checked={settings.showAchievements}
          onChange={(checked) => handleUpdate({ showAchievements: checked })}
        />
      </section>

      {/* Info Notice */}
      <div className="flex items-start gap-3 p-4 bg-lavender/30 rounded-xl border border-lavender-dark/20">
        <Info className="w-5 h-5 text-purple-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-text-light">
          <p className="font-medium text-text mb-1">Your preferences are independent</p>
          <p>
            Accessibility settings are separate from your learning performance and recommendations.
            Adjusting these preferences will not affect your quiz scores, progress tracking, or
            the content you see. You are in control of your own experience.
          </p>
        </div>
      </div>

      {/* Reset */}
      <div className="flex justify-end">
        <button className="btn btn-ghost text-text-light" onClick={resetSettings}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}

// ---- Toggle Component ----

interface ToggleSettingProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  note?: string;
}

function ToggleSetting({ label, description, checked, onChange, note }: ToggleSettingProps) {
  const id = label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <label htmlFor={id} className="text-sm font-medium text-text cursor-pointer">
          {label}
        </label>
        <p className="text-xs text-text-light mt-0.5">{description}</p>
        {note && (
          <p className="text-xs text-warning mt-1 flex items-center gap-1">
            <Info className="w-3 h-3" aria-hidden="true" />
            {note}
          </p>
        )}
      </div>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-teal' : 'bg-border'
          }`}
        onClick={() => onChange(!checked)}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${checked ? 'translate-x-6' : 'translate-x-1'
            }`}
        />
      </button>
    </div>
  );
}
