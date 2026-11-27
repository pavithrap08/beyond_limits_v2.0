import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Shield, Headphones, Ear, Brain, Volume2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAccessibility } from '../hooks/useAccessibility';
import type { ExperienceMode } from '../types';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { updateSettings } = useAccessibility();

  const handleProfileLogin = useCallback(
    async (
      demoEmail: string,
      demoPass: string,
      mode?: ExperienceMode
    ) => {
      setEmail(demoEmail);
      setPassword(demoPass);
      setError('');

      if (mode) {
        updateSettings({
          experienceMode: mode,
          screenReaderOptimized: mode === 'blind-audio',
          textToSpeech: mode === 'blind-audio',
          captions: mode === 'deaf-visual' ? true : undefined,
        });
      }

      setLoading(true);
      try {
        const { user } = await login(demoEmail, demoPass);
        const from = (location.state as any)?.from?.pathname;
        if (user.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate(from || '/student/dashboard', { replace: true });
        }
      } catch (err: any) {
        setError(err.message || 'Login failed. Please check your credentials.');
      } finally {
        setLoading(false);
      }
    },
    [login, location.state, navigate, updateSettings]
  );

  // Keyboard shortcut: pressing '1' (outside inputs) enters Blind Audio-First Mode immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '1' && !loading) {
        e.preventDefault();
        handleProfileLogin('alex.rivera@example.com', 'beyondlimit2026', 'blind-audio');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleProfileLogin, loading]);

  const speakLoginGuide = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      'Welcome to Beyond Limits Login. If you are a blind or low-vision learner, press the number 1 key right now to enter Audio-First Mode immediately.'
    );
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const { user } = await login(email.trim(), password);
      const from = (location.state as any)?.from?.pathname;
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(from || '/student/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-3 hover:opacity-90 transition-opacity" aria-label="Beyond Limits — Home">
            <BrandLogo size="lg" variant="purple" subtitle="Accessible Education for All" />
          </Link>
          <div className="flex items-center justify-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-teal sparkle-icon" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-text">Welcome Back</h1>
            <Sparkles className="w-5 h-5 text-teal sparkle-icon" aria-hidden="true" />
          </div>
          <p className="text-text-light text-sm">Empowering every learner through inclusive education</p>
        </div>

        <div className="card card-sparkle p-6 sm:p-8 shadow-lg shadow-purple-500/5">
          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div
                className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="label">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  aria-required="true"
                />
              </div>

              <div>
                <label htmlFor="password" className="label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="input pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    aria-required="true"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-text"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full shadow-md shadow-purple-500/25"
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Tailored User Profile Entry (4 Clear Options) */}
          <div className="mt-6 pt-5 border-t border-border space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-text flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                Choose Your Learning Mode & Enter:
              </p>
              <button
                type="button"
                onClick={speakLoginGuide}
                className="text-[11px] font-bold text-teal hover:underline inline-flex items-center gap-1 cursor-pointer"
                aria-label="Read login options aloud"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Audio Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* 1. Blind Student (Audio-First) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleProfileLogin('alex.rivera@example.com', 'beyondlimit2026', 'blind-audio')}
                className="text-left p-3 rounded-xl border-2 border-amber-400 bg-amber-50 hover:bg-amber-100 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-black text-xs text-amber-950 mb-0.5">
                  <Headphones className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>🎧 EchoVerse</span>
                </div>
                <div className="text-[11px] text-amber-950/90 leading-snug">
                  Press <strong>1</strong> · Voice-first learning, spoken AI &amp; audio missions
                </div>
              </button>

              {/* 2. LuminaSign (Visual & Sign-First) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleProfileLogin('alex.rivera@example.com', 'beyondlimit2026', 'deaf-visual')}
                className="text-left p-3 rounded-xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-black text-xs text-blue-950 mb-0.5">
                  <Ear className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>🤟 LuminaSign</span>
                </div>
                <div className="text-[11px] text-blue-950/90 leading-snug">
                  Sign cues, visual gamified labs &amp; captions ON
                </div>
              </button>

              {/* 3. NeuroBloom (Calm Focus & Gamified) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleProfileLogin('alex.rivera@example.com', 'beyondlimit2026', 'neuro-calm')}
                className="text-left p-3 rounded-xl border-2 border-purple-300 bg-purple-50 hover:bg-purple-100 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-black text-xs text-purple-950 mb-0.5">
                  <Brain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>🌿 NeuroBloom</span>
                </div>
                <div className="text-[11px] text-purple-950/90 leading-snug">
                  Calm focus missions, Breathing Break &amp; adaptive tips
                </div>
              </button>

              {/* 4. Admin Portal */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleProfileLogin('admin@beyondlimits.com', 'beyondlimit2026')}
                className="text-left p-3 rounded-xl border-2 border-slate-300 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-black text-xs text-slate-950 mb-0.5">
                  <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>🛡️ Admin Portal</span>
                </div>
                <div className="text-[11px] text-slate-900 leading-snug">
                  Manage students, courses & ArtAbility
                </div>
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-text-light mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-teal font-medium hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
