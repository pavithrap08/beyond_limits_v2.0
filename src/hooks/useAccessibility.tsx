import { useState, useEffect, useCallback, createContext, useContext, type ReactNode } from 'react';
import type { AccessibilitySettings } from '../types';

const defaultSettings: AccessibilitySettings = {
  theme: 'morning-sun',
  textSize: 'default',
  highContrast: false,
  reducedMotion: false,
  captions: true,
  textToSpeech: false,
  speechToText: false,
  screenReaderOptimized: false,
  showAchievements: true,
  dyslexiaFriendly: false,
  readingRuler: false,
  bionicReading: false,
};

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  updateSettings: (partial: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const stored = localStorage.getItem('bl-accessibility');
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  // Apply settings to document
  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;

    // Text size
    body.classList.remove('large-text', 'extra-large-text');
    if (settings.textSize === 'large') body.classList.add('large-text');
    if (settings.textSize === 'extra-large') body.classList.add('extra-large-text');

    // High contrast
    body.classList.toggle('high-contrast', settings.highContrast);

    // Theme (Morning Sun, Dreamy Night, Monochrome Mind)
    const currentTheme = settings.theme || 'morning-sun';
    body.classList.remove('theme-morning-sun', 'theme-dreamy-night', 'theme-monochrome-mind');
    body.classList.add(`theme-${currentTheme}`);
    html.classList.toggle('dark', currentTheme === 'dreamy-night');

    // Reduced motion (actually disables all CSS animations & transitions)
    body.classList.toggle('reduced-motion', settings.reducedMotion);
    if (settings.reducedMotion) {
      html.style.setProperty('--motion-duration', '0.01ms');
    } else {
      html.style.removeProperty('--motion-duration');
    }

    // Screen Reader Optimized mode (stronger focus rings, explicit link cues, hides decorative sparkles)
    body.classList.toggle('screen-reader-mode', settings.screenReaderOptimized);

    // Dyslexia-Friendly & Calm Reading spacing
    body.classList.toggle('dyslexia-friendly', Boolean(settings.dyslexiaFriendly));

    // Bionic / Eye-Anchor Reading Focus mode
    body.classList.toggle('bionic-reading', Boolean(settings.bionicReading));

    // Experience mode body classes (used by EchoVerse voice nav & LuminaSign earcon muting)
    const expMode = settings.experienceMode || 'neuro-calm';
    body.classList.toggle('mode-blind-audio', expMode === 'blind-audio');
    body.classList.toggle('mode-deaf-visual', expMode === 'deaf-visual');
    body.classList.toggle('mode-neuro-calm', expMode === 'neuro-calm');

    // Persist
    localStorage.setItem('bl-accessibility', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback((partial: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
  }, []);

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
}
