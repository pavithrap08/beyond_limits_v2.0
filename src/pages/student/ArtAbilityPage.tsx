import { useState, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Palette,
  Sparkles,
  ArrowLeft,
  Download,
  Trash2,
  CheckCircle2,
  Heart,
  Sliders,
  Award,
  ShoppingBag,
  Upload,
  Clock,
} from 'lucide-react';
import ArtMarketplaceView from '../../components/art/ArtMarketplaceView';
import CreatorUploadView from '../../components/art/CreatorUploadView';
import CreatorSubmissionsList from '../../components/art/CreatorSubmissionsList';
import type { ArtSubmission } from '../../types';

const PALETTES = [
  {
    name: 'Lavender Peace',
    desc: 'Calming purple hues to relax visual strain',
    colors: ['#4c1d95', '#7c3aed', '#a855f7', '#c084fc', '#e9d5ff', '#ffffff'],
  },
  {
    name: 'Cosmic Nebula',
    desc: 'Deep wonder and celestial contrasts',
    colors: ['#1e1b4b', '#4338ca', '#6366f1', '#ec4899', '#f472b6', '#fdf2f8'],
  },
  {
    name: 'Forest Calm',
    desc: 'Grounded organic greens to restore focus',
    colors: ['#064e3b', '#047857', '#10b981', '#34d399', '#a7f3d0', '#ecfdf5'],
  },
  {
    name: 'Golden Warmth',
    desc: 'Uplifting sunny tones for creative joy',
    colors: ['#78350f', '#b45309', '#f59e0b', '#fbbf24', '#fde68a', '#fffbeb'],
  },
  {
    name: 'Ocean Depths',
    desc: 'Refreshing tranquil blues',
    colors: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#bae6fd', '#f0f9ff'],
  },
];

const PROMPTS = [
  "Draw what peaceful focus feels like to you right now.",
  "Paint a quiet starry night where your thoughts can float gently.",
  "Blend two colors together and make abstract swirling patterns.",
  "Draw a brave little plant growing under warm sunshine.",
  "Create a visual pattern that makes you feel safe and empowered.",
];

type ActiveTab = 'studio' | 'marketplace' | 'upload' | 'submissions';

