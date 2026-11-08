import { Outlet, Link, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/accessibility', label: 'Accessibility' },
];

const CURRENT_YEAR = new Date().getFullYear();

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="hover:opacity-90 transition-opacity"
              aria-label="Beyond Limits — Home"
            >
              <BrandLogo variant="purple" size="md" subtitle="Accessible Education" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sage text-teal-dark'
                        : 'text-text-light hover:bg-sage/50 hover:text-text'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden btn btn-icon btn-ghost"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden border-t border-border bg-card animate-fade-in"
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-sage text-teal-dark'
                        : 'text-text-light hover:bg-sage/50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-3 border-t border-border mt-3 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-outline w-full"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary w-full"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1" role="main">
        <Outlet key={location.pathname} />
      </main>

      {/* Footer */}
      <footer className="bg-text text-white" role="contentinfo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <div className="mb-3">
                <BrandLogo variant="white" size="md" subtitle="Accessible Education for All" />
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Education for All. Building an inclusive learning platform where every student can thrive.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-gray-300">
                Platform
              </h3>
              <ul className="space-y-2">
                <li><Link to="/features" className="text-sm text-gray-400 hover:text-white transition-colors">Features</Link></li>
                <li><Link to="/accessibility" className="text-sm text-gray-400 hover:text-white transition-colors">Accessibility</Link></li>
                <li><Link to="/student/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">Student Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-gray-300">
                Learning
              </h3>
              <ul className="space-y-2">
                <li><Link to="/student/learn" className="text-sm text-gray-400 hover:text-white transition-colors">Browse Courses</Link></li>
                <li><Link to="/student/progress" className="text-sm text-gray-400 hover:text-white transition-colors">Track Progress</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-gray-300">
                Support
              </h3>
              <ul className="space-y-2">
                <li><Link to="/accessibility" className="text-sm text-gray-400 hover:text-white transition-colors">Accessibility Guide</Link></li>
                <li><Link to="/student/settings" className="text-sm text-gray-400 hover:text-white transition-colors">Preferences</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              © {CURRENT_YEAR} Beyond Limits. An inclusive education initiative.
            </p>
            <p className="text-xs text-gray-500">
              Committed to WCAG 2.2 AA accessibility standards.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
