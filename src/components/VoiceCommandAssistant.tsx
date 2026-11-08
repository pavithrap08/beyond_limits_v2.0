import { useState } from 'react';
import {
  Mic,
  Sparkles,
  X,
  Volume2,
  HelpCircle,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  Command,
} from 'lucide-react';
import { useVoiceNavigation } from '../hooks/useVoiceNavigation';

export default function VoiceCommandAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const {
    isListening,
    transcript,
    feedback,
    error,
    isSupported,
    startListening,
    stopListening,
    executeCommand,
    commandRules,
  } = useVoiceNavigation();

  const handleToggleListening = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <>
      {/* Floating Action Button (Always Accessible) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 print:hidden">
        {/* Helper Tooltip pill when closed */}
        {!isOpen && (
          <button
            onClick={() => {
              setIsOpen(true);
              startListening();
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-900/90 text-white text-xs font-semibold shadow-lg backdrop-blur-sm border border-purple-400/30 hover:bg-purple-900 transition-all cursor-pointer"
            aria-label="Click to speak a voice command"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Voice Navigate</span>
          </button>
        )}

        {/* Primary Mic Trigger Button */}
        <button
          onClick={handleToggleListening}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 cursor-pointer relative ${
            isListening
              ? 'bg-gradient-to-tr from-purple-700 via-fuchsia-600 to-pink-500 text-white ring-4 ring-purple-300 scale-105'
              : 'bg-purple-700 hover:bg-purple-800 text-white hover:scale-105'
          }`}
          aria-label={isListening ? 'Listening for command. Click to stop' : 'Start voice navigation command'}
          title="Voice Command Assistant"
        >
          {isListening ? (
            <>
              <span className="absolute -inset-1 rounded-full bg-purple-500/30 animate-ping pointer-events-none" />
              <Mic className="w-7 h-7 text-white animate-pulse" />
            </>
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </button>
      </div>

      {/* Expanded Voice Command Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-assistant-title"
          className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] rounded-3xl bg-white border border-purple-200 shadow-2xl overflow-hidden animate-fade-in text-text"
        >
          {/* Header */}
          <div
            className="p-4 sm:p-5 text-white flex items-center justify-between"
            style={{
              background: 'linear-gradient(135deg, #2e0854 0%, #4c1d95 60%, #6d28d9 100%)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Mic className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 id="voice-assistant-title" className="font-bold text-sm text-white">
                  Voice Navigation
                </h3>
                <p className="text-[11px] text-purple-200">Say what you want to learn</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowHelp(!showHelp)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-purple-200 hover:text-white hover:bg-white/10"
                title="View all voice commands"
                aria-label="View all voice commands"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  stopListening();
                  setIsOpen(false);
                  setShowHelp(false);
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-purple-200 hover:text-white hover:bg-white/10"
                title="Close voice panel"
                aria-label="Close voice panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* Listening Status & Mic Trigger */}
            <div className="text-center py-2 space-y-2">
              <button
                onClick={handleToggleListening}
                className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                  isListening
                    ? 'bg-purple-600 text-white ring-4 ring-purple-200 shadow-lg animate-pulse'
                    : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                }`}
                aria-label={isListening ? 'Click to stop listening' : 'Click to start listening'}
              >
                {isListening ? <Mic className="w-8 h-8 text-white" /> : <Mic className="w-7 h-7" />}
              </button>

              <div aria-live="polite" className="text-xs">
                {isListening ? (
                  <p className="font-bold text-teal flex items-center justify-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block"></span>
                    Listening for your command...
                  </p>
                ) : (
                  <p className="text-text-light">
                    {isSupported ? 'Click the microphone or choose a quick shortcut' : 'Select a destination below'}
                  </p>
                )}
              </div>
            </div>

            {/* Live Feedback / Transcript */}
            {(transcript || feedback || error) && (
              <div
                className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                  error
                    ? 'bg-red-50 border border-red-200 text-red-800'
                    : 'bg-purple-50 border border-purple-200 text-purple-900'
                }`}
                aria-live="assertive"
              >
                {transcript && (
                  <p className="font-medium">
                    <span className="text-text-light font-normal">Heard: </span>
                    &ldquo;{transcript}&rdquo;
                  </p>
                )}
                {feedback && (
                  <p className="font-bold flex items-center gap-1 text-teal">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{feedback}</span>
                  </p>
                )}
                {error && (
                  <p className="flex items-start gap-1 text-red-700">
                    <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </p>
                )}
              </div>
            )}

            {/* Quick Click-or-Speak Command Chips */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
                  <Command className="w-3.5 h-3.5 text-teal" />
                  <span>Try Saying or Click:</span>
                </p>
                <span className="text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full font-mono font-bold">
                  Alt + V
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: '🗣️ Continue Learning', phrase: 'continue learning' },
                  { label: '📖 Read Section', phrase: 'read section' },
                  { label: '⏭️ Next Section', phrase: 'next section' },
                  { label: '🧭 Where Am I?', phrase: 'where am i' },
                  { label: '🎮 Games', phrase: 'games' },
                  { label: '🎨 Art Studio', phrase: 'art studio' },
                  { label: '📐 Math / Algebra', phrase: 'math' },
                  { label: '🪐 Solar System', phrase: 'science' },
                  { label: '📊 My Progress', phrase: 'progress' },
                  { label: '⚙️ Accessibility', phrase: 'settings' },
                ].map((chip) => (
                  <button
                    key={chip.phrase}
                    onClick={() => executeCommand(chip.phrase)}
                    className="p-2 rounded-xl border border-purple-200/80 bg-purple-50/50 hover:bg-purple-100 hover:border-purple-300 text-text text-left font-medium transition-all text-[11px] flex items-center justify-between group cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <ArrowRight className="w-3 h-3 text-purple-400 group-hover:text-purple-700 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* All Commands Help Accordion */}
            {showHelp && (
              <div className="pt-3 border-t border-border space-y-2 text-xs animate-fade-in">
                <p className="font-bold text-text">Spoken Voice Command Directory:</p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {commandRules.map((rule) => (
                    <div
                      key={rule.destinationName}
                      className="p-2 rounded-lg bg-gray-50 border border-gray-200 text-[11px]"
                    >
                      <div className="font-bold text-teal flex items-center justify-between">
                        <span>&rarr; {rule.destinationName}</span>
                        <span className="text-[10px] text-text-light font-mono font-normal">
                          {rule.path}
                        </span>
                      </div>
                      <p className="text-[10px] text-text-light mt-0.5">
                        Phrases: {rule.keywords.slice(0, 3).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="p-3 bg-purple-50/70 border-t border-border text-[11px] text-text-light text-center flex items-center justify-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-teal" />
            <span>Spoken speech feedback gives audible confirmation on every step.</span>
          </div>
        </div>
      )}
    </>
  );
}
