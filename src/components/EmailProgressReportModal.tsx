import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Mail, Send, X, CheckCircle2, Copy, ExternalLink, AlertCircle } from 'lucide-react';

export interface EmailReportResult {
  sent: boolean;
  mode: string;
  recipient: string;
  subject: string;
  studentName: string;
  plainText: string;
  htmlPreview: string;
  smtpConfigured: boolean;
  message: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  studentName: string;
  defaultEmail: string;
  onSend: (toEmail: string, note: string) => Promise<EmailReportResult>;
}

export default function EmailProgressReportModal({
  open,
  onClose,
  studentName,
  defaultEmail,
  onSend,
}: Props) {
  const [toEmail, setToEmail] = useState(defaultEmail);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<EmailReportResult | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toEmail.trim() || !toEmail.includes('@')) {
      setError('Please enter a valid recipient email address.');
      return;
    }
    setSending(true);
    setError('');
    try {
      const res = await onSend(toEmail.trim(), note.trim());
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Could not reach the mail server. Make sure the Spring Boot backend is running.');
    } finally {
      setSending(false);
    }
  };

  const handleCopyText = () => {
    if (!result?.plainText) return;
    navigator.clipboard?.writeText(result.plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const mailtoHref = result
    ? `mailto:${encodeURIComponent(result.recipient)}?subject=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.plainText)}`
    : '#';

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-report-title"
    >
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal/15 text-teal flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 id="email-report-title" className="text-lg font-bold text-text">
                Email Progress Report
              </h2>
              <p className="text-xs text-text-light">
                Send {studentName}&apos;s learning &amp; Beyond Life report to a parent, guardian, or student
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-light hover:text-text hover:bg-surface-hover cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-email-input" className="block text-xs font-bold text-text mb-1.5">
              Recipient Email (Parent / Guardian / Student)
            </label>
            <input
              id="report-email-input"
              type="email"
              required
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              placeholder="parent@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-text text-sm focus:outline-none focus:ring-2 focus:ring-teal"
            />
          </div>

          <div>
            <label htmlFor="report-note-input" className="block text-xs font-bold text-text mb-1.5">
              Optional Encouraging Note
            </label>
            <textarea
              id="report-note-input"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Wonderful consistency this week — especially in Beyond Life Supermarket math!"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-text text-sm focus:outline-none focus:ring-2 focus:ring-teal resize-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
              Close
            </button>
            <button
              type="submit"
              disabled={sending}
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Preparing & Sending...' : 'Send Progress Email'}</span>
            </button>
          </div>
        </form>

        {result && (
          <div className="space-y-3 pt-3 border-t border-border">
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
                result.sent
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.message}</span>
            </div>

            <div className="rounded-xl border border-border bg-bg p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-text">Report Summary Preview</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="text-xs font-semibold text-teal hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy Text'}</span>
                  </button>
                  <a
                    href={mailtoHref}
                    className="text-xs font-semibold text-purple-700 hover:underline inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Mail App</span>
                  </a>
                </div>
              </div>
              <pre className="text-xs text-text-light whitespace-pre-wrap font-mono leading-relaxed max-h-48 overflow-y-auto">
                {result.plainText}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
