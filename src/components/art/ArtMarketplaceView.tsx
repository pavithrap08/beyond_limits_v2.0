import { useState, useEffect } from 'react';
import {
  Search,
  Tag,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  Eye,
  X,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import type { ArtSubmission } from '../../types';

const CATEGORIES: { key: string; label: string; icon: string }[] = [
  { key: 'ALL', label: 'All Crafts & Art', icon: '🎨' },
  { key: 'DRAWINGS_PAINTINGS', label: 'Drawings & Paintings', icon: '🖼️' },
  { key: 'POTTERY_CLAY', label: 'Pottery & Clay', icon: '🏺' },
  { key: 'CANDLES', label: 'Handmade Candles', icon: '🕯️' },
  { key: 'CRAFTS_DECORATIVE', label: 'Decorative Crafts', icon: '🧵' },
  { key: 'JEWELLERY', label: 'Handmade Jewellery', icon: '💍' },
  { key: 'OTHER', label: 'Other Creations', icon: '✨' },
];

export default function ArtMarketplaceView({ onOpenUpload }: { onOpenUpload?: () => void }) {
  const [listings, setListings] = useState<ArtSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [includeSold, setIncludeSold] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ArtSubmission | null>(null);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryContact, setInquiryContact] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const data = await api.getMarketplaceListings({
        category: selectedCategory,
        search: searchQuery,
        includeSold,
      });
      setListings(data);
    } catch (err) {
      console.error('Failed to fetch marketplace listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, includeSold]);

  // Keyboard accessibility: close modal on Escape
  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      setSelectedItem(null);
      setInquiryName('');
      setInquiryContact('');
      setInquiryMessage('');
    }, 2800);
  };

  const getCategoryLabel = (cat: string) => {
    const found = CATEGORIES.find((c) => c.key === cat);
    return found ? `${found.icon} ${found.label}` : cat;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Marketplace Banner */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-purple-900/10"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Verified Artisan Community
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">ArtAbility Marketplace</h2>
            <p className="text-purple-200 text-sm max-w-xl mt-1">
              Explore authentic handmade crafts, pottery, paintings, candles, and decorative items created by our student artisans.
              Every item is quality-verified and priced under ₹5,000.
            </p>
          </div>

          {onOpenUpload && (
            <button
              onClick={onOpenUpload}
              className="btn bg-white text-purple-900 hover:bg-purple-50 font-bold px-5 py-2.5 rounded-xl shadow-md self-start md:self-auto shrink-0 flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-purple-700" />
              <span>Sell Your Craft</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" />
            <input
              type="text"
              placeholder="Search by title, materials, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </form>

          <label className="flex items-center gap-2 text-xs font-medium text-text cursor-pointer select-none shrink-0 self-end sm:self-center">
            <input
              type="checkbox"
              checked={includeSold}
              onChange={(e) => setIncludeSold(e.target.checked)}
              className="rounded accent-purple-700 w-4 h-4"
            />
            <span>Include sold items</span>
          </label>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategory === cat.key
                  ? 'bg-purple-900 text-white shadow-xs'
                  : 'bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200/50'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-text-light text-sm">Loading verified marketplace items...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto text-2xl">
            🎨
          </div>
          <h3 className="text-lg font-bold text-text">No Products Found</h3>
          <p className="text-sm text-text-light max-w-md mx-auto">
            {searchQuery
              ? `No items match "${searchQuery}". Try clearing search or selecting a different craft category.`
              : 'Be the first artisan to submit your handmade craft or painting to ArtAbility!'}
          </p>
          {onOpenUpload && (
            <button onClick={onOpenUpload} className="btn btn-primary btn-sm mx-auto">
              Submit Your Artwork
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => {
            const isSold = item.status === 'SOLD';
            const price = item.approvedPrice || item.suggestedPrice;

            return (
              <div
                key={item.id}
                className="card p-0 overflow-hidden border border-border hover:shadow-lg transition-all duration-200 flex flex-col group bg-card"
              >
                {/* Image Container */}
                <div className="relative aspect-4/3 w-full bg-neutral-100 overflow-hidden">
                  <img
                    src={item.imageUrls}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-purple-900 shadow-sm backdrop-blur-xs flex items-center gap-1">
                      {getCategoryLabel(item.category)}
                    </span>
                  </div>
                  {isSold && (
                    <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider shadow-md">
                        ✓ Sold Out
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-bold text-base text-text group-hover:text-purple-700 transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      <span className="text-base font-extrabold text-purple-900 shrink-0">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <p className="text-xs text-text-light line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    {item.materialsUsed && (
                      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-text-light">
                        <Tag className="w-3 h-3 text-teal shrink-0" />
                        <span className="truncate">{item.materialsUsed}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer Card */}
                  <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-900 font-bold text-[10px] flex items-center justify-center shrink-0">
                        {item.creatorDisplayName.charAt(0)}
                      </div>
                      <span className="text-xs font-medium text-text truncate">
                        {item.creatorDisplayName}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedItem(item)}
                      className="btn btn-sm btn-outline text-xs px-3 py-1.5 inline-flex items-center gap-1 hover:bg-purple-900 hover:text-white hover:border-purple-900"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Item Detail & Modular Purchase/Inquiry Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-art-title"
        >
          <div className="bg-card rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-border p-6 sm:p-8 space-y-6 relative">
            <button
              autoFocus
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100 text-text-light hover:text-text transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="rounded-2xl overflow-hidden border border-border bg-neutral-100 aspect-square">
                <img
                  src={selectedItem.imageUrls}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-900 mb-2">
                    {getCategoryLabel(selectedItem.category)}
                  </span>
                  <h3 id="modal-art-title" className="text-xl font-bold text-text">
                    {selectedItem.title}
                  </h3>
                  <div className="mt-2 text-2xl font-extrabold text-purple-900">
                    ₹{(selectedItem.approvedPrice || selectedItem.suggestedPrice).toLocaleString('en-IN')}
                  </div>
                  <p className="text-xs text-text-light">
                    Verified artisan listing · Includes standard packaging
                  </p>
                </div>

                <div className="space-y-2 text-xs text-text">
                  <p className="leading-relaxed">{selectedItem.description}</p>
                  {selectedItem.materialsUsed && (
                    <p>
                      <strong>Materials:</strong> {selectedItem.materialsUsed}
                    </p>
                  )}
                  {selectedItem.dimensions && (
                    <p>
                      <strong>Dimensions / Specs:</strong> {selectedItem.dimensions}
                    </p>
                  )}
                  <p>
                    <strong>Artisan:</strong> {selectedItem.creatorDisplayName} (Inclusive Studio Member)
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-purple-50 text-[11px] text-purple-900 border border-purple-200/60 space-y-1">
                  <p className="font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Admin Quality & Price Guarantee
                  </p>
                  <p className="text-purple-800">
                    This product was hand-checked and approved by the Beyond Limits curation team. Maximum listing price is capped at ₹5,000.
                  </p>
                </div>
              </div>
            </div>

            {/* Modular Purchase / Reservation Flow */}
            <div className="pt-4 border-t border-border">
              {inquirySent ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>
                    Inquiry sent successfully! Our administrative team will connect you with order & delivery details.
                  </span>
                </div>
              ) : selectedItem.status === 'SOLD' ? (
                <div className="p-4 rounded-2xl bg-neutral-100 text-text-light text-sm font-medium text-center">
                  This handcrafted item has already been purchased. Explore our other artisan creations!
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-purple-700" />
                    Inquire or Reserve this Handcrafted Piece
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="p-2.5 rounded-xl border border-border text-xs focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Contact Email or Phone"
                      value={inquiryContact}
                      onChange={(e) => setInquiryContact(e.target.value)}
                      className="p-2.5 rounded-xl border border-border text-xs focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Optional message (e.g., questions about shipping, custom requests)..."
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border text-xs focus:ring-2 focus:ring-purple-500"
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(null)}
                      className="btn btn-ghost btn-sm text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm text-xs px-5 flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Send Purchase Inquiry</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
