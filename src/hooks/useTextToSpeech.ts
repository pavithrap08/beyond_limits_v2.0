import { useState, useCallback, useEffect, useRef } from 'react';

interface TextToSpeechState {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
}

export function useTextToSpeech() {
  const [state, setState] = useState<TextToSpeechState>(() => ({
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    isSpeaking: false,
    isPaused: false,
  }));
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () =>
      setState((prev) => ({ ...prev, isSpeaking: true, isPaused: false }));
    utterance.onend = () =>
      setState((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));
    utterance.onerror = () =>
      setState((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const pause = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setState((prev) => ({ ...prev, isPaused: true }));
    }
  }, []);

  const resume = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume();
      setState((prev) => ({ ...prev, isPaused: false }));
    }
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setState((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));
    }
  }, []);

  return { ...state, speak, pause, resume, stop };
}
