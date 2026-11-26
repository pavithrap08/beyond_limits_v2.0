import { useEffect, useState } from 'react';
import {
  Palette,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  AlertCircle,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import type { ArtSubmission, ArtStats } from '../../types';
import { STATUS_CONFIG } from '../../components/art/CreatorSubmissionsList';

const STATUS_FILTERS = [
  { key: 'ALL', label: 'All Submissions' },
  { key: 'PENDING_REVIEW', label: 'Pending Review' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'CHANGES_REQUESTED', label: 'Changes Requested' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'LISTED_FOR_SALE', label: 'Listed for Sale' },
  { key: 'SOLD', label: 'Sold' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function AdminArtSubmissionsPage() {
  const [submissions, setSubmissions] = useState<ArtSubmission[]>([]);
  const [stats, setStats] = useState<ArtStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Review modal state
  const [selectedSubmission, setSelectedSubmission] = useState<ArtSubmission | null>(null);
  const [approvedPriceInput, setApprovedPriceInput] = useState<string>('');
  const [adminFeedbackInput, setAdminFeedbackInput] = useState<string>('');
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [submissionsData, statsData] = await Promise.all([
        api.adminGetArtSubmissions(activeFilter),
        api.adminGetArtStats(),
      ]);
      setSubmissions(submissionsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load admin art data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeFilter]);

  useEffect(() => {
    if (!selectedSubmission) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeReviewModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSubmission]);

  const openReviewModal = (item: ArtSubmission) => {
    setSelectedSubmission(item);
    setApprovedPriceInput(
      item.approvedPrice ? String(item.approvedPrice) : String(item.suggestedPrice)
    );
    setAdminFeedbackInput(item.adminFeedback || '');
    setModalError(null);
    setModalSuccess(null);
  };

  const closeReviewModal = () => {
    setSelectedSubmission(null);
    setModalError(null);
    setModalSuccess(null);
  };

  const handleAdminAction = async (action: string) => {
    if (!selectedSubmission) return;
    setModalError(null);
    setModalSuccess(null);

    const priceNum = parseFloat(approvedPriceInput);

    if (action === 'APPROVE') {
      if (isNaN(priceNum) || priceNum <= 0) {
        setModalError('Please enter a valid final approved price in INR (minimum ₹1).');
        return;
      }
      if (priceNum > 5000) {
        setModalError('Final approved selling price cannot exceed ₹5,000.');
        return;
      }
    }

    if ((action === 'REJECT' || action === 'REQUEST_CHANGES') && !adminFeedbackInput.trim()) {
      setModalError('Feedback message is required when rejecting or requesting changes.');
      return;
    }

    // Notice when price is modified
    if (action === 'APPROVE' && priceNum !== selectedSubmission.suggestedPrice && !adminFeedbackInput.trim()) {
      setModalError('Please provide a brief feedback note explaining why the suggested price was adjusted.');
      return;
    }

    setActionInProgress(action);
    try {
      const updated = await api.adminReviewArtSubmission(selectedSubmission.id, {
        action,
        approvedPrice: action === 'APPROVE' ? priceNum : undefined,
        adminFeedback: adminFeedbackInput.trim() || undefined,
      });

      setSelectedSubmission(updated);
      setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setModalSuccess(`Submission updated to ${updated.status} successfully!`);

      // Refresh stats
      const newStats = await api.adminGetArtStats();
      setStats(newStats);

      setTimeout(() => {
        closeReviewModal();
      }, 1200);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update submission status');
    } finally {
      setActionInProgress(null);
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      s.creatorName.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div
        className="rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-purple-900/10"
        style={{
          background: 'linear-gradient(135deg, #3b0764 0%, #581c87 50%, #4338ca 100%)',
        }}
      >
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold mb-3">
            <Palette className="w-3.5 h-3.5 text-purple-200" />
            ArtAbility Curation & Approval Workspace
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Art & Craft Submissions Management
          </h1>
          <p className="text-purple-200 text-sm mt-1 max-w-2xl">
            Verify student craft quality, check safety standards, approve or revise suggested selling prices (max ₹5,000),
            and manage active marketplace releases.
          </p>
        </div>
      </div>

      {/* Stats Counter Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="card p-3.5 bg-card text-center border-border">
            <span className="text-[11px] text-text-light font-bold uppercase tracking-wider block">Total</span>
            <span className="text-2xl font-black text-text">{stats.total}</span>
          </div>
          <div className="card p-3.5 bg-amber-100/70 dark:bg-amber-950/50 text-center border-2 border-amber-400">
            <span className="text-[11px] text-amber-950 dark:text-amber-200 font-black uppercase tracking-wider block">Pending</span>
            <span className="text-2xl font-black text-amber-950 dark:text-amber-300">{stats.pendingReview}</span>
          </div>
          <div className="card p-3.5 bg-blue-50 dark:bg-blue-950/40 text-center border-2 border-blue-300">
            <span className="text-[11px] text-blue-950 dark:text-blue-200 font-black uppercase tracking-wider block">In Review</span>
            <span className="text-2xl font-black text-blue-900 dark:text-blue-300">{stats.underReview}</span>
          </div>
          <div className="card p-3.5 bg-orange-50 dark:bg-orange-950/40 text-center border-2 border-orange-300">
            <span className="text-[11px] text-orange-950 dark:text-orange-200 font-black uppercase tracking-wider block">Changes</span>
            <span className="text-2xl font-black text-orange-900 dark:text-orange-300">{stats.changesRequested}</span>
          </div>
          <div className="card p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-center border-2 border-emerald-300">
            <span className="text-[11px] text-emerald-950 dark:text-emerald-200 font-black uppercase tracking-wider block">Approved</span>
            <span className="text-2xl font-black text-emerald-900 dark:text-emerald-300">{stats.approved}</span>
          </div>
          <div className="card p-3.5 bg-purple-50 dark:bg-purple-950/40 text-center border-2 border-purple-300">
            <span className="text-[11px] text-purple-950 dark:text-purple-200 font-black uppercase tracking-wider block">Listed</span>
            <span className="text-2xl font-black text-purple-900 dark:text-purple-300">{stats.listedForSale}</span>
          </div>
          <div className="card p-3.5 bg-teal/10 text-center border-teal/20">
            <span className="text-[11px] text-teal font-bold uppercase tracking-wider block">Sold</span>
            <span className="text-2xl font-black text-teal">{stats.sold}</span>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" />
            <input
              type="text"
              placeholder="Search by title, creator name, or craft category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === f.key
                  ? 'bg-purple-900 text-white shadow-xs'
                  : 'bg-neutral-100 text-text-light hover:bg-neutral-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions Table / Cards */}
      {loading ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-text-light text-sm">Loading submissions...</p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto text-2xl">
            📦
          </div>
          <h3 className="text-lg font-bold text-text">No Submissions Found</h3>
          <p className="text-sm text-text-light max-w-md mx-auto">
            {searchQuery
              ? `No items match "${searchQuery}".`
              : `There are currently no submissions with status "${activeFilter}".`}
          </p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 border-b border-border text-text-light uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">Craft / Artwork</th>
                  <th className="p-4">Creator</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Suggested Price</th>
                  <th className="p-4">Approved Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSubmissions.map((item) => {
                  const config = STATUS_CONFIG[item.status] || STATUS_CONFIG.PENDING_REVIEW;
                  const StatusIcon = config.icon;

                  return (
                    <tr key={item.id} className="hover:bg-purple-50/20 transition-colors">
                      {/* Product Preview & Title */}
                      <td className="p-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-14 h-14 rounded-lg overflow-hidden bg-neutral-100 border border-border shrink-0">
                            <img
                              src={item.imageUrls}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-text text-sm line-clamp-1">{item.title}</p>
                            <span className="text-[11px] text-text-light">
                              Submitted {new Date(item.submittedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Creator */}
                      <td className="p-4">
                        <div className="font-medium text-text">{item.creatorName}</div>
                        <span className="text-[10px] text-text-light">ID #{item.creatorId}</span>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 text-[11px] font-semibold">
                          {item.category.replace(/_/g, ' ')}
                        </span>
                      </td>

                      {/* Suggested Price */}
                      <td className="p-4 font-bold text-text">₹{item.suggestedPrice}</td>

                      {/* Approved Price */}
                      <td className="p-4">
                        {item.approvedPrice ? (
                          <span className="font-extrabold text-purple-900 text-sm">
                            ₹{item.approvedPrice}
                          </span>
                        ) : (
                          <span className="text-text-light italic">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold text-[11px] border ${config.bg} ${config.color}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          <span>{config.label}</span>
                        </span>
                      </td>

                      {/* Review Action Button */}
                      <td className="p-4 text-right">
                        <button
                          onClick={() => openReviewModal(item)}
                          className="btn btn-sm btn-primary text-xs px-3 py-1.5"
                        >
                          Review & Action
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADMIN REVIEW & VERIFICATION MODAL */}
      {selectedSubmission && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-purple-100 p-6 sm:p-8 space-y-6 relative">
            <button
              onClick={closeReviewModal}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100 text-text-light hover:text-text transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="border-b border-border pb-3">
              <span className="badge badge-lavender text-xs mb-1.5 inline-block">
                Admin Quality & Price Verification
              </span>
              <h2 id="review-modal-title" className="text-xl font-bold text-text">
                {selectedSubmission.title}
              </h2>
              <div className="flex items-center gap-3 text-xs text-text-light mt-1">
                <span>Creator: <strong>{selectedSubmission.creatorName}</strong></span>
                <span>·</span>
                <span>Category: <strong>{selectedSubmission.category}</strong></span>
                <span>·</span>
                <span>Current Status: <strong className="text-purple-700">{selectedSubmission.status}</strong></span>
              </div>
            </div>

            {/* Alert / Feedback message */}
            {modalError && (
              <div className="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}
            {modalSuccess && (
              <div className="p-3.5 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{modalSuccess}</span>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              {/* Image Preview */}
              <div className="rounded-2xl overflow-hidden border border-border bg-neutral-100 aspect-4/3">
                <img
                  src={selectedSubmission.imageUrls}
                  alt={selectedSubmission.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Specifications */}
              <div className="space-y-3 text-xs text-text">
                <div>
                  <h4 className="font-bold text-text-light uppercase tracking-wider text-[10px] mb-1">
                    Description & Artisan Story
                  </h4>
                  <p className="leading-relaxed bg-neutral-50 p-2.5 rounded-xl border border-border/60">
                    {selectedSubmission.description}
                  </p>
                </div>

                {selectedSubmission.materialsUsed && (
                  <div>
                    <h4 className="font-bold text-text-light uppercase tracking-wider text-[10px] mb-0.5">
                      Materials Used
                    </h4>
                    <p className="font-medium">{selectedSubmission.materialsUsed}</p>
                  </div>
                )}

                {selectedSubmission.dimensions && (
                  <div>
                    <h4 className="font-bold text-text-light uppercase tracking-wider text-[10px] mb-0.5">
                      Dimensions / Size
                    </h4>
                    <p className="font-medium">{selectedSubmission.dimensions}</p>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-950 space-y-1">
                  <div className="flex justify-between items-center">
                    <span>Creator Suggested Price:</span>
                    <strong className="text-base font-bold">₹{selectedSubmission.suggestedPrice}</strong>
                  </div>
                  {selectedSubmission.approvedPrice && (
                    <div className="flex justify-between items-center text-purple-900 font-extrabold pt-1 border-t border-purple-200">
                      <span>Current Approved Price:</span>
                      <strong className="text-base font-extrabold">₹{selectedSubmission.approvedPrice}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Admin Verification & Pricing Controls */}
            <div className="p-5 rounded-2xl bg-neutral-50 border border-border space-y-4">
              <h3 className="font-bold text-sm text-text flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-purple-700" />
                Admin Pricing & Curation Authority
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Final Approved Price Input */}
                <div>
                  <label htmlFor="approved-price-input" className="block text-xs font-bold text-text mb-1">
                    Final Approved Selling Price (INR ₹) <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-text-light">
                      ₹
                    </span>
                    <input
                      id="approved-price-input"
                      type="number"
                      min="1"
                      max="5000"
                      step="1"
                      value={approvedPriceInput}
                      onChange={(e) => setApprovedPriceInput(e.target.value)}
                      placeholder="e.g. 450"
                      className="w-full pl-7 pr-3 py-2 rounded-xl border border-border bg-white text-sm font-bold focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <span className="text-[10px] text-text-light mt-1 block">
                    Strict rule: Selling price cannot exceed ₹5,000.
                  </span>
                </div>

                {/* Admin Feedback Input */}
                <div>
                  <label htmlFor="admin-feedback-input" className="block text-xs font-bold text-text mb-1">
                    Admin Feedback / Correction Notes
                  </label>
                  <textarea
                    id="admin-feedback-input"
                    rows={2}
                    value={adminFeedbackInput}
                    onChange={(e) => setAdminFeedbackInput(e.target.value)}
                    placeholder="Provide constructive feedback, reason for rejection/change, or price adjustment notes..."
                    className="w-full p-2.5 rounded-xl border border-border bg-white text-xs focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-[10px] text-text-light block">
                    Required when requesting changes, rejecting, or revising price.
                  </span>
                </div>
              </div>

              {/* Action Buttons Grid */}
              <div className="pt-3 border-t border-border flex flex-wrap gap-2 justify-end items-center">
                <button
                  type="button"
                  onClick={() => handleAdminAction('UNDER_REVIEW')}
                  disabled={actionInProgress !== null}
                  className="btn btn-sm btn-outline text-xs"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mark Under Review</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAdminAction('REQUEST_CHANGES')}
                  disabled={actionInProgress !== null}
                  className="btn btn-sm btn-secondary text-xs"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-orange-600" />
                  <span>Request Changes</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAdminAction('REJECT')}
                  disabled={actionInProgress !== null}
                  className="btn btn-sm btn-ghost text-xs text-error hover:bg-error/10"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAdminAction('APPROVE')}
                  disabled={actionInProgress !== null}
                  className="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve & Set Price</span>
                </button>

                {/* Publishing controls */}
                {(selectedSubmission.status === 'APPROVED' || selectedSubmission.status === 'LISTED_FOR_SALE') && (
                  <>
                    {selectedSubmission.status !== 'LISTED_FOR_SALE' ? (
                      <button
                        type="button"
                        onClick={() => handleAdminAction('PUBLISH')}
                        disabled={actionInProgress !== null}
                        className="btn btn-sm btn-primary text-xs font-bold"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                        <span>Publish to Marketplace</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAdminAction('MARK_SOLD')}
                          disabled={actionInProgress !== null}
                          className="btn btn-sm bg-teal hover:bg-teal-dark text-white text-xs font-bold"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Mark as Sold</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminAction('DELIST')}
                          disabled={actionInProgress !== null}
                          className="btn btn-sm btn-ghost text-xs text-neutral-600 hover:bg-neutral-100"
                        >
                          <span>Delist from Active Market</span>
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
