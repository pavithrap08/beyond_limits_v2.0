import { Outlet, NavLink, Link } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Menu,
  X,
  LogOut,
  Shield,
  BookOpen,
  Palette,
  Briefcase,
  Heart,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import BrandLogo from '../components/BrandLogo';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/students', label: 'All Students', icon: Users },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/schemes', label: 'Govt Schemes', icon: Briefcase },
  { to: '/admin/peer-circle', label: 'Peer Circle', icon: Heart },
  { to: '/admin/art-submissions', label: 'Art Submissions', icon: Palette },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const SidebarContent = () => (
    <>
      <div className="p-5 border-b border-purple-400/20">
        <Link
          to="/"
          className="hover:opacity-90 transition-opacity block"
          aria-label="Beyond Limits — Home"
        >
          <BrandLogo variant="white" subtitle="Admin Workspace" />
        </Link>
        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
          <Shield className="w-3.5 h-3.5 text-purple-200" aria-hidden="true" />
          <span className="text-[11px] font-bold text-white uppercase tracking-wider">Admin Workspace</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5">
        {adminLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-white text-purple-900 shadow-md font-semibold'
                  : 'text-purple-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <link.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Admin User Card & Sign Out */}
      <div className="p-4 border-t border-purple-400/20 bg-purple-950/30">
        {user && (
          <div className="mb-3 px-2 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white text-purple-900 font-bold text-xs flex items-center justify-center">
                {user.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-purple-200 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-purple-200 hover:text-white hover:bg-white/10 transition-colors w-full text-left text-sm"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-bg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Sidebar with Rich Purple Gradient — Sticky full-height flush at top-0 */}
      <aside
        className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 z-30 shadow-xl overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #3b0764 0%, #581c87 50%, #6b21a8 100%)',
        }}
        role="navigation"
        aria-label="Admin navigation"
      >
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-border shadow-xs">
        <div className="flex items-center justify-between px-4 h-14">
          <Link
            to="/"
            aria-label="Beyond Limits — Home"
          >
            <BrandLogo size="sm" variant="purple" subtitle="Admin Panel" />
          </Link>
          <button
            className="btn btn-icon btn-ghost"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-expanded={sidebarOpen}
            aria-controls="admin-mobile-sidebar"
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
            id="admin-mobile-sidebar"
            className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 flex flex-col animate-fade-in shadow-2xl"
            style={{
              background: 'linear-gradient(180deg, #3b0764 0%, #581c87 50%, #6b21a8 100%)',
            }}
            role="navigation"
            aria-label="Admin navigation"
          >
            <div className="flex items-center justify-between p-5 border-b border-purple-400/20">
              <Link
                to="/"
                aria-label="Beyond Limits — Home"
              >
                <BrandLogo variant="white" subtitle="Admin Workspace" />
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

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        <div className="pt-14 lg:pt-0">
          <main
            id="main-content"
            className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6"
            role="main"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
