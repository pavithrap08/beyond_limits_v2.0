import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X, Lightbulb, Volume2 } from 'lucide-react';

interface MissionModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  miloFeedback: string;
  hintText?: string;
  showHint?: boolean;
  onToggleHint?: () => void;
  onSpeakFeedback: () => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

/**
 * Shared accessible modal shell for all 5 Beyond Life mission flows
 * (Supermarket, Road Crossing, Bus Stop, Bank/ATM, Pharmacy & Clinic).
 */
export default function MissionModalShell({
  isOpen,
  onClose,
  ariaLabel,
  icon,
  title,
  subtitle,
  miloFeedback,
  hintText,
  showHint,
  onToggleHint,
  onSpeakFeedback,
  headerActions,
  children,
}: MissionModalShellProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className="bl-scope bl-modal-overlay"
    >
      <div className="bl-modal">
        {/* Unified Dark-Slate Header */}
        <div className="bl-modal-header">
          <div>
            <span className="bl-icon-badge" aria-hidden="true">
              {icon}
            </span>
            <div className="min-w-0">
              <h2 className="bl-modal-title">{title}</h2>
              <p className="bl-modal-subtitle">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            {onToggleHint && (
              <button
                type="button"
                onClick={onToggleHint}
                className="bl-header-btn"
              >
                <Lightbulb className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span className="hidden sm:inline">{showHint ? 'Hide Hint' : 'Milo Hint'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="bl-header-btn bl-header-btn-icon"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="bl-modal-body">
          {/* Unified Milo Guide Card */}
          <div className="bl-milo" role="status" aria-live="polite">
            <div className="bl-milo-main">
              <div className="bl-milo-avatar" aria-hidden="true">
                🐻
              </div>
              <div className="min-w-0">
                <p className="bl-milo-name">Milo · Guide</p>
                <p className="bl-milo-text">{miloFeedback}</p>
                {showHint && hintText && (
                  <p className="bl-milo-hint">💡 {hintText}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onSpeakFeedback}
              aria-label="Read Milo's message aloud"
              className="bl-btn bl-btn-accent bl-btn-icon shrink-0"
              title="Read aloud"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
