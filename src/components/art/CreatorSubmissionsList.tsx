import { useState, useEffect } from 'react';
import {
  Clock,
  Eye,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Sparkles,
  Edit3,
  Trash2,
  Tag,
  DollarSign,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import type { ArtSubmission, ArtSubmissionStatus } from '../../types';

interface CreatorSubmissionsListProps {
  onEditSubmission: (submission: ArtSubmission) => void;
  onOpenUpload: () => void;
}

export const STATUS_CONFIG: Record<
  ArtSubmissionStatus,
  { label: string; color: string; bg: string; icon: any; step: number; desc: string }
> = {
  PENDING_REVIEW: {
    label: 'Pending Review',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-100 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/50',
    icon: Clock,
    step: 1,
    desc: 'Submitted and waiting for administrator verification queue.',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    color: 'text-blue-700 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700/50',
    icon: Eye,
    step: 2,
    desc: 'An administrator is actively examining the craftsmanship, category, and pricing details.',
  },
  CHANGES_REQUESTED: {
    label: 'Changes Requested',
    color: 'text-orange-700 dark:text-orange-400',
    bg: 'bg-orange-100 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700/50',
    icon: AlertCircle,
    step: 2,
    desc: 'The administrator requested corrections or additional information before approval.',
  },
  APPROVED: {
    label: 'Approved & Verified',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/50',
    icon: CheckCircle2,
    step: 3,
    desc: 'Quality and final selling price confirmed by admin. Ready for marketplace release.',
  },
  REJECTED: {
    label: 'Submission Declined',
    color: 'text-rose-700 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700/50',
    icon: XCircle,
    step: 0,
    desc: 'Submission was not accepted according to safety or product guidelines.',
  },
  LISTED_FOR_SALE: {
    label: 'Listed in Marketplace',
    color: 'text-purple-700 dark:text-purple-400',
    bg: 'bg-purple-100 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700/50',
    icon: ShoppingBag,
    step: 4,
    desc: 'Live on the ArtAbility Marketplace for community discovery and purchase.',
  },
  SOLD: {
    label: 'Sold Out',
    color: 'text-teal dark:text-teal',
    bg: 'bg-teal/10 border-teal/30',
    icon: Sparkles,
    step: 5,
    desc: 'Product successfully purchased by a community buyer.',
  },
};

export default function CreatorSubmissionsList({
  onEditSubmission,
  onOpenUpload,
}: CreatorSubmissionsListProps) {
  const [submissions, setSubmissions] = useState<ArtSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchMySubmissions = async () => {
    setLoading(true);
    try {
      const data = await api.getMyArtSubmissions();
      setSubmissions(data);
    } catch (err) {
      console.error('Failed to load creator submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to withdraw this submission?')) return;
    setDeletingId(id);
    try {
      await api.deleteArtSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete submission');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="card text-center py-16">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-text-light text-sm">Loading your submissions portfolio...</p>
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="card text-center py-16 space-y-4 max-w-xl mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto text-3xl">
          📦
        </div>
        <div>
          <h3 className="text-lg font-bold text-text">No Artwork Submitted Yet</h3>
          <p className="text-sm text-text-light mt-1">
            You haven't submitted any creative work to ArtAbility. Submit your drawings, pottery, handmade candles, crafts, or jewellery!
          </p>
        </div>
        <button onClick={onOpenUpload} className="btn btn-primary btn-sm mx-auto">
          Submit New Artwork / Craft
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-text">My ArtAbility Submissions ({submissions.length})</h2>
          <p className="text-xs text-text-light">
            Track verification progress, admin reviews, and marketplace listing statuses.
          </p>
        </div>
        <button onClick={onOpenUpload} className="btn btn-primary btn-sm flex items-center gap-1.5">
          <span>+ Submit Another Craft</span>
        </button>
      </div>

      <div className="space-y-4">
        {submissions.map((item) => {
          const config = STATUS_CONFIG[item.status] || STATUS_CONFIG.PENDING_REVIEW;
          const StatusIcon = config.icon;
          const canEdit = item.status === 'CHANGES_REQUESTED' || item.status === 'PENDING_REVIEW';
          const canDelete = item.status === 'PENDING_REVIEW';
          const priceChanged =
            item.approvedPrice && item.approvedPrice !== item.suggestedPrice;

          return (
            <div
              key={item.id}
              className="card p-5 border border-border hover:shadow-md transition-shadow bg-white space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Thumbnail & Title */}
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 border border-border shrink-0">
                    <img src={item.imageUrls} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-purple-700 uppercase tracking-wider">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    <h3 className="text-base font-bold text-text">{item.title}</h3>
                    <p className="text-xs text-text-light line-clamp-2 max-w-lg">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-text-light pt-0.5">
                      <span>Submitted: {new Date(item.submittedAt).toLocaleDateString()}</span>
                      {item.materialsUsed && <span>· Materials: {item.materialsUsed}</span>}
                    </div>
                  </div>
                </div>

                {/* Status Badge & Pricing Box */}
                <div className="flex flex-col sm:items-end justify-between gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.color}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{config.label}</span>
                  </span>

                  <div className="text-left sm:text-right">
                    <div className="text-xs text-text-light">
                      Suggested Price:{' '}
                      <strong className="text-text font-bold">₹{item.suggestedPrice}</strong>
                    </div>
                    {item.approvedPrice && (
                      <div className="text-sm font-extrabold text-purple-900 flex items-center sm:justify-end gap-1">
                        <span>Approved Selling Price:</span>
                        <span>₹{item.approvedPrice}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Progress Bar for Positive Lifecycle */}
              {item.status !== 'REJECTED' && (
                <div className="pt-2">
                  <div className="grid grid-cols-4 gap-2 text-[10px] text-text-light font-semibold mb-1">
                    <div className={`text-center ${config.step >= 1 ? 'text-purple-800 font-bold' : ''}`}>
                      1. Submitted
                    </div>
                    <div className={`text-center ${config.step >= 2 ? 'text-purple-800 font-bold' : ''}`}>
                      2. Under Review
                    </div>
                    <div className={`text-center ${config.step >= 3 ? 'text-purple-800 font-bold' : ''}`}>
                      3. Approved & Priced
                    </div>
                    <div className={`text-center ${config.step >= 4 ? 'text-purple-800 font-bold' : ''}`}>
                      4. Live in Market
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-500"
                      style={{
                        width: `${(Math.min(config.step, 4) / 4) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Admin Feedback Box */}
              {item.adminFeedback && (
                <div
                  className={`p-3.5 rounded-xl text-xs space-y-1 ${
                    item.status === 'CHANGES_REQUESTED'
                      ? 'bg-orange-50 border border-orange-200 text-orange-950'
                      : item.status === 'REJECTED'
                      ? 'bg-rose-50 border border-rose-200 text-rose-950'
                      : 'bg-purple-50 border border-purple-200 text-purple-950'
                  }`}
                >
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-purple-700" />
                    Admin Feedback & Instructions:
                  </p>
                  <p className="italic leading-relaxed">&ldquo;{item.adminFeedback}&rdquo;</p>
                  {priceChanged && (
                    <p className="text-[11px] font-semibold text-purple-800 pt-1">
                      ℹ️ Note: The admin adjusted your selling price to ₹{item.approvedPrice} to match marketplace benchmarks.
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 border-t border-border flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] text-text-light italic">{config.desc}</span>

                <div className="flex items-center gap-2">
                  {canEdit && (
                    <button
                      onClick={() => onEditSubmission(item)}
                      className="btn btn-sm btn-outline text-xs px-3 py-1.5 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit & Resubmit</span>
                    </button>
                  )}

                  {canDelete && (
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      className="btn btn-sm btn-ghost text-xs text-error hover:bg-error/10 px-2.5 py-1.5 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Withdraw</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
