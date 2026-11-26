import { useVoiceNavigationContext, type VoiceCommandRule } from '../context/VoiceNavigationContext';

export type { VoiceCommandRule };

/**
 * Hook to access the unified Voice Navigation Context.
 * Ensures a single shared SpeechRecognition & SpeechSynthesis lifecycle
 * across the entire student application.
 */
export function useVoiceNavigation() {
  return useVoiceNavigationContext();
}