export default function ArtAbilityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ActiveTab) || 'studio';
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);

  const [selectedColor, setSelectedColor] = useState('#7c3aed');
  const [activePaletteIndex, setActivePaletteIndex] = useState(0);
  const [brushSize, setBrushSize] = useState(6);
  const [promptIndex, setPromptIndex] = useState(0);
  const [savedDrawings, setSavedDrawings] = useState<string[]>([]);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Creator state
  const [canvasArtworkForSubmission, setCanvasArtworkForSubmission] = useState<string | null>(null);
  const [editingSubmission, setEditingSubmission] = useState<ArtSubmission | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab') as ActiveTab;
    if (tabParam && ['studio', 'marketplace', 'upload', 'submissions'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'studio' ? {} : { tab });
  };

  // Initialize canvas white background
  useEffect(() => {
    if (activeTab !== 'studio') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [activeTab]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setSavedDrawings((prev) => [dataUrl, ...prev]);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const downloadDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `beyond-limits-artwork-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Bridge from Canvas to Creator Upload
  const submitCanvasDrawingToMarketplace = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setCanvasArtworkForSubmission(dataUrl);
    setEditingSubmission(null);
    switchTab('upload');
  };

  const handleStartEdit = (submission: ArtSubmission) => {
    setEditingSubmission(submission);
    setCanvasArtworkForSubmission(null);
    switchTab('upload');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Breadcrumb & Status */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Link
          to="/student/dashboard"
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5 text-text-light hover:text-text"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <span className="badge badge-lavender text-xs flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-teal" />
          ArtAbility Creative Hub
        </span>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => {
            setEditingSubmission(null);
            switchTab('studio');
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'studio'
              ? 'bg-purple-900 text-white shadow-md'
              : 'text-text-light hover:text-text hover:bg-purple-50'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Sensory Art Studio</span>
        </button>

        <button
          onClick={() => {
            setEditingSubmission(null);
            switchTab('marketplace');
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'marketplace'
              ? 'bg-purple-900 text-white shadow-md'
              : 'text-text-light hover:text-text hover:bg-purple-50'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>ArtAbility Marketplace</span>
        </button>

        <button
          onClick={() => {
            setEditingSubmission(null);
            setCanvasArtworkForSubmission(null);
            switchTab('upload');
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'upload'
              ? 'bg-purple-900 text-white shadow-md'
              : 'text-text-light hover:text-text hover:bg-purple-50'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Craft / Artwork</span>
        </button>

        <button
          onClick={() => {
            setEditingSubmission(null);
            switchTab('submissions');
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
            activeTab === 'submissions'
              ? 'bg-purple-900 text-white shadow-md'
              : 'text-text-light hover:text-text hover:bg-purple-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>My Submissions & Status</span>
        </button>
      </div>

      {/* TAB 1: SENSORY ART STUDIO (UNTOUCHED ORIGINAL CANVAS FUNCTIONALITY) */}
      {activeTab === 'studio' && (
        <div className="space-y-6 animate-fade-in">
          {/* Header Banner */}
          <div
            className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-purple-900/10"
            style={{
              background: 'linear-gradient(135deg, #2b0754 0%, #581c87 50%, #7c3aed 100%)',
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    <Palette className="w-5 h-5 text-white" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Art Ability Studio</h1>
                </div>
                <p className="text-purple-200 text-sm max-w-xl">
                  A peaceful, non-judgmental space to express emotions, explore calming color harmonies,
                  and strengthen tactile focus between academic sessions.
                </p>
              </div>

              {/* Prompt card */}
              <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 max-w-sm">
                <div className="flex items-center justify-between text-xs text-purple-200 font-semibold mb-1">
                  <span>💡 Creative Thought Prompt</span>
                  <button
                    onClick={() => setPromptIndex((prev) => (prev + 1) % PROMPTS.length)}
                    className="hover:text-white underline text-[11px]"
                  >
                    Change Prompt
                  </button>
                </div>
                <p className="text-xs text-white italic">&ldquo;{PROMPTS[promptIndex]}&rdquo;</p>
              </div>
            </div>
          </div>

          {/* Main Studio Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Control Panel: Palettes & Tools */}
            <div className="space-y-5">
              {/* Palettes */}
              <div className="card p-5 space-y-3">
                <h2 className="text-sm font-bold text-text uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-teal" />
                  Sensory Color Palettes
                </h2>
                <div className="space-y-2">
                  {PALETTES.map((p, idx) => (
                    <button
                      key={p.name}
                      onClick={() => {
                        setActivePaletteIndex(idx);
                        setSelectedColor(p.colors[1] || p.colors[0]);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between ${
                        activePaletteIndex === idx
                          ? 'border-purple-600 bg-purple-50 shadow-xs'
                          : 'border-border hover:bg-purple-50/40'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-text">{p.name}</p>
                        <p className="text-[10px] text-text-light">{p.desc}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {p.colors.map((c) => (
                          <span
                            key={c}
                            className="w-3.5 h-3.5 rounded-full border border-black/10 inline-block"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brush Controls */}
              <div className="card p-5 space-y-4">
                <h3 className="text-sm font-bold text-text uppercase tracking-wider">Active Swatches</h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {PALETTES[activePaletteIndex].colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-9 h-9 rounded-full border-2 transition-transform shadow-xs ${
                        selectedColor === c ? 'scale-115 border-purple-800 shadow-md ring-2 ring-purple-300' : 'border-white'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Select color ${c}`}
                    />
                  ))}
                </div>

                <div className="pt-2 border-t border-border">
                  <div className="flex items-center justify-between text-xs mb-1.5 font-semibold text-text">
                    <span>Brush Thickness:</span>
                    <span>{brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="28"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                    className="w-full accent-purple-700 cursor-pointer"
                  />
                </div>
              </div>

              {/* Art Ability Badges */}
              <div className="card p-5 space-y-3">
                <h3 className="text-sm font-bold text-text uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-teal" />
                  Creative Strengths
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-text">
                    <span className="badge badge-teal text-[11px]">🎨 Color Harmony</span>
                    <span>Explores calming hue balances</span>
                  </div>
                  <div className="flex items-center gap-2 text-text">
                    <span className="badge badge-lavender text-[11px]">✨ Tactile Imagination</span>
                    <span>Uses visual shapes to ground thoughts</span>
                  </div>
                  <div className="flex items-center gap-2 text-text">
                    <span className="badge badge-success text-[11px]">🌿 Sensory Calming</span>
                    <span>Restores executive energy</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Center/Right Canvas Area */}
            <div className="lg:col-span-2 space-y-4">
              <div className="card p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-text-light font-medium">
                    Tap and drag with mouse or touch screen. No mistakes in art!
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={clearCanvas}
                      className="btn btn-sm btn-ghost text-xs text-text-light hover:text-error inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                    <button
                      onClick={downloadDrawing}
                      className="btn btn-sm btn-outline text-xs inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                    <button
                      onClick={saveDrawing}
                      className="btn btn-sm btn-secondary text-xs inline-flex items-center gap-1"
                    >
                      <Heart className="w-3.5 h-3.5 fill-purple-600 text-purple-600" />
                      <span>Save to Gallery</span>
                    </button>
                    <button
                      onClick={submitCanvasDrawingToMarketplace}
                      className="btn btn-sm btn-primary text-xs inline-flex items-center gap-1 shadow-sm"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                      <span>Sell in Marketplace</span>
                    </button>
                  </div>
                </div>

                {/* Canvas Surface */}
                <div className="relative border-2 border-purple-200 rounded-2xl overflow-hidden shadow-inner bg-white art-drawing-surface">
                  <canvas
                    ref={canvasRef}
                    width={700}
                    height={420}
                    className="w-full h-72 sm:h-96 cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />

                  {showSavedToast && (
                    <div className="absolute inset-0 bg-purple-950/80 backdrop-blur-xs flex items-center justify-center animate-fade-in text-white text-base font-bold gap-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      Saved to your Art Gallery!
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-text-light text-center">
                  Neurodiversity Insight: Tactile sketching stimulates bilateral brain hemisphere integration, lowering sensory overload.
                </p>
              </div>

              {/* Student Gallery Showcase */}
              {savedDrawings.length > 0 && (
                <div className="card p-5 space-y-3">
                  <h3 className="font-bold text-base text-text flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal" />
                    Your Art Gallery Showcase ({savedDrawings.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {savedDrawings.map((src, idx) => (
                      <div
                        key={idx}
                        className="border border-border rounded-xl overflow-hidden bg-white shadow-xs group relative"
                      >
                        <img src={src} alt={`Artwork ${idx + 1}`} className="w-full h-24 object-cover" />
                        <div className="p-1.5 flex items-center justify-between text-[10px] text-text-light bg-purple-50">
                          <span>Artwork #{savedDrawings.length - idx}</span>
                          <button
                            onClick={() => {
                              setCanvasArtworkForSubmission(src);
                              setEditingSubmission(null);
                              switchTab('upload');
                            }}
                            className="text-purple-700 hover:underline font-semibold"
                            title="Submit this artwork to ArtAbility Marketplace"
                          >
                            Sell
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ARTABILITY MARKETPLACE */}
      {activeTab === 'marketplace' && (
        <ArtMarketplaceView
          onOpenUpload={() => {
            setEditingSubmission(null);
            switchTab('upload');
          }}
        />
      )}

      {/* TAB 3: CREATOR UPLOAD / EDIT VIEW */}
      {activeTab === 'upload' && (
        <CreatorUploadView
          initialArtworkImage={canvasArtworkForSubmission}
          editingSubmission={editingSubmission}
          onSuccess={() => {
            setEditingSubmission(null);
            setCanvasArtworkForSubmission(null);
            switchTab('submissions');
          }}
          onCancel={() => {
            setEditingSubmission(null);
            switchTab('studio');
          }}
        />
      )}

      {/* TAB 4: MY SUBMISSIONS & LIFECYCLE TRACKER */}
      {activeTab === 'submissions' && (
        <CreatorSubmissionsList
          onEditSubmission={handleStartEdit}
          onOpenUpload={() => {
            setEditingSubmission(null);
            switchTab('upload');
          }}
        />
      )}
    </div>
  );
}
