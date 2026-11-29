import { Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Settings,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Sparkles,
  Flame,
  Award,
  Palette,
  Gamepad2,
  Mic,
  Briefcase,
  Bot,
  MessageSquare,
  Heart,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAccessibility } from '../hooks/useAccessibility';
import VoiceCommandAssistant from '../components/VoiceCommandAssistant';
import ReadingSupportOverlay from '../components/ReadingSupportOverlay';
import BrandLogo from '../components/BrandLogo';
import { VoiceNavigationProvider } from '../context/VoiceNavigationContext';

const sidebarLinks = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/learn', label: 'My Lessons', icon: BookOpen },
  { to: '/student/ai-tutor', label: 'AI Tutor', icon: Bot },
  { to: '/student/speech-therapy', label: 'Speech Studio', icon: MessageSquare },
  { to: '/student/kindred-circle', label: 'Kindred Circle', icon: Heart },
  { to: '/student/art', label: 'Art Studio', icon: Palette },
  { to: '/student/games', label: 'Sensory Games', icon: Gamepad2 },
  { to: '/student/opportunities', label: 'Govt Schemes & Jobs', icon: Briefcase },
  { to: '/student/progress', label: 'My Progress', icon: TrendingUp },
  { to: '/student/settings', label: 'Accessibility', icon: Settings },
];

export default function StudentLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { settings } = useAccessibility();

  // Breadcrumb generation
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const path = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    return { path, label };
  });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-purple-400/20 shrink-0">
        <Link
          to="/"
          className="hover:opacity-90 transition-opacity block"
          aria-label="Beyond Limits — Home"
        >
          <BrandLogo size="sm" variant="white" subtitle="Accessible Education" />
        </Link>
        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white">
          <Sparkles className="w-3 h-3 text-amber-300 sparkle-icon" />
          <span className="text-[11px] font-semibold text-white">Student Space</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {sidebarLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-1.5 rounded-xl font-medium text-[13px] transition-all duration-150 ${
                isActive
                  ? 'bg-white text-purple-900 shadow-md font-bold'
                  : 'text-purple-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <link.icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Card & Logout Footer */}
      <div className="p-3 border-t border-purple-400/20 bg-purple-950/40 shrink-0">
        {user && (
          <div className="mb-2 p-2.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 text-white">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white text-purple-900 font-bold text-xs flex items-center justify-center shadow-xs flex-shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="overflow-hidden min-w-0">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-purple-200 truncate">{user.email}</p>
              </div>
            </div>
            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1 text-amber-300 font-medium">
                <Flame className="w-3 h-3 text-amber-400" />
                {user.streakDays}d Streak
              </span>
              <span className="flex items-center gap-1 text-purple-200 font-medium">
                <Award className="w-3 h-3 text-purple-300" />
                {user.totalPoints} pts
              </span>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-purple-200 hover:text-white hover:bg-white/10 transition-colors w-full text-left text-xs font-semibold cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <VoiceNavigationProvider>
      <div className="min-h-screen bg-bg flex">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

      {/* Sidebar - Desktop sticky full-height flush at top-0 (zero gap above!) */}
      <aside
        className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 z-30 shadow-xl overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #3b0764 0%, #581c87 50%, #6b21a8 100%)',
        }}
        role="navigation"
        aria-label="Student navigation"
      >
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs">
        <div className="flex items-center justify-between px-4 h-14">
          <Link
            to="/"
            aria-label="Beyond Limits — Home"
          >
            <BrandLogo size="sm" variant="purple" subtitle="" />
          </Link>
          <button
            className="btn btn-icon btn-ghost"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-expanded={sidebarOpen}
            aria-controls="mobile-sidebar"
            aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="mobile-sidebar"
            className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 flex flex-col animate-fade-in shadow-2xl"
            style={{
              background: 'linear-gradient(180deg, #3b0764 0%, #581c87 50%, #6b21a8 100%)',
            }}
            role="navigation"
            aria-label="Student navigation"
          >
            <div className="p-5 border-b border-purple-400/20 flex items-center justify-between">
              <Link
                to="/"
                aria-label="Beyond Limits — Home"
              >
                <BrandLogo variant="white" subtitle="Accessible Education" />
              </Link>
              <button
                className="btn btn-icon text-white hover:bg-white/10"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </>
      )}

      {/* Main Content — Clean full-width centered container */}
      <div className="flex-1 min-w-0">
        <div className="pt-14 lg:pt-0">
          {/* Breadcrumb & Quick Voice Status */}
          <div className="border-b border-border bg-card/60 backdrop-blur-xs px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-1.5 text-sm">
                {breadcrumbs.map((crumb, index) => (
                  <li key={crumb.path} className="flex items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight className="w-3.5 h-3.5 text-text-light" aria-hidden="true" />
                    )}
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-text font-medium" aria-current="page">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        to={crumb.path}
                        className="text-text-light hover:text-teal transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            {/* Context-aware learning space pill */}
            <div className="hidden sm:flex items-center gap-2">
              {settings.experienceMode === 'deaf-visual' ? (
                <span className="text-xs font-semibold flex items-center gap-1.5 bg-sky-100/90 text-sky-950 px-3 py-1 rounded-full border border-sky-300 shadow-2xs">
                  <span aria-hidden="true">🤟</span>
                  <span className="font-bold">LuminaSign</span>
                  <span className="opacity-80">· Visual &amp; Captions ON</span>
                </span>
              ) : settings.experienceMode === 'neuro-calm' ? (
                <span className="text-xs font-semibold flex items-center gap-1.5 bg-emerald-100/90 text-emerald-950 px-3 py-1 rounded-full border border-emerald-300 shadow-2xs">
                  <span aria-hidden="true">🌿</span>
                  <span className="font-bold">NeuroBloom</span>
                  <span className="opacity-80">· Calm Focus Active</span>
                </span>
              ) : (
                <span className="text-xs text-purple-950 font-medium flex items-center gap-1.5 bg-purple-100/90 px-3 py-1 rounded-full border border-purple-300 shadow-2xs">
                  <Mic className="w-3.5 h-3.5 text-purple-800" />
                  <span className="font-bold text-purple-950">Voice Active (Alt+V):</span>
                  <span className="text-purple-900">Say &ldquo;Continue Learning&rdquo;, &ldquo;Read Section&rdquo;, or &ldquo;AI&rdquo;</span>
                </span>
              )}
            </div>
          </div>

          <main
            id="main-content"
            className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5"
            role="main"
          >
            <Outlet key={location.pathname} />
          </main>
        </div>
      </div>

      {/* Global Voice Command Assistant Component */}
      <VoiceCommandAssistant />

      {/* Global Dyslexia Reading Ruler Overlay */}
      <ReadingSupportOverlay />
    </div>
  </VoiceNavigationProvider>
);
}
