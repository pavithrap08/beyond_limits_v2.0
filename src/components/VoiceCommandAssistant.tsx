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
  MessageSquare,
} from 'lucide-react';
import { useVoiceNavigation } from '../hooks/useVoiceNavigation';

export default function VoiceCommandAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const {
    isListening,
    isSpeaking,
    transcript,
    feedback,
    error,
    isSupported,
    dialogueState,
    startListening,
    stopListening,
    executeCommand,
    resetDialogue,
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
      {/* Floating Action Button (Always Accessible in Student Space) */}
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
              : isSpeaking
              ? 'bg-amber-600 text-white ring-4 ring-amber-200'
              : 'bg-purple-700 hover:bg-purple-800 text-white hover:scale-105'
          }`}
          aria-label={
            isListening
              ? 'Listening for command. Click to stop'
              : isSpeaking
              ? 'Assistant speaking. Click to pause'
              : 'Start voice navigation command'
          }
          title="Voice Command Assistant"
        >
          {isListening ? (
            <>
              <span className="absolute -inset-1 rounded-full bg-purple-500/30 animate-ping pointer-events-none" />
              <Mic className="w-7 h-7 text-white animate-pulse" />
            </>
          ) : isSpeaking ? (
            <Volume2 className="w-7 h-7 text-white animate-bounce" />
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
                <h3 id="voice-assistant-title" className="font-bold text-sm text-white flex items-center gap-1.5">
                  <span>Voice Navigation</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/40 border border-purple-300/30">
                    Conversational
                  </span>
                </h3>
                <p className="text-[11px] text-purple-200">Interactive natural speech pattern matching</p>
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
                    : isSpeaking
                    ? 'bg-amber-500 text-white ring-4 ring-amber-200 shadow-lg'
                    : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                }`}
                aria-label={isListening ? 'Click to stop listening' : 'Click to start listening'}
              >
                {isListening ? (
                  <Mic className="w-8 h-8 text-white animate-pulse" />
                ) : isSpeaking ? (
                  <Volume2 className="w-8 h-8 text-white" />
                ) : (
                  <Mic className="w-7 h-7" />
                )}
              </button>

              <div aria-live="polite" className="text-xs">
                {isListening ? (
                  <p className="font-bold text-teal flex items-center justify-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block"></span>
                    Listening... Speak your command
                  </p>
                ) : isSpeaking ? (
                  <p className="font-bold text-amber-700 flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block"></span>
                    Assistant is speaking...
                  </p>
                ) : (
                  <p className="text-text-light">
                    {isSupported
                      ? 'Speak naturally or say "I wanna learn course today"'
                      : 'Voice input not supported in this browser'}
                  </p>
                )}
              </div>
            </div>

            {/* Conversational Dialogue Prompt Banner */}
            {dialogueState === 'awaiting_subject' && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-fuchsia-500/10 to-indigo-500/10 border-2 border-purple-400 text-xs space-y-2 animate-fade-in shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-purple-900">
                    <MessageSquare className="w-4 h-4 text-purple-600" />
                    <span>Which subject would you like to learn?</span>
                  </div>
                  <button
                    onClick={resetDialogue}
                    className="text-text-light hover:text-red-600 p-0.5 rounded cursor-pointer"
                    title="Cancel dialog"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-purple-700">
                  Say your subject aloud hands-free, or tap a button below:
                </p>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {[
                    { label: '📐 Mathematics', command: 'math' },
                    { label: '🪐 Science', command: 'science' },
                    { label: '📖 English', command: 'english' },
                    { label: '💻 Digital Literacy', command: 'digital' },
                    { label: '🌱 Life Skills', command: 'life skills' },
                    { label: '🎨 Creative Arts', command: 'art' },
                  ].map((sub) => (
                    <button
                      key={sub.command}
                      onClick={() => executeCommand(sub.command)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-purple-200 hover:bg-purple-100 hover:border-purple-400 font-semibold text-text text-[11px] text-left transition-all cursor-pointer shadow-xs"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {dialogueState === 'awaiting_game' && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs space-y-2 animate-fade-in shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                    <span>Which game would you like to play?</span>
                  </div>
                  <button
                    onClick={resetDialogue}
                    className="text-text-light hover:text-red-600 p-0.5 rounded cursor-pointer"
                    title="Cancel dialog"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {[
                    { label: '⭐ Memory Stars', command: 'memory' },
                    { label: '🔔 Sound Chimes', command: 'sound chimes' },
                    { label: '✨ Word Spark', command: 'word spark' },
                    { label: '🔷 Geometric Quest', command: 'shapes' },
                  ].map((g) => (
                    <button
                      key={g.command}
                      onClick={() => executeCommand(g.command)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-200 hover:bg-amber-100 font-semibold text-text text-[11px] text-left transition-all cursor-pointer shadow-xs"
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {dialogueState === 'awaiting_opportunity' && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs space-y-2 animate-fade-in shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>Which scheme or opportunity?</span>
                  </div>
                  <button
                    onClick={resetDialogue}
                    className="text-text-light hover:text-red-600 p-0.5 rounded cursor-pointer"
                    title="Cancel dialog"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {[
                    { label: '💼 4% Quota Jobs', command: 'jobs' },
                    { label: '🦽 Free ADIP Devices', command: 'adip' },
                    { label: '🎓 Scholarships', command: 'scholarships' },
                    { label: '💰 Concessional Loans', command: 'loans' },
                  ].map((o) => (
                    <button
                      key={o.command}
                      onClick={() => executeCommand(o.command)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-100 font-semibold text-text text-[11px] text-left transition-all cursor-pointer shadow-xs"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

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

            {/* Conversational Pattern Suggestions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
                  <Command className="w-3.5 h-3.5 text-teal" />
                  <span>Conversational Patterns:</span>
                </p>
                <span className="text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full font-mono font-bold">
                  Alt + V
                </span>
              </div>

              <div className="grid grid-cols-1 gap-1.5 text-xs">
                {[
                  {
                    label: '💡 "I wanna learn course today"',
                    desc: 'Opens courses and asks for subject',
                    phrase: 'i wanna learn course today',
                  },
                  {
                    label: '📐 "I wanna learn math today"',
                    desc: 'Directly opens Mathematics lesson',
                    phrase: 'i wanna learn math today',
                  },
                  {
                    label: '🪐 "I wanna learn science today"',
                    desc: 'Directly opens Our Planet Earth',
                    phrase: 'i wanna learn science today',
                  },
                  {
                    label: '🎮 "Play sensory games"',
                    desc: 'Opens games and asks which to play',
                    phrase: 'play sensory games',
                  },
                  {
                    label: '💼 "Show government schemes & jobs"',
                    desc: 'Opens 4% quota, ADIP, and scholarships',
                    phrase: 'government schemes',
                  },
                  {
                    label: '📖 "Read section aloud"',
                    desc: 'Hands-free voice reader inside lesson',
                    phrase: 'read section',
                  },
                  {
                    label: '🧭 "Where am I?"',
                    desc: 'Orientation for blind learners',
                    phrase: 'where am i',
                  },
                ].map((item) => (
                  <button
                    key={item.phrase}
                    onClick={() => executeCommand(item.phrase)}
                    className="p-2.5 rounded-xl border border-purple-200/80 bg-purple-50/40 hover:bg-purple-100 hover:border-purple-300 text-text text-left transition-all text-xs flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-text">{item.label}</div>
                      <div className="text-[10px] text-text-light">{item.desc}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-purple-400 group-hover:text-purple-700 transition-transform group-hover:translate-x-0.5 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* All Commands Help Accordion */}
            {showHelp && (
              <div className="pt-3 border-t border-border space-y-2 text-xs animate-fade-in">
                <p className="font-bold text-text">Spoken Voice Intent Catalog:</p>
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
                      <p className="text-[10px] text-text-light mt-0.5">{rule.description}</p>
                      <p className="text-[10px] text-purple-700 font-mono mt-0.5">
                        Keywords: {rule.keywords.slice(0, 3).join(', ')}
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
            <span>Interactive multi-turn speech recognition with Web Audio earcons.</span>
          </div>
        </div>
      )}
    </>
  );
}
