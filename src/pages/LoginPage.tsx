import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Shield, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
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

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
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

          {/* Role Quick-Select buttons for demo convenience */}
          <div className="mt-6 pt-5 border-t border-border">
            <p className="text-xs font-semibold text-text mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal" />
              Quick Demo Access (Click to autofill):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('alex.rivera@example.com', 'beyondlimit2026')}
                className="text-left p-2.5 rounded-lg border border-purple-200 bg-purple-50/60 hover:bg-purple-100/60 transition text-xs"
              >
                <div className="flex items-center gap-1.5 font-semibold text-purple-900 mb-0.5">
                  <User className="w-3.5 h-3.5 text-purple-700" />
                  Student Role
                </div>
                <div className="text-[11px] text-purple-700 truncate font-medium">alex.rivera@example.com</div>
                <div className="text-[10px] text-purple-600 font-mono mt-0.5">Pass: beyondlimit2026</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@beyondlimits.com', 'beyondlimit2026')}
                className="text-left p-2.5 rounded-lg border border-purple-300 bg-purple-100/70 hover:bg-purple-200/70 transition text-xs"
              >
                <div className="flex items-center gap-1.5 font-semibold text-purple-950 mb-0.5">
                  <Shield className="w-3.5 h-3.5 text-purple-800" />
                  Admin Role
                </div>
                <div className="text-[11px] text-purple-800 truncate font-medium">admin@beyondlimits.com</div>
                <div className="text-[10px] text-purple-700 font-mono mt-0.5">Pass: beyondlimit2026</div>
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
