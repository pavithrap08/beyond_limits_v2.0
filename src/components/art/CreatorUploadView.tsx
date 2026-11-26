import { useState, useEffect } from 'react';
import {
  Upload,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Info,
  Image as ImageIcon,
} from 'lucide-react';
import { api } from '../../services/apiClient';
import type { ArtSubmission, ArtSubmissionPayload, ArtCategory } from '../../types';

interface CreatorUploadViewProps {
  initialArtworkImage?: string | null;
  editingSubmission?: ArtSubmission | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

const CATEGORIES = [
  { value: 'DRAWINGS_PAINTINGS', label: 'Drawings & Paintings', desc: 'Digital artwork, sketches, acrylic, watercolor' },
  { value: 'POTTERY_CLAY', label: 'Pottery & Clay Products', desc: 'Handcrafted vases, mugs, terracotta planters' },
  { value: 'CANDLES', label: 'Handmade Candles', desc: 'Soy candles, aromatherapy, carved wax lights' },
  { value: 'CRAFTS_DECORATIVE', label: 'Crafts & Decorative Items', desc: 'Macramé, wood carvings, wall hangings, dreamcatchers' },
  { value: 'JEWELLERY', label: 'Handmade Jewellery', desc: 'Beaded necklaces, clay earrings, woven bracelets' },
  { value: 'OTHER', label: 'Other Creative Products', desc: 'Unique handmade accessories and creative work' },
];

export default function CreatorUploadView({
  initialArtworkImage,
  editingSubmission,
  onSuccess,
  onCancel,
}: CreatorUploadViewProps) {
  const [title, setTitle] = useState(editingSubmission?.title || '');
  const [description, setDescription] = useState(editingSubmission?.description || '');
  const [category, setCategory] = useState(editingSubmission?.category || 'DRAWINGS_PAINTINGS');
  const [imageUrls, setImageUrls] = useState(editingSubmission?.imageUrls || initialArtworkImage || '');
  const [suggestedPrice, setSuggestedPrice] = useState<string>(
    editingSubmission?.suggestedPrice ? String(editingSubmission.suggestedPrice) : ''
  );
  const [materialsUsed, setMaterialsUsed] = useState(editingSubmission?.materialsUsed || '');
  const [dimensions, setDimensions] = useState(editingSubmission?.dimensions || '');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialArtworkImage && !imageUrls) {
      setImageUrls(initialArtworkImage);
    }
  }, [initialArtworkImage]);

  // Handle local image file upload (photographs of physical crafts or digital files)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Selected image exceeds the 5MB size limit. Please choose a smaller photo.');
      return;
    }

    setUploadingImage(true);
    setError(null);

    try {
      // First attempt server file upload
      const res = await api.uploadArtImage(file);
      setImageUrls(res.url);
    } catch {
      // Fallback: convert to base64 Data URL so user can always submit without interruption
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrls(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!title.trim()) {
      setError('Please provide a title for your artwork or product.');
      return;
    }
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters long.');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setError('Please provide a descriptive explanation (at least 10 characters).');
      return;
    }
    if (!imageUrls) {
      setError('Please upload a photograph or provide an image of your product.');
      return;
    }

    const priceNum = parseFloat(suggestedPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid suggested price in INR (minimum ₹1).');
      return;
    }
    if (priceNum > 5000) {
      setError('Maximum allowable suggested price is ₹5,000. Please revise your price.');
      return;
    }

    const payload: ArtSubmissionPayload = {
      title: title.trim(),
      description: description.trim(),
      category,
      imageUrls,
      materialsUsed: materialsUsed.trim() || undefined,
      dimensions: dimensions.trim() || undefined,
      suggestedPrice: priceNum,
    };

    setSubmitting(true);
    try {
      if (editingSubmission) {
        await api.updateArtSubmission(editingSubmission.id, payload);
        setSuccessMsg('Your submission was successfully updated and returned to admin review!');
      } else {
        await api.submitArtwork(payload);
        setSuccessMsg('Artwork submitted successfully! It is now pending verification by the admin team.');
      }
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit artwork. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card max-w-3xl mx-auto p-6 sm:p-8 animate-fade-in space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="badge badge-lavender text-xs">Artisan Creator Portal</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-text">
          {editingSubmission ? 'Edit & Resubmit Your Artwork' : 'Upload Handmade Product / Artwork'}
        </h2>
        <p className="text-sm text-text-light mt-1">
          Share your physical handmade crafts (pottery, candles, jewellery, decor) or digital drawings with the Beyond Limits community.
        </p>
      </div>

      {/* Admin Verification Notice - Accessible High Contrast */}
      <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border-2 border-purple-300 dark:border-purple-600 text-text text-xs space-y-2 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-purple-200 dark:bg-purple-800 text-purple-900 dark:text-purple-100 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </span>
          <p className="font-extrabold text-sm text-text">
            Transparent Pricing & Verification Guidelines
          </p>
        </div>
        <div className="space-y-1.5 pl-9 text-text-light">
          <p className="leading-relaxed">
            • <strong className="text-text font-bold">Suggested Price Cap:</strong> You may suggest a price up to <strong className="text-purple-700 dark:text-purple-300 font-black">₹5,000</strong>.
          </p>
          <p className="leading-relaxed">
            • <strong className="text-text font-bold">Admin Verification:</strong> All submissions undergo quality and standard review. The administrator sets the final selling price (never exceeding ₹5,000) before publishing to the marketplace.
          </p>
          <p className="leading-relaxed">
            • <strong className="text-text font-bold">Safe & Fair:</strong> Submissions cannot be sold directly without admin review and approval.
          </p>
        </div>
      </div>

      {editingSubmission?.adminFeedback && (
        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs space-y-1">
          <p className="font-bold text-purple-900 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-purple-700" />
            Previous Admin Feedback:
          </p>
          <p className="text-purple-800 leading-relaxed italic">&ldquo;{editingSubmission.adminFeedback}&rdquo;</p>
        </div>
      )}

      {error && (
        <div role="alert" aria-live="assertive" className="p-4 rounded-xl bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" aria-live="polite" className="p-4 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label htmlFor="art-title" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
            Product / Artwork Title <span className="text-error">*</span>
          </label>
          <input
            id="art-title"
            type="text"
            required
            placeholder="e.g. Handcrafted Ceramic Lotus Mug or Starry Canvas Painting"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 rounded-xl border border-border bg-card text-text text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="art-category" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
            Craft / Art Category <span className="text-error">*</span>
          </label>
          <select
            id="art-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ArtCategory)}
            className="w-full p-3 rounded-xl border border-border bg-card text-text text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label} — {cat.desc}
              </option>
            ))}
          </select>
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
            Product Photograph or Artwork Image <span className="text-error">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Upload Box */}
            <div className="border-2 border-dashed border-border rounded-2xl p-5 text-center hover:border-purple-500 transition-colors bg-purple-50/20">
              <input
                type="file"
                id="file-upload"
                accept="image/png, image/jpeg, image/jpg, image/webp"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploadingImage}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-purple-900">
                  {uploadingImage ? 'Uploading image...' : 'Click to Upload Photograph'}
                </span>
                <span className="text-[11px] text-text-light">
                  JPG, PNG, or WEBP up to 5MB (Physical craft photos or digital drawings)
                </span>
              </label>
            </div>

            {/* Preview Box */}
            <div className="relative border border-border rounded-2xl overflow-hidden aspect-4/3 bg-neutral-100 flex items-center justify-center">
              {imageUrls ? (
                <>
                  <img src={imageUrls} alt="Product preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrls('')}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black text-xs"
                    title="Remove image"
                  >
                    ✕
                  </button>
                </>
              ) : (
                <div className="text-center text-text-light text-xs p-4 flex flex-col items-center gap-1.5">
                  <ImageIcon className="w-8 h-8 text-neutral-400" />
                  <span>No image selected yet</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-text-light">Or enter image URL:</span>
            <input
              type="url"
              placeholder="https://example.com/craft-photo.jpg"
              value={imageUrls.startsWith('data:') ? '' : imageUrls}
              onChange={(e) => setImageUrls(e.target.value)}
              className="flex-1 p-2 text-xs rounded-lg border border-border"
            />
          </div>
        </div>

        {/* Suggested Price */}
        <div>
          <label htmlFor="art-price" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
            Suggested Price (in INR ₹) <span className="text-error">*</span>
          </label>
          <div className="relative max-w-xs">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-text-light">
              ₹
            </span>
            <input
              id="art-price"
              type="number"
              min="1"
              max="5000"
              step="1"
              required
              placeholder="e.g. 450"
              value={suggestedPrice}
              onChange={(e) => setSuggestedPrice(e.target.value)}
              className="w-full pl-8 pr-4 py-3 rounded-xl border border-border bg-card text-text text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <span className="text-[11px] text-text-light mt-1 block">
            Allowed range: ₹1 to ₹5,000. Subject to final review and confirmation by administrator.
          </span>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="art-desc" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
            Product & Story Description <span className="text-error">*</span>
          </label>
          <textarea
            id="art-desc"
            required
            rows={4}
            placeholder="Describe your creation: how it was made, its inspiration, aesthetic qualities, or special craftsmanship techniques..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 rounded-xl border border-border bg-card text-text text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Optional Materials & Dimensions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="art-materials" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
              Materials Used (Optional)
            </label>
            <input
              id="art-materials"
              type="text"
              placeholder="e.g. Terracotta clay, non-toxic acrylic, soy wax"
              value={materialsUsed}
              onChange={(e) => setMaterialsUsed(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-card text-text text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label htmlFor="art-dimensions" className="block text-xs font-bold text-text uppercase tracking-wider mb-1.5">
              Dimensions / Size (Optional)
            </label>
            <input
              id="art-dimensions"
              type="text"
              placeholder="e.g. 15cm x 10cm, weight 250g"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-card text-text text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-ghost text-sm"
              disabled={submitting}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="btn btn-primary text-sm px-6 py-2.5 flex items-center gap-2"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{editingSubmission ? 'Save & Resubmit to Admin' : 'Submit for Admin Verification'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
