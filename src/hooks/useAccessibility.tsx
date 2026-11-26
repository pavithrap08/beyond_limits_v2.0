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

    // Reduced motion
    if (settings.reducedMotion) {
      html.style.setProperty('--motion-duration', '0.01ms');
    } else {
      html.style.removeProperty('--motion-duration');
    }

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
